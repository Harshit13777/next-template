export const AuthCookie = {
  TOKEN: 'auth_token',
} as const;

export const UserRole = {
  CREATOR: 'CREATOR',
  SUPER_ADMIN: 'SUPER_ADMIN',
} as const;
export type UserRoleType = (typeof UserRole)[keyof typeof UserRole];

export const Permission = {
  DASHBOARD_READ: 'DASHBOARD_READ',
  PROFILE_WRITE: 'PROFILE_WRITE',
  BILLING_MANAGE: 'BILLING_MANAGE',
  SUPER_ADMIN_ACCESS: 'SUPER_ADMIN_ACCESS',
} as const;
export type PermissionType = (typeof Permission)[keyof typeof Permission];

export const PlanTier = {
  FREE: 'FREE',
  PRO: 'PRO',
  ENTERPRISE: 'ENTERPRISE',
} as const;
export type PlanTierType = (typeof PlanTier)[keyof typeof PlanTier];
