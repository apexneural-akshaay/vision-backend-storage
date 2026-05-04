import { ReactNode } from 'react';
import { vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { useSessionStore } from '@vision/auth';
import type { Session } from '@vision/auth';

/**
 * Pre-authenticate the session store with a fixture. Call inside `beforeEach`
 * or at the top of a test before rendering route subtrees that require auth.
 */
export function setSession(session: Session | null) {
  if (session) {
    useSessionStore.getState().setSession(session);
  } else {
    useSessionStore.getState().logout();
  }
}

export const fixtures = {
  superAdmin: (): Session => ({
    token: 'tok_platform_super',
    user: {
      id: 'p-1',
      name: 'Platform Super',
      email: 'super@apexneural.com',
      role: 'super_admin',
      user_type: 'platform',
    },
  }),
  orgAdmin: (): Session => ({
    token: 'tok_org_admin',
    user: {
      id: 'o-1',
      name: 'Org Admin',
      email: 'admin@acme.test',
      role: 'org_admin',
      user_type: 'org',
      org_id: 'org-1',
    },
  }),
  branchAdmin: (): Session => ({
    token: 'tok_branch_admin',
    user: {
      id: 'b-1',
      name: 'Branch Admin',
      email: 'admin@store.test',
      role: 'branch_admin',
      user_type: 'branch',
      org_id: 'org-1',
      assignments: [{ branch_id: 'br-1', branch_name: 'Branch 1', role: 'branch_admin' }],
    },
  }),
};

/** Render a component at a specific in-memory route. */
export function renderAt(initialPath: string, children: ReactNode) {
  return (
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="*" element={<>{children}</>} />
      </Routes>
    </MemoryRouter>
  );
}

/** Build a fetch mock returning a JSON response with a given status. */
export function mockFetchJson(status: number, body: unknown) {
  return vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response);
}
