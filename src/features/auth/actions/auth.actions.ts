'use server';

import { actionClient, authSessionOnlyActionClient } from '@/lib/actions/safe-action';
import {
  LoginSchema,
  SignupSchema,
  GoogleAuthSchema,
  VerifyOtpSchema,
  ForgotPasswordSchema,
  ResetPasswordSchema,
} from '../schemas/auth.schema';
import { AuthService } from '../services/auth.service';
import {
  setServerAuthCookie,
  clearServerAuthCookie,
} from '../lib/cookies';

const authService = new AuthService();

export const loginAction = actionClient
  .inputSchema(LoginSchema)
  .action(async ({ parsedInput }) => {
    const result = await authService.login(parsedInput);
    await setServerAuthCookie(result.token);
    return result.user;
  });

export const signupAction = actionClient
  .inputSchema(SignupSchema)
  .action(async ({ parsedInput }) => {
    const result = await authService.signup(parsedInput);
    await setServerAuthCookie(result.token);
    return result.user;
  });

export const googleLoginAction = actionClient
  .inputSchema(GoogleAuthSchema)
  .action(async ({ parsedInput }) => {
    const result = await authService.googleLogin(parsedInput);
    await setServerAuthCookie(result.token);
    return result.user;
  });

export const logoutAction = actionClient.action(async () => {
  await clearServerAuthCookie();
  return { loggedOut: true };
});

export const verifyOtpAction = authSessionOnlyActionClient
  .inputSchema(VerifyOtpSchema)
  .action(async ({ parsedInput, ctx }) => {
    const result = await authService.verifyOtp(ctx.session.userId, parsedInput.otp);
    await setServerAuthCookie(result.token);
    return result.user;
  });

export const resendOtpAction = authSessionOnlyActionClient.action(async ({ ctx }) => {
  await authService.resendOtp(ctx.session.userId);
  return { sent: true };
});


export const forgotPasswordAction = actionClient
  .inputSchema(ForgotPasswordSchema)
  .action(async ({ parsedInput }) => {
    const authService = new AuthService();
    return authService.requestPasswordReset(parsedInput.email);
  });

export const resetPasswordAction = actionClient
  .inputSchema(ResetPasswordSchema)
  .action(async ({ parsedInput }) => {
    const authService = new AuthService();
    return authService.resetPassword(parsedInput.token, parsedInput.password);
  });
