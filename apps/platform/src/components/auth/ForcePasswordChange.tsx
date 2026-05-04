import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSessionStore } from '@vision/auth';

/**
 * Wraps protected route subtrees. If the logged-in user has
 * must_change_password=true, redirect them to /change-password until done.
 */
export function ForcePasswordChange() {
  const session = useSessionStore((s) => s.session);
  const location = useLocation();

  if (
    session?.user.must_change_password &&
    location.pathname !== '/change-password'
  ) {
    return (
      <Navigate
        to="/change-password"
        replace
        state={{ from: location.pathname }}
      />
    );
  }
  return <Outlet />;
}
