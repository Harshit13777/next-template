import { NextRequest, NextResponse } from 'next/server';

/**
 * Attaches baseline security headers to all outgoing responses.
 */
export function withSecurityHeaders(_req: NextRequest, res: NextResponse): NextResponse {
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('X-Frame-Options', 'DENY');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  return res;
}
