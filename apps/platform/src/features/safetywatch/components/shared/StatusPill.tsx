import { AlertStatus } from '../../types';

const MAP: Record<AlertStatus, { bg: string; color: string; label: string }> = {
  open:         { bg: '#FEE2E2', color: '#991B1B', label: 'Open' },
  acknowledged: { bg: '#FEF3C7', color: '#92400E', label: 'Acknowledged' },
  resolved:     { bg: '#DCFCE7', color: '#166534', label: 'Resolved' },
};

export function StatusPill({ status }: { status: AlertStatus }) {
  const { bg, color, label } = MAP[status];
  return (
    <span
      className="sw-label"
      style={{
        background: bg,
        color,
        borderRadius: 20,
        padding: '2px 8px',
        fontSize: 10,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </span>
  );
}
