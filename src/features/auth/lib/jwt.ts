import { SignJWT, jwtVerify } from 'jose';
import { AuthSessionPayload } from '../types/auth.types';
import { serverEnv } from '@/config/env';

const JWT_SECRET = new TextEncoder().encode(serverEnv.JWT_SECRET);

export class JWTUtil {
  static async sign(payload: AuthSessionPayload): Promise<string> {
    return new SignJWT({ ...payload })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('7d')
      .sign(JWT_SECRET);
  }

  static async verify(token: string): Promise<AuthSessionPayload | null> {
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      return payload as unknown as AuthSessionPayload;
    } catch {
      return null;
    }
  }
}
