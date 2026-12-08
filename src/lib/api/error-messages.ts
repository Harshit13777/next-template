import { ErrorCode, ErrorCodeType } from './error-codes';
import { ApiClientError } from './client';
import type { SafeActionServerError } from '@/lib/actions/safe-action';

export type ClientErrorAction = 'LOGIN' | 'UPGRADE' | 'RETRY';

export interface ParsedClientError {
  code: ErrorCodeType | string;
  message: string;
  fieldErrors?: Record<string, string[] | undefined>;
  action?: ClientErrorAction;
}

const ERROR_MESSAGES: Record<ErrorCodeType, { message: string; action?: ClientErrorAction }> = {
  [ErrorCode.VALIDATION_ERROR]: {
    message: 'Please check the highlighted fields and try again.',
  },
  [ErrorCode.BAD_REQUEST]: {
    message: 'The request could not be processed.',
  },
  [ErrorCode.UNAUTHORIZED]: {
    message: 'Please sign in to continue.',
    action: 'LOGIN',
  },
  [ErrorCode.AUTH_INVALID_CREDENTIALS]: {
    message: 'Invalid email or password.',
  },
  [ErrorCode.AUTH_SESSION_EXPIRED]: {
    message: 'Your session has expired. Please sign in again.',
    action: 'LOGIN',
  },
  [ErrorCode.AUTH_EMAIL_ALREADY_EXISTS]: {
    message: 'An account with this email already exists.',
  },
  [ErrorCode.AUTH_GOOGLE_FAILED]: {
    message: 'Google sign-in could not be completed. Please try again.',
    action: 'RETRY',
  },
  [ErrorCode.AUTH_OTP_INVALID]: {
    message: 'Invalid or expired verification code. Please try again or request a new one.',
  },
  [ErrorCode.AUTH_RESET_TOKEN_INVALID]: {
    message: 'This password reset link is invalid or has expired. Please request a new one.',
  },
  [ErrorCode.FORBIDDEN]: {
    message: 'You do not have permission to perform this action.',
  },
  [ErrorCode.PORTFOLIO_NOT_FOUND]: {
    message: 'This portfolio could not be found.',
  },
  [ErrorCode.PORTFOLIO_SLUG_TAKEN]: {
    message: 'This portfolio URL slug is already taken. Try another one.',
  },
  [ErrorCode.PORTFOLIO_DRAFT_PRIVATE]: {
    message: 'This portfolio is currently in draft mode.',
  },
  [ErrorCode.QUOTA_EXCEEDED]: {
    message: 'You have reached your plan limit. Upgrade to Pro to continue.',
    action: 'UPGRADE',
  },
  [ErrorCode.AI_PROVIDER_UNAVAILABLE]: {
    message: 'AI assistant is temporarily busy. Please try again in a moment.',
    action: 'RETRY',
  },
  [ErrorCode.RATE_LIMIT_EXCEEDED]: {
    message: 'Too many requests. Please wait a moment before trying again.',
    action: 'RETRY',
  },
  [ErrorCode.TOO_MANY_REQUESTS]: {
    message: 'Too many requests. Please wait a moment before trying again.',
    action: 'RETRY',
  },
  [ErrorCode.NOT_FOUND]: {
    message: 'The requested resource was not found.',
  },
  [ErrorCode.CONFLICT]: {
    message: 'This record conflicts with an existing one.',
  },
  [ErrorCode.INTERNAL_SERVER_ERROR]: {
    message: 'Something went wrong on our end. Please try again later.',
    action: 'RETRY',
  },
};

export function getClientErrorMessage(code: ErrorCodeType | string, fallback?: string): string {
  const entry = ERROR_MESSAGES[code as ErrorCodeType];
  return entry?.message || fallback || 'An unexpected error occurred.';
}

function resolveClientError(
  code: ErrorCodeType | string,
  fallbackMessage?: string,
  fieldErrors?: Record<string, string[] | undefined>
): ParsedClientError {
  const mapped = ERROR_MESSAGES[code as ErrorCodeType];
  return {
    code,
    message: mapped?.message || fallbackMessage || ERROR_MESSAGES[ErrorCode.INTERNAL_SERVER_ERROR].message,
    fieldErrors,
    action: mapped?.action,
  };
}

export function parseClientError(err: unknown): ParsedClientError {
  if (err instanceof ApiClientError) {
    return resolveClientError(
      err.code,
      err.message,
      err.details && typeof err.details === 'object'
        ? (err.details as Record<string, string[] | undefined>)
        : undefined
    );
  }

  if (err instanceof Error) {
    return resolveClientError(ErrorCode.INTERNAL_SERVER_ERROR, err.message);
  }

  return resolveClientError(ErrorCode.INTERNAL_SERVER_ERROR);
}

export interface SafeActionResultLike {
  serverError?: SafeActionServerError;
  validationErrors?: unknown;
}

/**
 * Parses `next-safe-action` result errors using the exact same ErrorCode dictionary.
 */
export function parseActionError(result?: SafeActionResultLike | null): ParsedClientError {
  if (result?.validationErrors && typeof result.validationErrors === 'object') {
    const fieldErrors: Record<string, string[] | undefined> = {};
    for (const [key, val] of Object.entries(result.validationErrors as Record<string, unknown>)) {
      if (val && typeof val === 'object' && '_errors' in val) {
        const errs = (val as { _errors?: string[] })._errors;
        if (Array.isArray(errs) && errs.length > 0) {
          fieldErrors[key] = errs;
        }
      }
    }
    return resolveClientError(ErrorCode.VALIDATION_ERROR, undefined, fieldErrors);
  }

  if (result?.serverError) {
    return resolveClientError(result.serverError.code, result.serverError.message);
  }

  return resolveClientError(ErrorCode.INTERNAL_SERVER_ERROR);
}
