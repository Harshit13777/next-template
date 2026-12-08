import type { AuthSessionPayload } from '@/features/auth/types/auth.types';
import {
  Permission,
  PermissionType,
  UserRole,
  UserRoleType,
} from '@/lib/constants/enums';

export const ROLE_PERMISSIONS: Record<UserRoleType, readonly PermissionType[]> = {
  [UserRole.CREATOR]: [
    Permission.DASHBOARD_READ,
    Permission.PROFILE_WRITE,
    Permission.BILLING_MANAGE,
  ],
  [UserRole.SUPER_ADMIN]: [
    Permission.DASHBOARD_READ,
    Permission.PROFILE_WRITE,
    Permission.BILLING_MANAGE,
    Permission.SUPER_ADMIN_ACCESS,
  ],
};

export function getRoleFromSession(
  session?: (Pick<AuthSessionPayload, 'isSuperAdmin'> & { role?: UserRoleType }) | null
): UserRoleType {
  if (session?.role) return session.role;
  return session?.isSuperAdmin ? UserRole.SUPER_ADMIN : UserRole.CREATOR;
}

export function hasPermission(
  role: UserRoleType | undefined,
  permission: PermissionType
): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}
