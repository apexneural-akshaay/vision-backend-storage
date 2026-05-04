import { CSSProperties } from 'react';

interface SensorCellProps {
  name: string;
  active: number;
  total: number;
  index: number;
}

function getColors(pct: number): { bg: string; color: string } {
  if (pct >= 1)      return { bg: 'rgba(45,198,83,0.15)',  color: '#2DC653' };
  if (pct >= 0.8)    return { bg: 'rgba(255,186,8,0.15)',  color: '#FFBA08' };
  return               { bg: 'rgba(230,57,70,0.15)',   color: '#E63946' };
}

export function SensorCell({ name, active, total, index }: SensorCellProps) {
  const pct = active / total;
  const { bg, color } = getColors(pct);

  const style: CSSProperties = {
    background: bg,
    borderRadius: 7,
    padding: '8px 10px',
    display: 'flex',
    flexDirection: 'column',
    gap: 3,
    animation: `sw-cell-in 0.3s ease both`,
    animationDelay: `${index * 30}ms`,
  };

  return (
    <div style={style}>
      <span className="sw-label" style={{ color, fontSize: 9 }}>{name}</span>
      <span className="sw-mono" style={{ color, fontWeight: 700, fontSize: 12 }}>{active}/{total}</span>
    </div>
  );
}
