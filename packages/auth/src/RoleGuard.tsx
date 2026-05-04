import { Outlet, Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useSessionStore } from './session';
import type { AnyRole, UserType } from './roles';

interface RoleGuardProps {
  /** Roles allowed to access this subtree. */
  allowed: readonly AnyRole[];
  /** Optional user_type restriction (platform | org | branch). */
  userType?: UserType | UserType[];
  /** Where to send unauthenticated users. */
  redirectTo?: string;
  /** Render children inline instead of <Outlet/>. */
  children?: ReactNode;
}

export function RoleGuard({
  allowed,
  userType,
  redirectTo = '/login',
  children,
}: RoleGuardProps) {
  const session = useSessionStore((s) => s.session);
  const location = useLocation();

  if (!session) {
    return <Navigate to={redirectTo} replace state={{ from: location }} />;
  }

  if (userType) {
    const allowedTypes = Array.isArray(userType) ? userType : [userType];
    if (!allowedTypes.includes(session.user.user_type)) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  if (!allowed.includes(session.user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}
