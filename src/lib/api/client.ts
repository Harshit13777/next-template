import { ErrorCode, ErrorCodeType } from './error-codes';

export class ApiClientError extends Error {
  constructor(
    public override message: string,
    public code: ErrorCodeType | string = ErrorCode.INTERNAL_SERVER_ERROR,
    public status: number = 500,
    public details?: Record<string, string[] | undefined> | unknown
  ) {
    super(message);
    this.name = 'ApiClientError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  error?: {
    code?: ErrorCodeType | string;
    message?: string;
    details?: Record<string, string[] | undefined> | unknown;
  };
  timestamp?: string;
}

/**
 * Centralized client-side HTTP wrapper.
 * Automatically unwraps { success, data, error } envelopes,
 * redirects expired 401 sessions to /login, and throws typed ApiClientError.
 */
export async function apiClient<T>(url: string, options?: RequestInit): Promise<T> {
  const isFormData = typeof FormData !== 'undefined' && options?.body instanceof FormData;

  const res = await fetch(url, {
    ...options,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...options?.headers,
    },
  });

  let json: ApiEnvelope<T> | null = null;
  try {
    json = (await res.json()) as ApiEnvelope<T>;
  } catch {
    // Non-JSON response fallback
  }

  if (!res.ok || !json?.success) {
    const errorMessage = json?.error?.message || `Request failed with status ${res.status}`;
    const errorCode = json?.error?.code || ErrorCode.INTERNAL_SERVER_ERROR;
    const errorDetails = json?.error?.details;

    if (
      (res.status === 401 ||
        errorCode === ErrorCode.UNAUTHORIZED ||
        errorCode === ErrorCode.AUTH_SESSION_EXPIRED) &&
      typeof window !== 'undefined' &&
      !window.location.pathname.startsWith('/login') &&
      !window.location.pathname.startsWith('/signup')
    ) {
      window.location.href = '/login?expired=true';
    }

    throw new ApiClientError(errorMessage, errorCode, res.status, errorDetails);
  }

  return json.data as T;
}
