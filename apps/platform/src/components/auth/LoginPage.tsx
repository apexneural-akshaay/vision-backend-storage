import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Lock, Eye, EyeOff, ShieldCheck, Loader2 } from 'lucide-react';
import { useSessionStore, defaultRouteFor } from '@vision/auth';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});
type FormValues = z.infer<typeof schema>;

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const session = useSessionStore((s) => s.session);
  const login = useSessionStore((s) => s.login);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Already signed in? Bounce to default route for that role.
  if (session) {
    const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname;
    return <Navigate to={from ?? defaultRouteFor(session.user.role)} replace />;
  }

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: FormValues) => {
    setSubmitError(null);
    const res = await login(values.email.trim().toLowerCase(), values.password);
    if (!res.ok) {
      setSubmitError(res.error || 'Login failed');
      return;
    }
    const role = useSessionStore.getState().session?.user.role;
    const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname;
    navigate(from ?? (role ? defaultRouteFor(role) : '/app/home'), { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--surface-0)] px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        {/* Brand header */}
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-[var(--radius-card)] bg-[var(--accent)] text-white">
            <ShieldCheck size={26} />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
              Welcome back
            </h1>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Sign in to your Vision AI account
            </p>
          </div>
        </div>

        {/* Form card */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4 rounded-[var(--radius-card)] border border-[var(--border-default)] bg-[var(--surface-1)] p-6"
          style={{ boxShadow: 'var(--shadow-card)' }}
          noValidate
        >
          {/* Email */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Email
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[var(--text-muted)]">
                <Mail size={16} />
              </span>
              <input
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                className="w-full rounded-[var(--radius-input)] border border-[var(--border-default)] bg-[var(--surface-2)] py-2.5 pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
                {...register('email')}
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs text-[var(--error)]">{errors.email.message}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Password
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[var(--text-muted)]">
                <Lock size={16} />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full rounded-[var(--radius-input)] border border-[var(--border-default)] bg-[var(--surface-2)] py-2.5 pl-9 pr-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-3 flex items-center text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-[var(--error)]">{errors.password.message}</p>
            )}
          </div>

          {/* Submit error */}
          {submitError && (
            <div
              role="alert"
              className="rounded-[var(--radius-badge)] border border-[var(--error-border)] bg-[var(--error-muted)] px-3 py-2 text-xs text-[var(--error)]"
            >
              {submitError}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-[var(--radius-button)] bg-[var(--accent)] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Signing in…
              </>
            ) : (
              'Sign in'
            )}
          </button>
        </form>

        <p className="text-center text-xs text-[var(--text-muted)]">
          Need an account? Contact your organization administrator.
        </p>
      </div>
    </div>
  );
};
