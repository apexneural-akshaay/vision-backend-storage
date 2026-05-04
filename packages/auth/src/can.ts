import { type AnyRole, type Permission, getPermissions } from './roles';

export function can(role: AnyRole | null | undefined, permission: Permission): boolean {
  if (!role) return false;
  return getPermissions(role).includes(permission);
}

export function canAny(role: AnyRole | null | undefined, permissions: Permission[]): boolean {
  if (!role) return false;
  const rolePerms = getPermissions(role);
  return permissions.some((p) => rolePerms.includes(p));
}

export function canAll(role: AnyRole | null | undefined, permissions: Permission[]): boolean {
  if (!role) return false;
  const rolePerms = getPermissions(role);
  return permissions.every((p) => rolePerms.includes(p));
}
