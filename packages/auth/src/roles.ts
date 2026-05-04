/**
 * Source-of-truth role and user_type definitions.
 * These MUST match the backend JWT payload exactly.
 */

// ── User type discriminator (from JWT payload `user_type`) ──────────────────
export type UserType = 'platform' | 'org' | 'branch';

// ── Backend roles ───────────────────────────────────────────────────────────
export type PlatformRole = 'super_admin' | 'admin' | 'viewer';
export type OrgRole = 'org_admin' | 'org_viewer';
export type BranchRole = 'branch_admin' | 'branch_viewer';
export type AnyRole = PlatformRole | OrgRole | BranchRole;

// ── Backwards-compat enum (existing code imports `Role.SuperAdmin` etc) ─────
export const Role = {
  SuperAdmin: 'super_admin',
  Admin: 'admin',
  Viewer: 'viewer',
  OrgAdmin: 'org_admin',
  OrgViewer: 'org_viewer',
  BranchAdmin: 'branch_admin',
  BranchViewer: 'branch_viewer',
  // Legacy aliases — kept so old code doesn't break during migration
  Operator: 'admin' as const,
} as const;
export type Role = AnyRole;

// ── Human-readable labels for UI ────────────────────────────────────────────
export const ROLE_LABELS: Record<AnyRole, string> = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  viewer: 'Viewer',
  org_admin: 'Org Admin',
  org_viewer: 'Org Viewer',
  branch_admin: 'Branch Admin',
  branch_viewer: 'Branch Viewer',
};

export const USER_TYPE_LABELS: Record<UserType, string> = {
  platform: 'Platform',
  org: 'Organization',
  branch: 'Branch',
};

// ── Role helpers ────────────────────────────────────────────────────────────
export const PLATFORM_ROLES: PlatformRole[] = ['super_admin', 'admin', 'viewer'];
export const ORG_ROLES: OrgRole[] = ['org_admin', 'org_viewer'];
export const BRANCH_ROLES: BranchRole[] = ['branch_admin', 'branch_viewer'];

export function rolesForUserType(t: UserType): readonly AnyRole[] {
  if (t === 'platform') return PLATFORM_ROLES;
  if (t === 'org') return ORG_ROLES;
  return BRANCH_ROLES;
}

// ── Permission matrix (action-level) ────────────────────────────────────────
export type Permission =
  | 'platform:manage_users'
  | 'platform:manage_orgs'
  | 'platform:approve_branches'
  | 'platform:manage_models'
  | 'platform:read_all'
  | 'org:manage_branches'
  | 'org:manage_users'
  | 'org:manage_models'
  | 'org:read'
  | 'branch:manage_devices'
  | 'branch:manage_cameras'
  | 'branch:manage_deployments'
  | 'branch:read';

const PERMS: Record<AnyRole, Permission[]> = {
  super_admin: [
    'platform:manage_users', 'platform:manage_orgs', 'platform:approve_branches',
    'platform:manage_models', 'platform:read_all',
  ],
  admin: [
    'platform:manage_models', 'platform:read_all',
  ],
  viewer: ['platform:read_all'],
  org_admin: [
    'org:manage_branches', 'org:manage_users', 'org:manage_models', 'org:read',
  ],
  org_viewer: ['org:read'],
  branch_admin: [
    'branch:manage_devices', 'branch:manage_cameras',
    'branch:manage_deployments', 'branch:read',
  ],
  branch_viewer: ['branch:read'],
};

export function getPermissions(role: AnyRole): Permission[] {
  return PERMS[role] ?? [];
}

// ── Default landing routes per role ─────────────────────────────────────────
export function defaultRouteFor(role: AnyRole): string {
  switch (role) {
    case 'super_admin':
      return '/platform/access';
    case 'admin':
    case 'viewer':
      return '/training/dashboard';
    case 'org_admin':
      return '/app/access';
    case 'org_viewer':
      return '/app/home';
    case 'branch_admin':
    case 'branch_viewer':
      return '/app/home';
  }
}

export function loginRouteFor(_userType?: UserType | null): string {
  return '/login';
}
