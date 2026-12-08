'use client';

import { toast } from 'sonner';
import {
  parseActionError,
  ParsedClientError,
  SafeActionResultLike,
} from '@/lib/api/error-messages';

export interface RunActionOptions {
  successMessage?: string;
  showErrorToast?: boolean;
}

export type RunActionResult<TData> =
  | { ok: true; data: TData }
  | { ok: false; error: ParsedClientError };

/**
 * Frontend wrapper for executing `next-safe-action` Server Actions.
 * Handles machine-level ErrorCodes, 401 session redirects, and sonner toasts.
 */
export async function runAction<TInput, TData>(
  actionFn: (
    input: TInput
  ) => Promise<(SafeActionResultLike & { data?: TData }) | undefined>,
  input: TInput,
  options: RunActionOptions = {}
): Promise<RunActionResult<TData>> {
  const { successMessage, showErrorToast = true } = options;

  try {
    const res = await actionFn(input);

    if (!res || res.serverError || res.validationErrors) {
      const parsed = parseActionError(res);

      if (
        parsed.action === 'LOGIN' &&
        typeof window !== 'undefined' &&
        !window.location.pathname.startsWith('/login') &&
        !window.location.pathname.startsWith('/signup')
      ) {
        window.location.href = '/login?expired=true';
      }

      if (showErrorToast) {
        toast.error(parsed.message);
      }

      return { ok: false, error: parsed };
    }

    if (successMessage) {
      toast.success(successMessage);
    }

    return { ok: true, data: res.data as TData };
  } catch (err) {
    const parsed = parseActionError(null);
    if (showErrorToast) {
      toast.error(parsed.message);
    }
    return { ok: false, error: parsed };
  }
}
