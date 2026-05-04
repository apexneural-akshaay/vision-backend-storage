import React from 'react';

interface KpiCardProps {
  label: string;
  children: React.ReactNode;
  sub?: string;
  accentColor?: string;
  style?: React.CSSProperties;
}

export function KpiCard({ label, children, sub, accentColor, style }: KpiCardProps) {
  return (
    <div className="sw-card" style={{ display: 'flex', flexDirection: 'column', gap: 6, ...style }}>
      <span className="sw-label" style={{ color: 'var(--sw-text-2)' }}>{label}</span>
      <div style={{ flex: 1 }}>{children}</div>
      {sub && (
        <span style={{ fontSize: 11, color: 'var(--sw-text-3)', fontFamily: 'var(--sw-font-ui)' }}>{sub}</span>
      )}
      {accentColor && (
        <div style={{ width: 28, height: 3, background: accentColor, borderRadius: 2 }} />
      )}
    </div>
  );
}
