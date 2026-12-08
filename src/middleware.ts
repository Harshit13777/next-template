import { NextRequest, NextResponse } from 'next/server';
import { chain, matchRoutePipelines, RoutePipeline } from '@/lib/middleware/chain';
import { withSecurityHeaders } from '@/lib/middleware/withSecurityHeaders';
import { withRequestId } from '@/lib/middleware/withRequestId';
import {
  withGuestOnly,
  withAuthPage,
  withVerifiedEmailPage,
  withUnverifiedOnly,
  withPermissionPage,
} from '@/lib/middleware/page-guards';
import { Permission } from '@/lib/constants/enums';

const PUBLIC_STATIC_PREFIXES = ['/_next', '/favicon.ico', '/icon.svg', '/data', '/images'];

/**
 * Per-route page middleware pipelines.
 * Each route group declares its own middleware array.
 */
const PAGE_PIPELINES: RoutePipeline[] = [
  {
    match: ['/login', '/signup', '/forgot-password', '/reset-password'],
    middlewares: [withGuestOnly],
  },
  {
    match: ['/verify-email'],
    middlewares: [withAuthPage, withUnverifiedOnly],
  },
  {
    match: ['/super-admin'],
    middlewares: [
      withAuthPage,
      withVerifiedEmailPage,
      withPermissionPage(Permission.SUPER_ADMIN_ACCESS),
    ],
  },
  {
    match: ['/admin'],
    middlewares: [withAuthPage, withVerifiedEmailPage],
  },
];

const runPipeline = chain([
  withSecurityHeaders,
  withRequestId,
  matchRoutePipelines(PAGE_PIPELINES),
]);

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (
    PUBLIC_STATIC_PREFIXES.some((prefix) => pathname.startsWith(prefix)) ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  return runPipeline(req);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
