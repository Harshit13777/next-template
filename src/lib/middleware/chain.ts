import { NextRequest, NextResponse } from 'next/server';
import type { AuthSessionPayload } from '@/features/auth/types/auth.types';
import type { UserRoleType } from '@/lib/constants/enums';

export interface MiddlewareContext {
  session?: AuthSessionPayload | null;
  role?: UserRoleType;
}

export type MiddlewareHandler = (
  req: NextRequest,
  res: NextResponse,
  ctx: MiddlewareContext
) => Promise<NextResponse | void> | NextResponse | void;

export interface RoutePipeline {
  match: string[];
  middlewares: MiddlewareHandler[];
}

/**
 * Executes an array of middleware handlers in sequence, sharing `ctx`.
 * Preserves headers (such as security headers and x-request-id) even when
 * a downstream middleware short-circuits with a redirect or error response.
 */
export function chain(handlers: MiddlewareHandler[]) {
  return async function runMiddleware(req: NextRequest): Promise<NextResponse> {
    let response = NextResponse.next();
    const ctx: MiddlewareContext = {};

    for (const handler of handlers) {
      const result = await handler(req, response, ctx);
      if (result) {
        response.headers.forEach((value, key) => {
          if (!result.headers.has(key)) {
            result.headers.set(key, value);
          }
        });

        if (result.status >= 300) {
          return result;
        }

        response = result;
      }
    }

    return response;
  };
}

/**
 * Matches the first route pipeline whose prefix matches `req.nextUrl.pathname`
 * and executes its middleware array in sequence.
 */
export function matchRoutePipelines(pipelines: RoutePipeline[]): MiddlewareHandler {
  return async (req, res, ctx) => {
    const { pathname } = req.nextUrl;
    const matched = pipelines.find((p) =>
      p.match.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
    );

    if (!matched) return;

    let currentRes = res;
    for (const mw of matched.middlewares) {
      const result = await mw(req, currentRes, ctx);
      if (result) {
        currentRes.headers.forEach((value, key) => {
          if (!result.headers.has(key)) {
            result.headers.set(key, value);
          }
        });

        if (result.status >= 300) {
          return result;
        }

        currentRes = result;
      }
    }

    return currentRes;
  };
}
