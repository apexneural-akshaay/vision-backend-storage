/**
 * Unified session model — single login endpoint /auth/login.
 * Backend determines user_type from credentials.
 */
import { create } from 'zustand';
import type { AnyRole, BranchRole, UserType } from './roles';

const STORAGE_KEY = 'vision_session';
const ACTIVE_BRANCH_KEY = 'vision_active_branch';

const API_BASE: string = (() => {
  try {
    return (import.meta as any).env?.VITE_API_URL || 'http://localhost:3001';
  } catch {
    return 'http://localhost:3001';
  }
})();

export interface BranchAssignment {
  branch_id: string;
  branch_name: string | null;
  role: BranchRole;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  /** Platform & org users have a single role. Branch users derive role per-branch. */
  role: AnyRole;
  user_type: UserType;
  org_id?: string;
  /** Branch users: list of (branch, role) assignments. */
  assignments?: BranchAssignment[];
  must_change_password?: boolean;
}

export interface Session {
  token: string;
  user: SessionUser;
}

interface LoginResult {
  ok: boolean;
  error?: string;
  session?: Session;
}

interface SessionState {
  session: Session | null;
  isAuthenticated: boolean;
  isInitialised: boolean;
  /** For branch users only: which branch is currently active. Sent as X-Active-Branch. */
  activeBranchId: string | null;

  /** Unified login — backend determines user_type. */
  login: (email: string, password: string) => Promise<LoginResult>;
  /** Legacy aliases — both call the unified endpoint. */
  loginPlatform: (email: string, password: string) => Promise<LoginResult>;
  loginCustomer: (email: string, password: string) => Promise<LoginResult>;

  setActiveBranch: (branchId: string | null) => void;

  logout: () => void;
  setSession: (s: Session) => void;
}

function loadFromStorage(): Session | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

function saveToStorage(s: Session | null) {
  if (typeof window === 'undefined') return;
  if (s) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  else sessionStorage.removeItem(STORAGE_KEY);
}

function loadActiveBranch(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return sessionStorage.getItem(ACTIVE_BRANCH_KEY);
  } catch {
    return null;
  }
}

function saveActiveBranch(id: string | null) {
  if (typeof window === 'undefined') return;
  try {
    if (id) sessionStorage.setItem(ACTIVE_BRANCH_KEY, id);
    else sessionStorage.removeItem(ACTIVE_BRANCH_KEY);
  } catch {
    // ignore
  }
}

async function callLogin(
  email: string,
  password: string,
): Promise<LoginResult> {
  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      let message = 'Invalid email or password';
      try {
        const data = await res.json();
        if (data?.message) message = Array.isArray(data.message) ? data.message[0] : data.message;
      } catch {
        // ignore body parse error
      }
      return { ok: false, error: message };
    }

    const data = await res.json();
    const userType: UserType = data.user_type;

    // For branch users, the backend doesn't return a single `role`. We pick the
    // first assignment's role as the default — the user can switch branches via
    // the topbar dropdown which updates `activeBranchId` and (effectively) role.
    let role: AnyRole;
    if (userType === 'branch') {
      const first = data.user.assignments?.[0];
      if (!first) {
        return { ok: false, error: 'No branch assignments — contact your org admin' };
      }
      role = first.role;
    } else {
      role = data.user.role;
    }

    const session: Session = {
      token: data.access_token,
      user: {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role,
        user_type: userType,
        org_id: data.user.org_id,
        assignments: data.user.assignments,
        must_change_password: data.user.must_change_password === true,
      },
    };
    return { ok: true, session };
  } catch {
    return { ok: false, error: 'Cannot reach server. Check your connection.' };
  }
}

export const useSessionStore = create<SessionState>((set, get) => {
  const stored = loadFromStorage();
  const storedActiveBranch = loadActiveBranch();

  return {
    session: stored,
    isAuthenticated: !!stored,
    isInitialised: true,
    activeBranchId: storedActiveBranch,

    setSession: (s) => {
      saveToStorage(s);
      // Branch users: pick first assignment as active branch by default.
      let activeBranchId: string | null = null;
      if (s.user.user_type === 'branch' && s.user.assignments?.length) {
        activeBranchId = s.user.assignments[0].branch_id;
        saveActiveBranch(activeBranchId);
      } else {
        saveActiveBranch(null);
      }
      set({ session: s, isAuthenticated: true, activeBranchId });
    },

    setActiveBranch: (branchId) => {
      const s = get().session;
      if (!s || s.user.user_type !== 'branch') return;
      const assignment = s.user.assignments?.find((a) => a.branch_id === branchId);
      if (!assignment) return;
      // Update the user's effective role to the role for that branch.
      const next: Session = {
        ...s,
        user: { ...s.user, role: assignment.role },
      };
      saveToStorage(next);
      saveActiveBranch(branchId);
      set({ session: next, activeBranchId: branchId });
    },

    login: async (email, password) => {
      const r = await callLogin(email, password);
      if (r.ok && r.session) get().setSession(r.session);
      return r;
    },

    loginPlatform: async (email, password) => {
      const r = await callLogin(email, password);
      if (r.ok && r.session) get().setSession(r.session);
      return r;
    },

    loginCustomer: async (email, password) => {
      const r = await callLogin(email, password);
      if (r.ok && r.session) get().setSession(r.session);
      return r;
    },

    logout: () => {
      saveToStorage(null);
      saveActiveBranch(null);
      try {
        sessionStorage.removeItem('platform_auth');
        sessionStorage.removeItem('auth');
        localStorage.removeItem('vp_auth_v2');
      } catch {
        // ignore
      }
      set({ session: null, isAuthenticated: false, activeBranchId: null });
    },
  };
});

// ── Convenience selectors / hooks ───────────────────────────────────────────
export function useSession(): Session | null {
  return useSessionStore((s) => s.session);
}

export function useUser(): SessionUser | null {
  return useSessionStore((s) => s.session?.user ?? null);
}

export function useIsAuthenticated(): boolean {
  return useSessionStore((s) => s.isAuthenticated);
}

export function useRole(): AnyRole | null {
  return useSessionStore((s) => s.session?.user.role ?? null);
}

export function useUserType(): UserType | null {
  return useSessionStore((s) => s.session?.user.user_type ?? null);
}

export function useActiveBranchId(): string | null {
  return useSessionStore((s) => s.activeBranchId);
}

export function getToken(): string | null {
  return useSessionStore.getState().session?.token ?? null;
}

export function getActiveBranchId(): string | null {
  return useSessionStore.getState().activeBranchId;
}

export { API_BASE, STORAGE_KEY };
