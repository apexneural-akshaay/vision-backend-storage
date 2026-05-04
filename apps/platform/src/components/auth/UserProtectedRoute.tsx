import { Outlet, Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useSessionStore } from '@vision/auth';

interface ProtectedRouteProps {
  /** Kept for compatibility — onboarding is no longer required. */
  requireOnboarding?: boolean;
  children?: ReactNode;
}

/**
 * Guards the customer (user) shell. Only `org` and `branch` user_types pass.
 */
export const UserProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const session = useSessionStore((s) => s.session);
  const location = useLocation();

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (session.user.user_type === 'platform') {
    return <Navigate to="/unauthorized" replace />;
  }
  return children ? <>{children}</> : <Outlet />;
};
