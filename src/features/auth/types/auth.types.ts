import { AuthProvider } from '@prisma/client';
import type { UserRoleType, PermissionType } from '@/lib/constants/enums';

export interface UserDto {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  provider: AuthProvider;
  role: UserRoleType;
  permissions: PermissionType[];
  isSuperAdmin: boolean;
  emailVerified: boolean;
  createdAt: Date;
}

export interface AuthSessionPayload {
  userId: string;
  email: string;
  name: string | null;
  role: UserRoleType;
  isSuperAdmin: boolean;
  emailVerified: boolean;
}

export interface AuthSuccessResult {
  user: UserDto;
  token: string;
}
