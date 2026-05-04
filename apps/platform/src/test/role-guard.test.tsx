import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, Outlet } from 'react-router-dom';
import { useSessionStore, RoleGuard, type Session } from '@vision/auth';

function setSession(s: Session | null) {
  if (s) useSessionStore.getState().setSession(s);
  else useSessionStore.getState().logout();
}

const platformSession: Session = {
  token: 't',
  user: { id: '1', name: 'P', email: 'p@a.com', role: 'super_admin', user_type: 'platform' },
};
const orgSession: Session = {
  token: 't',
  user: { id: '2', name: 'O', email: 'o@a.com', role: 'org_admin', user_type: 'org', org_id: 'org-1' },
};
const branchSession: Session = {
  token: 't',
  user: {
    id: '3', name: 'B', email: 'b@a.com', role: 'branch_admin',
    user_type: 'branch', org_id: 'org-1',
    assignments: [{ branch_id: 'br-1', branch_name: 'Branch 1', role: 'branch_admin' }],
  },
};

function Harness({ initialPath = '/protected' }: { initialPath?: string }) {
  return (
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route element={<RoleGuard allowed={['super_admin', 'admin']} userType="platform" />}>
          <Route path="/protected" element={<div>SECRET</div>} />
        </Route>
        <Route path="/login" element={<div>LOGIN</div>} />
        <Route path="/unauthorized" element={<div>UNAUTHORIZED</div>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('RoleGuard', () => {
  beforeEach(() => setSession(null));

  it('redirects to /login when no session', () => {
    render(<Harness />);
    expect(screen.getByText('LOGIN')).toBeInTheDocument();
    expect(screen.queryByText('SECRET')).not.toBeInTheDocument();
  });

  it('redirects to /unauthorized when role does not match', () => {
    setSession(orgSession); // org_admin trying to access platform-only route
    render(<Harness />);
    expect(screen.getByText('UNAUTHORIZED')).toBeInTheDocument();
    expect(screen.queryByText('SECRET')).not.toBeInTheDocument();
  });

  it('redirects to /unauthorized when user_type does not match', () => {
    setSession({
      token: 't',
      // role is "super_admin" (allowed) BUT user_type is org (not allowed)
      user: { id: 'x', name: 'X', email: 'x@a.com', role: 'super_admin', user_type: 'org', org_id: 'org-1' },
    });
    render(<Harness />);
    expect(screen.getByText('UNAUTHORIZED')).toBeInTheDocument();
  });

  it('renders the protected outlet when role + user_type match', () => {
    setSession(platformSession);
    render(<Harness />);
    expect(screen.getByText('SECRET')).toBeInTheDocument();
  });

  it('integration: branch_admin cannot reach platform training route', () => {
    setSession(branchSession);
    render(<Harness />);
    expect(screen.getByText('UNAUTHORIZED')).toBeInTheDocument();
    expect(screen.queryByText('SECRET')).not.toBeInTheDocument();
  });
});
