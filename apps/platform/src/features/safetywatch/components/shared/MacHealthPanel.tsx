import { useHierarchyStore } from '@/stores/hierarchy.store';
import type { MacStatus } from '@/types';

const STATUS_STYLE: Record<MacStatus, { bg: string; color: string; dot: string }> = {
  online:   { bg: 'rgba(45,198,83,0.12)',  color: '#2DC653', dot: '#2DC653' },
  degraded: { bg: 'rgba(255,186,8,0.12)',  color: '#FFBA08', dot: '#FFBA08' },
  offline:  { bg: 'rgba(230,57,70,0.12)',  color: '#E63946', dot: '#E63946' },
};

function UsageRow({ cpu, mem, disk }: { cpu: number; mem: number; disk: number }) {
  return (
    <div style={{ display: 'flex', gap: 8, marginTop: 3 }}>
      {[
        { label: 'CPU',  val: cpu,  color: '#457B9D' },
        { label: 'MEM',  val: mem,  color: '#8338EC' },
        { label: 'DISK', val: disk, color: '#F4845F' },
      ].map(({ label, val, color }) => (
        <div key={label} style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
            <span className="sw-label" style={{ color: 'var(--sw-text-3)', fontSize: 8 }}>{label}</span>
            <span className="sw-mono" style={{ fontSize: 8, color: 'var(--sw-text-3)' }}>{val}%</span>
          </div>
          <div style={{ height: 3, background: 'var(--sw-bg-3)', borderRadius: 2 }}>
            <div style={{ width: `${val}%`, height: '100%', background: color, borderRadius: 2 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function MacHealthPanel() {
  const macs = useHierarchyStore((s) => s.macs);

  const online   = macs.filter((m) => m.status === 'online').length;
  const degraded = macs.filter((m) => m.status === 'degraded').length;
  const offline  = macs.filter((m) => m.status === 'offline').length;
  const total    = macs.length;
  const uptakePct = total > 0 ? Math.round((online / total) * 100) : 0;

  const groups: { label: string; status: MacStatus; count: number; pct: number }[] = [
    { label: 'Online',   status: 'online',   count: online,   pct: total ? online / total   : 0 },
    { label: 'Degraded', status: 'degraded', count: degraded, pct: total ? degraded / total : 0 },
    { label: 'Offline',  status: 'offline',  count: offline,  pct: total ? offline / total  : 0 },
  ];

  return (
    <div className="sw-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <span className="sw-label" style={{ color: 'var(--sw-text-2)', flex: 1 }}>MAC HEALTH</span>
        <span
          className="sw-mono"
          style={{
            fontSize: 11,
            color: uptakePct >= 90 ? '#2DC653' : uptakePct >= 70 ? '#FFBA08' : '#E63946',
            fontWeight: 700,
          }}
        >
          {online}/{total}
        </span>
      </div>

      {/* Stacked bar */}
      <div style={{ height: 6, borderRadius: 3, overflow: 'hidden', display: 'flex', gap: 1 }}>
        {groups.filter((g) => g.count > 0).map((g) => (
          <div
            key={g.status}
            style={{ flex: g.count, background: STATUS_STYLE[g.status].dot, transition: 'flex 0.4s ease' }}
          />
        ))}
      </div>

      {/* Status tiles */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
        {groups.map((g) => (
          <div key={g.status} style={{ background: STATUS_STYLE[g.status].bg, borderRadius: 8, padding: '8px 10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: STATUS_STYLE[g.status].dot }} />
              <span className="sw-label" style={{ color: STATUS_STYLE[g.status].color, fontSize: 9 }}>{g.label}</span>
            </div>
            <div className="sw-mono" style={{ fontSize: 18, fontWeight: 700, color: STATUS_STYLE[g.status].color }}>{g.count}</div>
            <div style={{ fontSize: 10, color: 'var(--sw-text-3)' }}>{Math.round(g.pct * 100)}%</div>
          </div>
        ))}
      </div>

      {/* Scrollable MAC list */}
      <div className="sw-scroll-red" style={{ maxHeight: 260, overflowY: 'auto' }}>
        {macs.map((mac) => {
          const s = STATUS_STYLE[mac.status];
          return (
            <div
              key={mac.id}
              style={{
                padding: '7px 0',
                borderBottom: '0.5px solid var(--sw-border)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <div style={{ width: 7, height: 7, borderRadius: '50%', background: s.dot, flexShrink: 0 }} />
                <span style={{ flex: 1, fontSize: 11, color: 'var(--sw-text-1)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {mac.displayName}
                </span>
                <span className="sw-mono" style={{ fontSize: 9, color: 'var(--sw-text-3)', marginRight: 6 }}>{mac.model}</span>
                <span
                  className="sw-label"
                  style={{ background: s.bg, color: s.color, borderRadius: 20, padding: '1px 6px', fontSize: 9, whiteSpace: 'nowrap' }}
                >
                  {mac.cameraCount} cams
                </span>
              </div>
              <div style={{ paddingLeft: 14 }}>
                <UsageRow cpu={mac.cpuUsage} mem={mac.memoryUsage} disk={mac.diskUsage} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
