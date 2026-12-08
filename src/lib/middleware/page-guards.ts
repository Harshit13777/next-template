import { NextRequest, NextResponse } from 'next/server';
import { JWTUtil } from '@/features/auth/lib/jwt';
import {
  AuthCookie,
  PermissionType,
} from '@/lib/constants/enums';
import { getRoleFromSession, hasPermission } from '@/lib/auth/permissions';
import type { MiddlewareHandler } from './chain';

/**
 * Redirects already-authenticated users away from guest-only pages (/login, /signup).
 * Unverified users are sent to /verify-email; verified users to /admin or /super-admin.
 */
export const withGuestOnly: MiddlewareHandler = async (req) => {
  const token = req.cookies.get(AuthCookie.TOKEN)?.value;
  const session = token ? await JWTUtil.verify(token) : null;

  if (session) {
    if (!session.emailVerified) {
      return NextResponse.redirect(new URL('/verify-email', req.url));
    }
    const destination = session.isSuperAdmin ? '/super-admin' : '/admin';
    return NextResponse.redirect(new URL(destination, req.url));
  }
};

/**
 * Verifies `auth_token` cookie, populates `ctx.session` & `ctx.role`,
 * or redirects unauthenticated visitors to /login.
 */
export const withAuthPage: MiddlewareHandler = async (req, _res, ctx) => {
  const token = req.cookies.get(AuthCookie.TOKEN)?.value;
  const session = token ? await JWTUtil.verify(token) : null;

  if (!session) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('redirect', req.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  ctx.session = session;
  ctx.role = getRoleFromSession(session);
};

/**
 * Ensures the logged-in user has verified their email OTP.
 * Must follow `withAuthPage`.
 */
export const withVerifiedEmailPage: MiddlewareHandler = async (req, _res, ctx) => {
  if (!ctx.session?.emailVerified) {
    return NextResponse.redirect(new URL('/verify-email', req.url));
  }
};

/**
 * Ensures only unverified users can view /verify-email.
 * Verified users are redirected to /admin. Must follow `withAuthPage`.
 */
export const withUnverifiedOnly: MiddlewareHandler = async (req, _res, ctx) => {
  if (ctx.session?.emailVerified) {
    const destination = ctx.session.isSuperAdmin ? '/super-admin' : '/admin';
    return NextResponse.redirect(new URL(destination, req.url));
  }
};

/**
 * Enforces a specific `Permission` on a page route.
 * Must be placed after `withAuthPage` in the route's middleware array.
 */
export function withPermissionPage(permission: PermissionType): MiddlewareHandler {
  return async (req, _res, ctx) => {
    if (!hasPermission(ctx.role, permission)) {
      return NextResponse.redirect(new URL('/admin', req.url));
    }
  };
}
