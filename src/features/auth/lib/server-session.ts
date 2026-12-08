import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { JWTUtil } from './jwt';
import {
  AuthCookie,
  PermissionType,
  UserRoleType,
} from '@/lib/constants/enums';
import { getRoleFromSession, hasPermission } from '@/lib/auth/permissions';
import type { AuthSessionPayload } from '../types/auth.types';

export interface ServerSession {
  session: AuthSessionPayload;
  role: UserRoleType;
}

/**
 * Reads and verifies the `auth_token` cookie inside Server Components.
 * Returns null if unauthenticated.
 */
export async function getServerSession(): Promise<ServerSession | null> {
  const token = (await cookies()).get(AuthCookie.TOKEN)?.value;
  if (!token) return null;

  const session = await JWTUtil.verify(token);
  if (!session) return null;

  return {
    session,
    role: getRoleFromSession(session),
  };
}

/**
 * Enforces authentication (and optional permission) inside Server Components.
 * Redirects to /login if unauthenticated, or /admin if lacking permission.
 */
export async function requireServerSession(options?: {
  permission?: PermissionType;
}): Promise<ServerSession> {
  const current = await getServerSession();
  if (!current) {
    redirect('/login');
  }

  if (options?.permission && !hasPermission(current.role, options.permission)) {
    redirect('/admin');
  }

  return current;
}
