interface ZoneRowProps {
  rank: number;
  name: string;
  headcount: number;
  maxCount: number;
}

export function ZoneRow({ rank, name, headcount, maxCount }: ZoneRowProps) {
  const pct = (headcount / maxCount) * 100;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 0', borderBottom: '0.5px solid var(--sw-border)' }}>
      <span className="sw-mono" style={{ width: 14, fontSize: 10, color: 'var(--sw-text-3)', textAlign: 'right', flexShrink: 0 }}>{rank}</span>
      <span style={{ flex: 1, fontSize: 11, color: 'var(--sw-text-1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</span>
      <div style={{ width: 60, height: 3, background: 'var(--sw-bg-3)', borderRadius: 2, flexShrink: 0 }}>
        <div className="sw-bar-fill" style={{ width: `${pct}%`, height: '100%', background: 'var(--sw-red)', borderRadius: 2 }} />
      </div>
      <span className="sw-mono" style={{ width: 36, fontSize: 11, color: 'var(--sw-red)', fontWeight: 700, textAlign: 'right', flexShrink: 0 }}>
        {headcount.toLocaleString()}
      </span>
    </div>
  );
}
