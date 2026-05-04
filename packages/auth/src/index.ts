// Roles & types — source of truth
export {
  Role,
  ROLE_LABELS,
  USER_TYPE_LABELS,
  PLATFORM_ROLES,
  ORG_ROLES,
  BRANCH_ROLES,
  rolesForUserType,
  getPermissions,
  defaultRouteFor,
  loginRouteFor,
  type AnyRole,
  type PlatformRole,
  type OrgRole,
  type BranchRole,
  type UserType,
  type Permission,
} from './roles';

// Permission helpers
export { can, canAny, canAll } from './can';

// Session store (new, preferred)
export {
  useSessionStore,
  useSession,
  useUser,
  useIsAuthenticated,
  useRole,
  useUserType,
  useActiveBranchId,
  getToken,
  getActiveBranchId,
  API_BASE,
  STORAGE_KEY,
  type Session,
  type SessionUser,
  type BranchAssignment,
} from './session';

// Legacy compat (do not use in new code)
export { useAuthStore } from './useRole';

// Guards
export { RoleGuard } from './RoleGuard';
