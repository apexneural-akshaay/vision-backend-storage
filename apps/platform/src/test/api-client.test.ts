import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useSessionStore } from '@vision/auth';
import { api } from '@/lib/api';

describe('api client', () => {
  beforeEach(() => {
    useSessionStore.getState().logout();
  });

  it('attaches Bearer token from session store on outgoing requests', async () => {
    useSessionStore.getState().setSession({
      token: 'abc-123',
      user: { id: '1', name: 'X', email: 'x@a.com', role: 'super_admin', user_type: 'platform' },
    });

    const interceptor = (api.interceptors.request as any).handlers[0].fulfilled;
    const result = await interceptor({ headers: {} });
    expect(result.headers.Authorization).toBe('Bearer abc-123');
  });

  it('does not attach Authorization when no session', async () => {
    const interceptor = (api.interceptors.request as any).handlers[0].fulfilled;
    const result = await interceptor({ headers: {} });
    expect(result.headers.Authorization).toBeUndefined();
  });

  it('logs out on 401 and clears session', async () => {
    useSessionStore.getState().setSession({
      token: 'abc',
      user: { id: '1', name: 'X', email: 'x@a.com', role: 'super_admin', user_type: 'platform' },
    });
    expect(useSessionStore.getState().isAuthenticated).toBe(true);

    // Stub the redirect to avoid jsdom's "navigation not implemented" error.
    const originalLocation = window.location;
    delete (window as any).location;
    (window as any).location = { ...originalLocation, pathname: '/x', href: '/x' };

    const errorHandler = (api.interceptors.response as any).handlers[0].rejected;
    await errorHandler({ response: { status: 401 }, config: {}, isAxiosError: true }).catch(() => {
      // Expected — interceptor re-throws after logging out
    });

    expect(useSessionStore.getState().isAuthenticated).toBe(false);

    (window as any).location = originalLocation;
  });
});
