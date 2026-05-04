/**
 * Authenticated API client.
 * - Reads bearer token from the unified session store.
 * - Auto-logs out and redirects on 401.
 * - Base URL from VITE_API_URL.
 */
import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { useSessionStore, API_BASE, loginRouteFor } from '@vision/auth';

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Attach bearer token + active branch header to every request ───────────
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const state = useSessionStore.getState();
  const token = state.session?.token;
  if (token) {
    config.headers = config.headers ?? {};
    (config.headers as any).Authorization = `Bearer ${token}`;
  }
  if (state.session?.user.user_type === 'branch' && state.activeBranchId) {
    config.headers = config.headers ?? {};
    (config.headers as any)['X-Active-Branch'] = state.activeBranchId;
  }
  return config;
});

// ── Auto-logout on 401 ─────────────────────────────────────────────────────
api.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      const userType = useSessionStore.getState().session?.user.user_type;
      useSessionStore.getState().logout();
      const dest = loginRouteFor(userType);
      // Avoid redirect loops on the login pages themselves
      if (typeof window !== 'undefined' && window.location.pathname !== dest) {
        window.location.href = dest;
      }
    }
    return Promise.reject(error);
  },
);

// ── Typed helpers ──────────────────────────────────────────────────────────
export async function apiGet<T>(path: string, params?: Record<string, any>): Promise<T> {
  const res = await api.get<T>(path, { params });
  return res.data;
}

export async function apiPost<T>(path: string, body?: any): Promise<T> {
  const res = await api.post<T>(path, body);
  return res.data;
}

export async function apiPatch<T>(path: string, body?: any): Promise<T> {
  const res = await api.patch<T>(path, body);
  return res.data;
}

export async function apiDelete<T>(path: string): Promise<T> {
  const res = await api.delete<T>(path);
  return res.data;
}
