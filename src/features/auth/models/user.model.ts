import { AuthProvider, User } from '@prisma/client';
import { prisma } from '@/lib/db/prisma';
import { UserRole, UserRoleType } from '@/lib/constants/enums';

export class UserModel {
  static async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } });
  }

  static async findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { id } });
  }

  static async findByProvider(
    provider: AuthProvider,
    providerId: string
  ): Promise<User | null> {
    return prisma.user.findFirst({
      where: { provider, providerId },
    });
  }

  static async createCredentialsUser(data: {
    email: string;
    name: string;
    passwordHash: string;
    role?: UserRoleType;
    isSuperAdmin?: boolean;
  }): Promise<User> {
    return prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        passwordHash: data.passwordHash,
        provider: AuthProvider.CREDENTIALS,
        role: data.role ?? UserRole.CREATOR,
        isSuperAdmin: data.isSuperAdmin ?? false,
      },
    });
  }

  static async createOAuthUser(data: {
    email: string;
    name?: string | null;
    avatarUrl?: string | null;
    provider: AuthProvider;
    providerId: string;
  }): Promise<User> {
    return prisma.user.create({
      data: {
        email: data.email,
        name: data.name ?? null,
        avatarUrl: data.avatarUrl ?? null,
        provider: data.provider,
        providerId: data.providerId,
        role: UserRole.CREATOR,
        isSuperAdmin: false,
        emailVerified: true,
      },
    });
  }

  static async markEmailVerified(userId: string): Promise<User> {
    return prisma.user.update({
      where: { id: userId },
      data: { emailVerified: true },
    });
  }

  static async updatePassword(userId: string, passwordHash: string): Promise<User> {
    return prisma.user.update({
      where: { id: userId },
      data: {
        passwordHash,
        emailVerified: true,
      },
    });
  }
}
