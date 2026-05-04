import type { Branch, Region } from '@/types';

interface QuickStat {
  label: string;
  value: string;
  color: string;
}

interface SiteSelectorProps {
  branches: Branch[];
  regions: Region[];
  selectedId: string | null;
  onChange: (id: string | null) => void;
  showAllOption?: boolean;
  quickStats?: QuickStat[];
}

export function SiteSelector({
  branches, regions, selectedId, onChange, showAllOption = true, quickStats = [],
}: SiteSelectorProps) {
  const regionMap = new Map(regions.map((r) => [r.id, r.name]));
  const selected  = branches.find((b) => b.id === selectedId);

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      background: 'var(--sw-bg-1)',
      border: '0.5px solid var(--sw-border)',
      borderRadius: 10,
      padding: '8px 14px',
    }}>
      <span className="sw-label" style={{ color: 'var(--sw-text-3)', whiteSpace: 'nowrap' }}>
        VIEWING SITE
      </span>

      <select
        value={selectedId ?? ''}
        onChange={(e) => onChange(e.target.value || null)}
        style={{
          flex: 1,
          maxWidth: 340,
          background: 'var(--sw-bg-2)',
          border: '0.5px solid var(--sw-border)',
          borderRadius: 7,
          padding: '5px 10px',
          fontSize: 12,
          fontWeight: 600,
          color: 'var(--sw-text-1)',
          fontFamily: 'var(--sw-font-ui)',
          outline: 'none',
          cursor: 'pointer',
        }}
      >
        {showAllOption && <option value="">All Sites</option>}
        {branches.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}{regionMap.get(b.regionId) ? ` — ${regionMap.get(b.regionId)}` : ''}
          </option>
        ))}
      </select>

      {selected && (
        <>
          <div style={{ width: '0.5px', height: 16, background: 'var(--sw-border)' }} />
          <span style={{ fontSize: 11, color: 'var(--sw-text-3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 260 }}>
            {selected.address}
          </span>
        </>
      )}

      {quickStats.length > 0 && (
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 16, flexShrink: 0 }}>
          {quickStats.map((s) => (
            <div key={s.label} style={{ textAlign: 'right' }}>
              <div className="sw-mono" style={{ fontSize: 14, fontWeight: 700, color: s.color }}>{s.value}</div>
              <div className="sw-label" style={{ fontSize: 8, color: 'var(--sw-text-3)' }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Deterministic number variation seeded from branchId */
export function seedVal(branchId: string | null, base: number, range: number): number {
  const seed = branchId
    ? branchId.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
    : 0;
  return Math.max(0, base + Math.round(((seed * 31 + range) % range) - range / 2));
}
