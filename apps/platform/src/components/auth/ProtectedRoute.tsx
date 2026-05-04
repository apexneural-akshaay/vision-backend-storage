import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSessionStore } from '@vision/auth';

/**
 * Guards the platform shell — only platform user_type can pass.
 * Customer users are redirected to /unauthorized.
 */
export function ProtectedRoute() {
  const session = useSessionStore((s) => s.session);
  const location = useLocation();

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (session.user.user_type !== 'platform') {
    return <Navigate to="/unauthorized" replace />;
  }
  return <Outlet />;
}
