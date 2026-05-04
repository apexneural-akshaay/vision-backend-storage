import { Navigate } from 'react-router-dom';

/**
 * Self-signup is disabled — accounts are provisioned by:
 *   - super_admin (creates orgs + first org_admin)
 *   - org_admin (creates branch users)
 */
export const SignupPage = () => {
  return <Navigate to="/login" replace />;
};
