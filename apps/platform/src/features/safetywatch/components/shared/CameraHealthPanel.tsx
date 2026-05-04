import { useCamerasStore } from '@/stores/cameras.store';
import type { CameraStatus } from '@/types';

const STATUS_STYLE: Record<CameraStatus, { bg: string; color: string; dot: string }> = {
  online:   { bg: 'rgba(45,198,83,0.12)',   color: '#2DC653', dot: '#2DC653' },
  degraded: { bg: 'rgba(255,186,8,0.12)',   color: '#FFBA08', dot: '#FFBA08' },
  offline:  { bg: 'rgba(230,57,70,0.12)',   color: '#E63946', dot: '#E63946' },
};

export function CameraHealthPanel() {
  const cameras = useCamerasStore((s) => s.cameras);

  const online   = cameras.filter((c) => c.status === 'online').length;
  const degraded = cameras.filter((c) => c.status === 'degraded').length;
  const offline  = cameras.filter((c) => c.status === 'offline').length;
  const total    = cameras.length;
  const uptakePct = total > 0 ? Math.round((online / total) * 100) : 0;

  const statusGroups: { label: string; status: CameraStatus; count: number; pct: number }[] = [
    { label: 'Online',   status: 'online',   count: online,   pct: total ? online / total   : 0 },
    { label: 'Degraded', status: 'degraded', count: degraded, pct: total ? degraded / total : 0 },
    { label: 'Offline',  status: 'offline',  count: offline,  pct: total ? offline / total  : 0 },
  ];

  return (
    <div className="sw-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <span className="sw-label" style={{ color: 'var(--sw-text-2)', flex: 1 }}>CAMERA HEALTH</span>
        <span className="sw-mono" style={{ fontSize: 11, color: uptakePct >= 90 ? '#2DC653' : uptakePct >= 70 ? '#FFBA08' : '#E63946', fontWeight: 700 }}>
          {online}/{total}
        </span>
      </div>

      {/* Stacked bar */}
      <div style={{ height: 6, borderRadius: 3, overflow: 'hidden', display: 'flex', gap: 1 }}>
        {statusGroups.filter((g) => g.count > 0).map((g) => (
          <div
            key={g.status}
            style={{
              flex: g.count,
              background: STATUS_STYLE[g.status].dot,
              transition: 'flex 0.4s ease',
            }}
          />
        ))}
      </div>

      {/* Status tiles */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
        {statusGroups.map((g) => (
          <div
            key={g.status}
            style={{
              background: STATUS_STYLE[g.status].bg,
              borderRadius: 8,
              padding: '8px 10px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: STATUS_STYLE[g.status].dot }} />
              <span className="sw-label" style={{ color: STATUS_STYLE[g.status].color, fontSize: 9 }}>{g.label}</span>
            </div>
            <div className="sw-mono" style={{ fontSize: 18, fontWeight: 700, color: STATUS_STYLE[g.status].color }}>{g.count}</div>
            <div style={{ fontSize: 10, color: 'var(--sw-text-3)' }}>{Math.round(g.pct * 100)}%</div>
          </div>
        ))}
      </div>

      {/* Per-camera scroll list */}
      <div className="sw-scroll-red" style={{ maxHeight: 180, overflowY: 'auto' }}>
        {cameras.map((cam) => {
          const s = STATUS_STYLE[cam.status];
          return (
            <div
              key={cam.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                padding: '4px 0',
                borderBottom: '0.5px solid var(--sw-border)',
              }}
            >
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: s.dot, flexShrink: 0 }} />
              <span style={{ flex: 1, fontSize: 11, color: 'var(--sw-text-1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {cam.name}
              </span>
              <span className="sw-mono" style={{ fontSize: 9, color: 'var(--sw-text-3)' }}>{cam.resolution}</span>
              <span
                className="sw-label"
                style={{
                  background: s.bg,
                  color: s.color,
                  borderRadius: 20,
                  padding: '1px 6px',
                  fontSize: 9,
                }}
              >
                {cam.status}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
