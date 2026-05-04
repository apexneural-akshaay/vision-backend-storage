/**
 * LEGACY COMPAT SHIM.
 *
 * The customer portal originally had its own mock auth store with roles
 * `Owner | RegionManager | StoreManager | Monitor`. Auth is now handled by
 * the unified `@vision/auth` session store, with backend roles
 * `org_admin | org_viewer | branch_admin | branch_viewer`.
 *
 * To keep the existing ~80 customer pages compiling, this shim:
 *   - re-exposes the old `useAuthStore` shape
 *   - maps backend roles → legacy `UserRole` so role checks still work
 *   - provides a working `login` (org→branch fallback) and `logout`
 *
 * New code should import from `@vision/auth` (`useSessionStore`, `useUser`).
 */
import { create } from 'zustand';
import { useSessionStore, type AnyRole } from '@vision/auth';
import type { User, Organization, UserRole } from '@/types';

// ── Backend role → legacy UI role ──────────────────────────────────────────
function legacyRoleFor(role: AnyRole | null): UserRole {
  switch (role) {
    case 'org_admin':
      return 'Owner';
    case 'org_viewer':
      return 'RegionManager';
    case 'branch_admin':
      return 'StoreManager';
    case 'branch_viewer':
      return 'Monitor';
    // Platform roles shouldn't reach customer pages — fall back safely.
    default:
      return 'Owner';
  }
}

interface AuthState {
  user: User | null;
  org: Organization | null;
  onboardingCompleted: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signup: (name: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  completeOnboarding: (orgName: string, industry: Organization['industry']) => void;
  updateProfile: (updates: Partial<User>) => void;
}

function buildUser(): User | null {
  const s = useSessionStore.getState().session;
  if (!s) return null;
  if (s.user.user_type === 'platform') return null;
  return {
    id: s.user.id,
    orgId: s.user.org_id ?? '',
    name: s.user.name,
    email: s.user.email,
    role: legacyRoleFor(s.user.role),
    branchId: useSessionStore.getState().activeBranchId ?? undefined,
    lastLogin: new Date(),
  };
}

export const useAuthStore = create<AuthState>((set) => {
  // Subscribe to the unified session store so this shim always reflects
  // the real session — even after the unified login page mutates it.
  useSessionStore.subscribe((s) => {
    set({
      user: s.session && s.session.user.user_type !== 'platform'
        ? {
            id: s.session.user.id,
            orgId: s.session.user.org_id ?? '',
            name: s.session.user.name,
            email: s.session.user.email,
            role: legacyRoleFor(s.session.user.role),
            branchId: s.activeBranchId ?? undefined,
            lastLogin: new Date(),
          }
        : null,
    });
  });

  return {
    user: buildUser(),
    org: null,
    onboardingCompleted: true, // Onboarding is now handled by the platform flow.

    login: async (email: string, password: string) => {
      const res = await useSessionStore.getState().loginCustomer(email, password);
      return { ok: res.ok, error: res.error };
    },

    signup: async () => ({
      ok: false,
      error: 'Self-signup is disabled. Contact your administrator.',
    }),

    logout: () => {
      useSessionStore.getState().logout();
    },

    completeOnboarding: () => {
      set({ onboardingCompleted: true });
    },

    updateProfile: (updates) => {
      set((s) => (s.user ? { user: { ...s.user, ...updates } } : s));
    },
  };
});

// ── Public exports for legacy demo dropdowns ───────────────────────────────
// Empty list — no demo accounts in production.
export const DEMO_EMAILS: { email: string; role: UserRole }[] = [];
