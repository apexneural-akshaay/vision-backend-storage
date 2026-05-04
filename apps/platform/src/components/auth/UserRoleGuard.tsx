import { Navigate, Outlet } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useSessionStore } from '@vision/auth';
import { useAuthStore } from '@/stores/user-auth.store';
import { defaultRouteFor } from '@/lib/roleGuard';
import type { UserRole } from '@/types';

interface RoleGuardProps {
  /** Legacy UI roles (Owner | RegionManager | StoreManager | Monitor). */
  roles: UserRole[];
  children?: ReactNode;
}

/**
 * Customer-app role guard.
 * Translates legacy role names (Owner/RegionManager/StoreManager/Monitor) to
 * backend roles (org_admin/org_viewer/branch_admin/branch_viewer) under the hood.
 */
export const UserRoleGuard = ({ roles, children }: RoleGuardProps) => {
  const session = useSessionStore((s) => s.session);
  const user = useAuthStore((s) => s.user);

  if (!session || !user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }
  return children ? <>{children}</> : <Outlet />;
};

export const RoleDefaultRedirect = () => {
  const user = useAuthStore((s) => s.user);
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={defaultRouteFor(user.role)} replace />;
};
