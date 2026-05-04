/**
 * BACKWARDS-COMPAT SHIM.
 * The platform login page used `useAuthStore` with role + token state.
 * New unified store lives in `./session.ts` (`useSessionStore`).
 *
 * This shim exposes the OLD shape on top of the new store so existing
 * code keeps compiling. New code should import from `./session`.
 */
import { useSessionStore } from './session';
import type { AnyRole } from './roles';

interface LegacyAuthState {
  role: AnyRole | null;
  token: string | null;
  user: { id: string; name: string; email: string; role: AnyRole } | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
}

/**
 * Legacy `useAuthStore` — proxies to the new session store.
 * Returns a synchronous snapshot built from session state.
 */
export function useAuthStore<T = LegacyAuthState>(
  selector?: (s: LegacyAuthState) => T,
): T {
  return useSessionStore((s) => {
    const adapted: LegacyAuthState = {
      role: s.session?.user.role ?? null,
      token: s.session?.token ?? null,
      user: s.session
        ? {
            id: s.session.user.id,
            name: s.session.user.name,
            email: s.session.user.email,
            role: s.session.user.role,
          }
        : null,
      isAuthenticated: s.isAuthenticated,
      login: s.loginPlatform,
      logout: s.logout,
    };
    return (selector ? selector(adapted) : (adapted as unknown as T));
  });
}

// Static accessor for legacy `useAuthStore.getState().role` patterns
useAuthStore.getState = (): LegacyAuthState => {
  const s = useSessionStore.getState();
  return {
    role: s.session?.user.role ?? null,
    token: s.session?.token ?? null,
    user: s.session
      ? {
          id: s.session.user.id,
          name: s.session.user.name,
          email: s.session.user.email,
          role: s.session.user.role,
        }
      : null,
    isAuthenticated: s.isAuthenticated,
    login: s.loginPlatform,
    logout: s.logout,
  };
};

export function useRole(): AnyRole | null {
  return useSessionStore((s) => s.session?.user.role ?? null);
}

export function useIsAuthenticated(): boolean {
  return useSessionStore((s) => s.isAuthenticated);
}
