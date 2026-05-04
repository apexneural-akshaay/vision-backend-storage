import { ReactNode } from 'react';

type Tone = 'success' | 'warning' | 'error' | 'info' | 'neutral';

const tones: Record<Tone, string> = {
  success: 'bg-[var(--success-muted)] text-[var(--success)] border-[var(--success-border)]',
  warning: 'bg-[var(--warning-muted)] text-[var(--warning)] border-[var(--warning-border)]',
  error: 'bg-[var(--error-muted)] text-[var(--error)] border-[var(--error-border)]',
  info: 'bg-[var(--info-muted)] text-[var(--info)] border-[var(--info-border)]',
  neutral: 'bg-[var(--surface-2)] text-[var(--text-secondary)] border-[var(--border-default)]',
};

export function StatusPill({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[var(--radius-badge)] border px-2 py-0.5 text-2xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

const ROLE_TONES: Record<string, Tone> = {
  super_admin: 'error',
  admin: 'info',
  viewer: 'neutral',
  org_admin: 'info',
  org_viewer: 'neutral',
  branch_admin: 'info',
  branch_viewer: 'neutral',
};

export function RolePill({ role, label }: { role: string; label: string }) {
  return <StatusPill tone={ROLE_TONES[role] ?? 'neutral'}>{label}</StatusPill>;
}

const STATUS_TONES: Record<string, Tone> = {
  active: 'success',
  approved: 'success',
  pending: 'warning',
  rejected: 'error',
  inactive: 'neutral',
  disabled: 'neutral',
  online: 'success',
  offline: 'neutral',
  error: 'error',
};

export function StateBadge({ state }: { state: string }) {
  return <StatusPill tone={STATUS_TONES[state] ?? 'neutral'}>{state}</StatusPill>;
}
