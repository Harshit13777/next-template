import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { ErrorCode, ErrorCodeType } from './error-codes';

export class AppError extends Error {
  constructor(
    public override message: string,
    public statusCode: number = 500,
    public code: ErrorCodeType | string = ErrorCode.INTERNAL_SERVER_ERROR,
    public details?: unknown
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ValidationError extends AppError {
  constructor(message = 'Invalid request payload', details?: unknown) {
    super(message, 400, ErrorCode.VALIDATION_ERROR, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(
    message = 'Invalid credentials',
    code: ErrorCodeType = ErrorCode.UNAUTHORIZED
  ) {
    super(message, 401, code);
  }
}

export class ForbiddenError extends AppError {
  constructor(
    message = 'You do not have permission to perform this action',
    code: ErrorCodeType = ErrorCode.FORBIDDEN
  ) {
    super(message, 403, code);
  }
}

export class NotFoundError extends AppError {
  constructor(
    message = 'Resource not found',
    code: ErrorCodeType = ErrorCode.NOT_FOUND
  ) {
    super(message, 404, code);
  }
}

export class ConflictError extends AppError {
  constructor(
    message = 'Resource already exists',
    code: ErrorCodeType = ErrorCode.CONFLICT
  ) {
    super(message, 409, code);
  }
}

export class TooManyRequestsError extends AppError {
  constructor(message = 'Too many requests, please try again later') {
    super(message, 429, ErrorCode.RATE_LIMIT_EXCEEDED);
  }
}

export interface MappedErrorPayload {
  statusCode: number;
  code: ErrorCodeType | string;
  message: string;
  details?: unknown;
}

function isPrismaError(
  err: unknown
): err is { code: string; meta?: { target?: string[] | string } } {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    typeof (err as { code: unknown }).code === 'string' &&
    (err as { code: string }).code.startsWith('P')
  );
}

/**
 * Single shared error mapper used by both API Route Handlers (`handleApiError`)
 * and Server Actions (`next-safe-action` `handleServerError`).
 */
export function mapErrorToPayload(err: unknown): MappedErrorPayload {
  if (err instanceof ZodError) {
    return {
      statusCode: 400,
      code: ErrorCode.VALIDATION_ERROR,
      message: err.issues[0]?.message || 'Validation failed',
      details: err.flatten().fieldErrors,
    };
  }

  if (err instanceof AppError) {
    return {
      statusCode: err.statusCode,
      code: err.code,
      message: err.message,
      ...(err.details !== undefined ? { details: err.details } : {}),
    };
  }

  if (isPrismaError(err)) {
    if (err.code === 'P2002') {
      const target = Array.isArray(err.meta?.target)
        ? err.meta.target.join(',')
        : String(err.meta?.target || '');

      let code: ErrorCodeType = ErrorCode.CONFLICT;
      let message = 'A record with this value already exists.';

      if (target.includes('slug')) {
        code = ErrorCode.PORTFOLIO_SLUG_TAKEN;
        message = 'This portfolio URL slug is already taken.';
      } else if (target.includes('email')) {
        code = ErrorCode.AUTH_EMAIL_ALREADY_EXISTS;
        message = 'An account with this email already exists.';
      }

      return { statusCode: 409, code, message };
    }

    if (err.code === 'P2025') {
      return {
        statusCode: 404,
        code: ErrorCode.NOT_FOUND,
        message: 'The requested record was not found.',
      };
    }
  }

  console.error('[Unhandled Server Error]:', err);
  return {
    statusCode: 500,
    code: ErrorCode.INTERNAL_SERVER_ERROR,
    message: 'An unexpected internal error occurred.',
  };
}

export function apiSuccess<T>(data: T, status = 200) {
  return NextResponse.json(
    {
      success: true as const,
      data,
      timestamp: new Date().toISOString(),
    },
    { status }
  );
}

export function handleApiError(err: unknown) {
  const mapped = mapErrorToPayload(err);
  return NextResponse.json(
    {
      success: false as const,
      error: {
        code: mapped.code,
        message: mapped.message,
        ...(mapped.details !== undefined ? { details: mapped.details } : {}),
      },
      timestamp: new Date().toISOString(),
    },
    { status: mapped.statusCode }
  );
}
