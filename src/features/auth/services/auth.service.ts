import { AuthProvider, User } from '@prisma/client';
import { UserModel } from '../models/user.model';
import { PasswordUtil } from '../lib/password';
import { JWTUtil } from '../lib/jwt';
import { GoogleOAuthUtil } from '../lib/google-oauth';
import { ConflictError, UnauthorizedError, ValidationError, NotFoundError } from '@/lib/api/error-handler';
import { ErrorCode } from '@/lib/api/error-codes';
import { generateEmailOtp, verifyEmailOtp } from '../lib/otp';
import { EmailService } from '@/lib/email/email.service';
import { publicEnv } from '@/config/env';
import {
  signPasswordResetToken,
  decodePasswordResetUserId,
  verifyPasswordResetToken,
} from '../lib/reset-token';
import {
  UserRole,
  UserRoleType,
} from '@/lib/constants/enums';
import { ROLE_PERMISSIONS } from '@/lib/auth/permissions';
import { SignupInput, LoginInput, GoogleAuthInput } from '../schemas/auth.schema';
import { UserDto, AuthSuccessResult, AuthSessionPayload } from '../types/auth.types';

export class AuthService {
  async signup(input: SignupInput): Promise<AuthSuccessResult> {
    const existing = await UserModel.findByEmail(input.email);
    if (existing) {
      throw new ConflictError(
        'An account with this email address already exists.',
        ErrorCode.AUTH_EMAIL_ALREADY_EXISTS
      );
    }

    const passwordHash = await PasswordUtil.hash(input.password);
    const user = await UserModel.createCredentialsUser({
      name: input.name,
      email: input.email,
      passwordHash,
    });

    const otp = generateEmailOtp(user.email);
    await EmailService.sendOtpEmail(user.email, otp);

    const token = await this.generateSessionToken(user);
    return {
      user: this.mapToDto(user),
      token,
    };
  }

  async login(input: LoginInput): Promise<AuthSuccessResult> {
    const user = await UserModel.findByEmail(input.email);
    if (!user || !user.passwordHash) {
      throw new UnauthorizedError(
        'Invalid email or password',
        ErrorCode.AUTH_INVALID_CREDENTIALS
      );
    }

    const isValid = await PasswordUtil.verify(input.password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedError(
        'Invalid email or password',
        ErrorCode.AUTH_INVALID_CREDENTIALS
      );
    }

    const token = await this.generateSessionToken(user);
    return {
      user: this.mapToDto(user),
      token,
    };
  }

  async googleLogin(input: GoogleAuthInput): Promise<AuthSuccessResult> {
    const googleUser = await GoogleOAuthUtil.verifyIdToken(input.idToken);

    let user = await UserModel.findByProvider(AuthProvider.GOOGLE, googleUser.sub);
    if (!user) {
      user = await UserModel.findByEmail(googleUser.email);
      if (!user) {
        user = await UserModel.createOAuthUser({
          email: googleUser.email,
          name: googleUser.name,
          avatarUrl: googleUser.avatarUrl,
          provider: AuthProvider.GOOGLE,
          providerId: googleUser.sub,
        });
      }
    }

    const token = await this.generateSessionToken(user);
    return {
      user: this.mapToDto(user),
      token,
    };
  }

  async getCurrentUser(token?: string): Promise<UserDto | null> {
    if (!token) return null;

    const payload = await JWTUtil.verify(token);
    if (!payload || !payload.userId) return null;

    const user = await UserModel.findById(payload.userId);
    if (!user) return null;

    return this.mapToDto(user);
  }

  async verifyOtp(userId: string, otp: string): Promise<AuthSuccessResult> {
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    const isValid = verifyEmailOtp(user.email, otp);
    if (!isValid) {
      throw new ValidationError(
        'Invalid or expired verification code',
        undefined
      );
    }

    const updated = await UserModel.markEmailVerified(user.id);
    const token = await this.generateSessionToken(updated);
    return {
      user: this.mapToDto(updated),
      token,
    };
  }

  async resendOtp(userId: string): Promise<void> {
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    const otp = generateEmailOtp(user.email);
    await EmailService.sendOtpEmail(user.email, otp);
  }

  private resolveRole(user: User): UserRoleType {
    if (user.isSuperAdmin || user.role === 'SUPER_ADMIN') {
      return UserRole.SUPER_ADMIN;
    }
    return UserRole.CREATOR;
  }

  mapToDto(user: User): UserDto {
    const role = this.resolveRole(user);
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl,
      provider: user.provider,
      role,
      permissions: [...ROLE_PERMISSIONS[role]],
      isSuperAdmin: role === UserRole.SUPER_ADMIN,
      emailVerified: Boolean(user.emailVerified),
      createdAt: user.createdAt,
    };
  }

  private async generateSessionToken(user: User): Promise<string> {
    const role = this.resolveRole(user);
    const sessionPayload: AuthSessionPayload = {
      userId: user.id,
      email: user.email,
      name: user.name,
      role,
      isSuperAdmin: role === UserRole.SUPER_ADMIN,
      emailVerified: Boolean(user.emailVerified),
    };
    return JWTUtil.sign(sessionPayload);
  }

  async requestPasswordReset(email: string): Promise<{ sent: boolean }> {
    const user = await UserModel.findByEmail(email);
    if (!user) {
      // Return success to prevent email enumeration
      return { sent: true };
    }

    const token = await signPasswordResetToken(user.id, user.passwordHash);
    const resetUrl = `${publicEnv.NEXT_PUBLIC_APP_URL}/reset-password?token=${encodeURIComponent(token)}`;
    await EmailService.sendPasswordResetEmail(user.email, resetUrl);

    return { sent: true };
  }

  async validateResetToken(token: string): Promise<boolean> {
    if (!token) return false;
    const userId = decodePasswordResetUserId(token);
    if (!userId) return false;

    const user = await UserModel.findById(userId);
    if (!user) return false;

    const verifiedUserId = await verifyPasswordResetToken(token, user.passwordHash);
    return verifiedUserId === user.id;
  }

  async resetPassword(token: string, newPassword: string): Promise<{ reset: boolean }> {
    const userId = decodePasswordResetUserId(token);
    if (!userId) {
      throw new UnauthorizedError(
        'This password reset link is invalid or has expired.',
        ErrorCode.AUTH_RESET_TOKEN_INVALID
      );
    }

    const user = await UserModel.findById(userId);
    if (!user) {
      throw new UnauthorizedError(
        'This password reset link is invalid or has expired.',
        ErrorCode.AUTH_RESET_TOKEN_INVALID
      );
    }

    const verifiedUserId = await verifyPasswordResetToken(token, user.passwordHash);
    if (!verifiedUserId || verifiedUserId !== user.id) {
      throw new UnauthorizedError(
        'This password reset link is invalid or has expired.',
        ErrorCode.AUTH_RESET_TOKEN_INVALID
      );
    }

    const passwordHash = await PasswordUtil.hash(newPassword);
    await UserModel.updatePassword(user.id, passwordHash);

    return { reset: true };
  }
}
