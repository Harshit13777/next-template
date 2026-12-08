import { NextRequest, NextResponse } from 'next/server';
import { JWTUtil } from '@/features/auth/lib/jwt';
import { AuthSessionPayload } from '@/features/auth/types/auth.types';
import {
  handleApiError,
  UnauthorizedError,
  ForbiddenError,
} from '@/lib/api/error-handler';
import { ErrorCode } from '@/lib/api/error-codes';
import {
  AuthCookie,
  Permission,
  PermissionType,
  UserRoleType,
} from '@/lib/constants/enums';
import { getRoleFromSession, hasPermission } from '@/lib/auth/permissions';

export interface ApiContext {
  session?: AuthSessionPayload;
  role?: UserRoleType;
}

export type ApiMiddleware<TContext = unknown> = (
  req: NextRequest,
  ctx: ApiContext,
  routeContext: TContext
) => Promise<void> | void;

export type ApiHandler<TContext = unknown> = (
  req: NextRequest,
  ctx: ApiContext,
  routeContext: TContext
) => Promise<NextResponse> | NextResponse;

/**
 * Express-style composable API middleware runner.
 * Runs each middleware in order, then executes the controller handler.
 */
export function withApiMiddlewares<TContext = unknown>(
  middlewares: ApiMiddleware<TContext>[],
  handler: ApiHandler<TContext>
) {
  return async (req: NextRequest, routeContext: TContext): Promise<NextResponse> => {
    try {
      const ctx: ApiContext = {};
      for (const mw of middlewares) {
        await mw(req, ctx, routeContext);
      }
      return await handler(req, ctx, routeContext);
    } catch (err) {
      return handleApiError(err);
    }
  };
}

/**
 * Verifies JWT session cookie or Bearer token and populates `ctx.session` & `ctx.role`.
 */
export const apiAuth: ApiMiddleware = async (req, ctx) => {
  const token =
    req.cookies.get(AuthCookie.TOKEN)?.value ||
    req.headers.get('authorization')?.replace(/^Bearer\s+/i, '');

  const session = token ? await JWTUtil.verify(token) : null;
  if (!session) {
    throw new UnauthorizedError('Authentication required', ErrorCode.UNAUTHORIZED);
  }

  ctx.session = session;
  ctx.role = getRoleFromSession(session);
};

/**
 * Enforces a specific `Permission` on an API route. Must follow `apiAuth`.
 */
export function apiPermission(permission: PermissionType): ApiMiddleware {
  return (_req, ctx) => {
    if (!hasPermission(ctx.role, permission)) {
      throw new ForbiddenError('Insufficient permissions', ErrorCode.FORBIDDEN);
    }
  };
}

export type AuthenticatedHandler<TContext = unknown> = (
  req: NextRequest,
  session: AuthSessionPayload,
  context: TContext
) => Promise<NextResponse> | NextResponse;

/**
 * Shortcut wrapper for authenticated API routes.
 */
export function withAuthUser<TContext = unknown>(
  handler: AuthenticatedHandler<TContext>
) {
  return withApiMiddlewares<TContext>([apiAuth], (req, ctx, routeContext) =>
    handler(req, ctx.session!, routeContext)
  );
}

/**
 * Shortcut wrapper for Super Admin API routes.
 */
export function withSuperAdmin<TContext = unknown>(
  handler: AuthenticatedHandler<TContext>
) {
  return withApiMiddlewares<TContext>(
    [apiAuth, apiPermission(Permission.SUPER_ADMIN_ACCESS)],
    (req, ctx, routeContext) => handler(req, ctx.session!, routeContext)
  );
}
