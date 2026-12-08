import { OAuth2Client } from 'google-auth-library';
import { UnauthorizedError } from '@/lib/api/error-handler';
import { serverEnv } from '@/config/env';

const clientId = serverEnv.GOOGLE_CLIENT_ID;
const client = new OAuth2Client(clientId);

export interface GoogleVerifiedUser {
  sub: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
}

export class GoogleOAuthUtil {
  static async verifyIdToken(idToken: string): Promise<GoogleVerifiedUser> {
    try {
      const ticket = await client.verifyIdToken({
        idToken,
        audience: clientId,
      });

      const payload = ticket.getPayload();
      if (!payload || !payload.email || !payload.sub) {
        throw new UnauthorizedError('Malformed Google ID token payload');
      }

      return {
        sub: payload.sub,
        email: payload.email.toLowerCase().trim(),
        name: payload.name || payload.email.split('@')[0],
        avatarUrl: payload.picture || null,
      };
    } catch (err: any) {
      if (err instanceof UnauthorizedError) throw err;
      throw new UnauthorizedError(`Google authentication failed: ${err?.message || 'Invalid token'}`);
    }
  }
}
