import { cookies } from 'next/headers';
import { AuthCookie } from '@/lib/constants/enums';
import { serverEnv } from '@/config/env';

const SEVEN_DAYS_SECONDS = 7 * 24 * 60 * 60;

export async function setServerAuthCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(AuthCookie.TOKEN, token, {
    httpOnly: true,
    secure: serverEnv.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SEVEN_DAYS_SECONDS,
  });
}

export async function clearServerAuthCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(AuthCookie.TOKEN, '', {
    httpOnly: true,
    secure: serverEnv.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

export async function getServerAuthToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(AuthCookie.TOKEN)?.value;
}
