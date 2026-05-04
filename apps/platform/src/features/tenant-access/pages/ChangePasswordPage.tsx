import { useState } from 'react';
import { useNavigate, Navigate, useLocation } from 'react-router-dom';
import { Lock, Eye, EyeOff, Loader2, CheckCircle2 } from 'lucide-react';
import { useSessionStore, defaultRouteFor } from '@vision/auth';
import { apiPost } from '@/lib/api';
import { Button } from '../components/Button';
import { FormField } from '../components/FormField';

const CHANGE_PASSWORD_PATH = '/auth/change-password';

export default function ChangePasswordPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const session = useSessionStore((s) => s.session);
  const setSession = useSessionStore((s) => s.setSession);

  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!session) return <Navigate to="/login" replace />;

  const forced = session.user.must_change_password === true;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPw.length < 8) { setError('Password must be at least 8 characters.'); return; }
    if (newPw !== confirmPw) { setError('Passwords do not match.'); return; }
    if (newPw === currentPw) { setError('New password must differ from current.'); return; }

    setBusy(true);
    try {
      await apiPost(CHANGE_PASSWORD_PATH, { current_password: currentPw, new_password: newPw });
      // Update local flag immediately so guards stop redirecting back.
      setSession({
        ...session,
        user: { ...session.user, must_change_password: false },
      });
      setSuccess(true);
      setTimeout(() => {
        const from = (location.state as { from?: string })?.from;
        navigate(from || defaultRouteFor(session.user.role), { replace: true });
      }, 1200);
    } catch (e: any) {
      setError(e?.response?.data?.message ?? 'Failed to change password');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--surface-0)] px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-[var(--radius-card)] bg-[var(--accent)] text-white">
            <Lock size={26} />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
              {forced ? 'Set a new password' : 'Change password'}
            </h1>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              {forced
                ? 'For security, please replace the temporary password we sent you.'
                : 'Pick a new password for your account.'}
            </p>
          </div>
        </div>

        {success ? (
          <div className="flex flex-col items-center gap-3 rounded-[var(--radius-card)] border border-[var(--success-border)] bg-[var(--success-muted)] p-6 text-center">
            <CheckCircle2 size={28} className="text-[var(--success)]" />
            <p className="text-sm font-medium text-[var(--text-primary)]">Password updated</p>
            <p className="text-xs text-[var(--text-muted)]">Redirecting…</p>
          </div>
        ) : (
          <form
            onSubmit={submit}
            className="space-y-4 rounded-[var(--radius-card)] border border-[var(--border-default)] bg-[var(--surface-1)] p-6"
            style={{ boxShadow: 'var(--shadow-card)' }}
          >
            <FormField label={forced ? 'Temporary password' : 'Current password'} required>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'}
                  className="w-full rounded-[var(--radius-input)] border border-[var(--border-default)] bg-[var(--surface-2)] px-3 py-2 pr-10 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
                  value={currentPw}
                  onChange={(e) => setCurrentPw(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  className="absolute inset-y-0 right-3 flex items-center text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                  aria-label="Toggle"
                >
                  {show ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </FormField>

            <FormField label="New password" hint="Minimum 8 characters." required>
              <input
                type="password"
                className="w-full rounded-[var(--radius-input)] border border-[var(--border-default)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                minLength={8}
                required
                autoComplete="new-password"
              />
            </FormField>

            <FormField label="Confirm new password" required>
              <input
                type="password"
                className="w-full rounded-[var(--radius-input)] border border-[var(--border-default)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
                minLength={8}
                required
                autoComplete="new-password"
              />
            </FormField>

            {error && (
              <div className="rounded-[var(--radius-badge)] border border-[var(--error-border)] bg-[var(--error-muted)] px-3 py-2 text-xs text-[var(--error)]">
                {error}
              </div>
            )}

            <Button type="submit" loading={busy} className="w-full">
              {busy ? <Loader2 size={14} className="animate-spin" /> : null}
              {busy ? 'Updating…' : 'Change password'}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
