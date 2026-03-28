export type UserRole = 'super_admin' | 'admin' | 'editor' | 'support' | 'user';

export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  super_admin: ['*'], // all permissions
  admin: [
    'users.read', 'users.edit', 'users.ban', 'users.coins',
    'content.read', 'content.edit', 'content.delete',
    'payments.read', 'subscriptions.edit',
    'analytics.read', 'staff.read',
  ],
  editor: [
    'content.read', 'content.edit', 'content.delete',
    'analytics.read',
  ],
  support: [
    'users.read', 'content.read', 'analytics.read',
  ],
  user: [],
};

export function hasPermission(role: UserRole, permission: string): boolean {
  const perms = ROLE_PERMISSIONS[role];
  return perms.includes('*') || perms.includes(permission);
}

export function isAdmin(role: UserRole): boolean {
  return ['super_admin', 'admin'].includes(role);
}

export function isStaff(role: UserRole): boolean {
  return ['super_admin', 'admin', 'editor', 'support'].includes(role);
}
