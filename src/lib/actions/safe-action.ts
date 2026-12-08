import { createSafeActionClient } from 'next-safe-action';
import { cookies } from 'next/headers';
import { JWTUtil } from '@/features/auth/lib/jwt';
import {
  mapErrorToPayload,
  UnauthorizedError,
  ForbiddenError,
} from '@/lib/api/error-handler';
import { ErrorCode, ErrorCodeType } from '@/lib/api/error-codes';
import {
  AuthCookie,
  Permission,
  PermissionType,
} from '@/lib/constants/enums';
import { getRoleFromSession, hasPermission } from '@/lib/auth/permissions';

export interface SafeActionServerError {
  code: ErrorCodeType | string;
  message: string;
  details?: unknown;
}

/**
 * Base Server Action client with shared machine-level error mapping.
 */
export const actionClient = createSafeActionClient({
  handleServerError(err): SafeActionServerError {
    const mapped = mapErrorToPayload(err);
    return {
      code: mapped.code,
      message: mapped.message,
      ...(mapped.details !== undefined ? { details: mapped.details } : {}),
    };
  },
});

/**
 * Authenticated Server Action client for logged-in users regardless of email verification
 * (used for verifyOtpAction, resendOtpAction).
 */
export const authSessionOnlyActionClient = actionClient.use(async ({ next }) => {
  const token = (await cookies()).get(AuthCookie.TOKEN)?.value;
  const session = token ? await JWTUtil.verify(token) : null;

  if (!session) {
    throw new UnauthorizedError('Authentication required', ErrorCode.UNAUTHORIZED);
  }

  return next({
    ctx: {
      session,
      role: getRoleFromSession(session),
    },
  });
});

/**
 * Authenticated & email-verified Server Action client.
 */
export const authActionClient = authSessionOnlyActionClient.use(async ({ ctx, next }) => {
  if (!ctx.session.emailVerified) {
    throw new ForbiddenError('Please verify your email first', ErrorCode.FORBIDDEN);
  }
  return next({ ctx });
});

/**
 * Reusable permission-guarded Server Action client factory.
 */
export function actionPermission(permission: PermissionType) {
  return authActionClient.use(async ({ ctx, next }) => {
    if (!hasPermission(ctx.role, permission)) {
      throw new ForbiddenError('Insufficient permissions', ErrorCode.FORBIDDEN);
    }
    return next({ ctx });
  });
}

/**
 * Super Admin Server Action client.
 */
export const superAdminActionClient = actionPermission(Permission.SUPER_ADMIN_ACCESS);
