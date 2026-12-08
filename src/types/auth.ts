export interface AuthUser {
  id: string;
  email?: string;
  role: 'admin' | 'user';
  name?: string;
}

export interface AuthSession {
  user: AuthUser | null;
  token?: string;
  expiresAt?: number;
}
