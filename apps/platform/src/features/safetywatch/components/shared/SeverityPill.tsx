import { Severity } from '../../types';

const MAP: Record<Severity, { bg: string; color: string; label: string }> = {
  critical: { bg: '#FEE2E2', color: '#991B1B', label: 'Critical' },
  high:     { bg: '#FEF3C7', color: '#92400E', label: 'High' },
  medium:   { bg: '#DBEAFE', color: '#1E40AF', label: 'Medium' },
  low:      { bg: '#F0FDF4', color: '#166534', label: 'Low' },
};

export function SeverityPill({ severity }: { severity: Severity }) {
  const { bg, color, label } = MAP[severity];
  return (
    <span
      className="sw-label"
      style={{
        background: bg,
        color,
        borderRadius: 20,
        padding: '2px 8px',
        fontSize: 10,
      }}
    >
      {label}
    </span>
  );
}
