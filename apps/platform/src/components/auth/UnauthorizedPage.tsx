import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, LogOut } from 'lucide-react';
import { useSessionStore, defaultRouteFor, loginRouteFor, ROLE_LABELS } from '@vision/auth';

export function UnauthorizedPage() {
  const navigate = useNavigate();
  const session = useSessionStore((s) => s.session);
  const logout = useSessionStore((s) => s.logout);

  const handleSignOut = () => {
    const userType = session?.user.user_type;
    logout();
    navigate(loginRouteFor(userType), { replace: true });
  };

  const homeRoute = session ? defaultRouteFor(session.user.role) : '/login';

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--surface-0)] px-4">
      <div
        className="w-full max-w-md rounded-[var(--radius-card)] border border-[var(--border-default)] bg-[var(--surface-1)] p-8 text-center"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--error-muted)] text-[var(--error)]">
          <ShieldAlert size={28} />
        </div>

        <h1 className="text-xl font-semibold text-[var(--text-primary)]">
          Access denied
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          You don't have permission to view this page.
        </p>

        {session && (
          <div className="mt-5 rounded-[var(--radius-badge)] border border-[var(--border-default)] bg-[var(--surface-2)] px-3 py-2 text-left text-xs text-[var(--text-secondary)]">
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-muted)]">Signed in as</span>
              <span className="font-medium text-[var(--text-primary)]">
                {session.user.email}
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between">
              <span className="text-[var(--text-muted)]">Role</span>
              <span className="font-medium text-[var(--text-primary)]">
                {ROLE_LABELS[session.user.role]}
              </span>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-2">
          <Link
            to={homeRoute}
            className="inline-flex w-full items-center justify-center gap-2 rounded-[var(--radius-button)] bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
          >
            <ArrowLeft size={14} />
            Back to dashboard
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex w-full items-center justify-center gap-2 rounded-[var(--radius-button)] border border-[var(--border-default)] bg-[var(--surface-2)] px-4 py-2.5 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-3)]"
          >
            <LogOut size={14} />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
