import { NextRequest, NextResponse } from 'next/server';

/**
 * Attaches a unique x-request-id header to every response for tracing.
 */
export function withRequestId(_req: NextRequest, res: NextResponse): NextResponse {
  if (!res.headers.has('x-request-id')) {
    res.headers.set('x-request-id', crypto.randomUUID());
  }
  return res;
}
