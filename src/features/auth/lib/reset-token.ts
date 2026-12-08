import { SignJWT, jwtVerify, decodeJwt } from 'jose';
import { serverEnv } from '@/config/env';

const RESET_PURPOSE = 'PASSWORD_RESET';

function getResetSigningKey(currentPasswordHash?: string | null): Uint8Array {
  return new TextEncoder().encode(
    `${serverEnv.JWT_SECRET}:${currentPasswordHash || 'oauth'}`
  );
}

/**
 * Signs a 15-minute password reset JWT bound to both `userId` and `currentPasswordHash`.
 * Automatically invalidates once the password is changed.
 */
export async function signPasswordResetToken(
  userId: string,
  currentPasswordHash?: string | null
): Promise<string> {
  return new SignJWT({ userId, purpose: RESET_PURPOSE })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('15m')
    .sign(getResetSigningKey(currentPasswordHash));
}

export function decodePasswordResetUserId(token: string): string | null {
  try {
    const payload = decodeJwt(token);
    if (
      payload &&
      payload.purpose === RESET_PURPOSE &&
      typeof payload.userId === 'string'
    ) {
      return payload.userId;
    }
    return null;
  } catch {
    return null;
  }
}

export async function verifyPasswordResetToken(
  token: string,
  currentPasswordHash?: string | null
): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(
      token,
      getResetSigningKey(currentPasswordHash)
    );
    if (payload.purpose !== RESET_PURPOSE || typeof payload.userId !== 'string') {
      return null;
    }
    return payload.userId;
  } catch {
    return null;
  }
}
