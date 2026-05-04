import { useState, useMemo } from 'react';
import { SiteSelector, seedVal } from '../shared/SiteSelector';
import { useUIStore } from '@/stores/user-ui.store';
import { useRoleScope } from '@/hooks/useRoleScope';

type OverlayMode = 'ppe' | 'fire' | 'dwell' | 'breach';
type SideTab = 'zones' | 'details';

const OVERLAY_TABS: { key: OverlayMode; label: string }[] = [
  { key: 'ppe',    label: 'PPE violations' },
  { key: 'fire',   label: 'Fire & heat' },
  { key: 'dwell',  label: 'Dwell time' },
  { key: 'breach', label: 'Zone breaches' },
];

const OVERLAY_COLOR: Record<OverlayMode, { hex: string; center: string; glow: string }> = {
  ppe:    { hex: '#6478DC', center: 'rgba(100,120,220,', glow: 'rgba(60,80,200,'  },
  fire:   { hex: '#E63946', center: 'rgba(230,57,70,',   glow: 'rgba(180,20,20,' },
  dwell:  { hex: '#2DC653', center: 'rgba(45,198,83,',   glow: 'rgba(20,140,50,' },
  breach: { hex: '#FFBA08', center: 'rgba(255,186,8,',   glow: 'rgba(200,130,0,' },
};

const SEVERITY_STYLE: Record<string, { bg: string; color: string }> = {
  Critical: { bg: 'rgba(230,57,70,0.15)',  color: '#E63946' },
  High:     { bg: 'rgba(244,132,95,0.15)', color: '#F4845F' },
  Medium:   { bg: 'rgba(69,123,157,0.15)', color: '#457B9D' },
  Low:      { bg: 'rgba(45,198,83,0.15)',  color: '#2DC653' },
};

const BASE_ZONES = [
  { id: 'welding',    name: 'Welding Bay',    workers: 48, dwell: 6.2, ppe: 0.85, fire: 0.60, dwellD: 0.90, breach: 0.70, cams: 4 },
  { id: 'assembly',   name: 'Assembly Line',  workers: 62, dwell: 4.8, ppe: 0.70, fire: 0.40, dwellD: 0.70, breach: 0.50, cams: 5 },
  { id: 'chemical',   name: 'Chemical Store', workers: 12, dwell: 2.1, ppe: 0.75, fire: 0.50, dwellD: 0.30, breach: 0.80, cams: 3 },
  { id: 'boiler',     name: 'Boiler House',   workers: 18, dwell: 5.5, ppe: 0.55, fire: 0.85, dwellD: 0.60, breach: 0.45, cams: 3 },
  { id: 'paint',      name: 'Paint Booth',    workers: 24, dwell: 4.2, ppe: 0.60, fire: 0.70, dwellD: 0.50, breach: 0.55, cams: 4 },
  { id: 'coldstorage',name: 'Cold Storage',   workers:  9, dwell: 1.8, ppe: 0.25, fire: 0.20, dwellD: 0.20, breach: 0.30, cams: 2 },
  { id: 'labwing',    name: 'Lab Wing',       workers: 14, dwell: 3.1, ppe: 0.40, fire: 0.35, dwellD: 0.45, breach: 0.40, cams: 3 },
];

function densityToSeverity(d: number): 'Critical' | 'High' | 'Medium' | 'Low' {
  if (d >= 0.75) return 'Critical';
  if (d >= 0.55) return 'High';
  if (d >= 0.35) return 'Medium';
  return 'Low';
}

function genDots(zoneId: string, branchId: string | null, count: number): { x: number; y: number }[] {
  const seed = (zoneId + (branchId ?? 'x')).split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  let s = seed;
  return Array.from({ length: Math.min(18, Math.max(2, count)) }, () => {
    s = (s * 1664525 + 1013904223) & 0x7fffffff;
    const x = 8 + (s % 84);
    s = (s * 1664525 + 1013904223) & 0x7fffffff;
    const y = 20 + (s % 60);
    return { x, y };
  });
}

function useSiteZoneData(branchId: string | null, timeHour: number) {
  return useMemo(() => {
    const sv = (base: number, range: number) => seedVal(branchId, base, range);
    const timeScale = Math.max(0.1, Math.sin(Math.max(0, (timeHour - 5) * Math.PI / 16)));

    const zones = BASE_ZONES.map((z) => {
      const workerSeed = sv(z.workers * 10, z.workers * 2) / (z.workers * 10);
      const workers = Math.max(1, Math.round(z.workers * workerSeed * Math.max(0.25, timeScale)));
      const dwellBase = sv(Math.round(z.dwell * 10), 15);
      const dwell = `${Math.floor(dwellBase / 10)}.${dwellBase % 10}m`;
      const f = sv(10, 3) / 10;
      return {
        ...z,
        workers,
        dwell,
        density: {
          ppe:    Math.min(1, z.ppe    * f * Math.max(0.3, timeScale)),
          fire:   Math.min(1, z.fire   * f * Math.max(0.3, timeScale)),
          dwell:  Math.min(1, z.dwellD * f * Math.max(0.3, timeScale)),
          breach: Math.min(1, z.breach * f * Math.max(0.3, timeScale)),
        },
      };
    });

    const totalWorkers  = zones.reduce((s, z) => s + z.workers, 0);
    const ppeViolations = sv(34, 20);
    const zoneBreaches  = sv(17, 10);
    const complianceRaw = sv(914, 40);
    const compliance    = `${Math.floor(complianceRaw / 10)}.${complianceRaw % 10}%`;
    const avgDwellRaw   = sv(42, 12);
    const avgDwell      = `${Math.floor(avgDwellRaw / 10)}.${avgDwellRaw % 10} min`;

    return { zones, totalWorkers, ppeViolations, zoneBreaches, compliance, avgDwell };
  }, [branchId, timeHour]);
}

interface ZoneBoxProps {
  zone: ReturnType<typeof useSiteZoneData>['zones'][number];
  mode: OverlayMode;
  branchId: string | null;
  selected: boolean;
  onSelect: () => void;
}

function ZoneBox({ zone, mode, branchId, selected, onSelect }: ZoneBoxProps) {
  const d    = zone.density[mode];
  const oc   = OVERLAY_COLOR[mode];
  const dots = genDots(zone.id, branchId, zone.workers);

  return (
    <div
      onClick={onSelect}
      style={{
        position: 'relative',
        border: `0.5px solid ${selected ? oc.hex : 'var(--sw-border)'}`,
        borderRadius: 7,
        background: 'var(--sw-bg-0)',
        overflow: 'hidden',
        cursor: 'pointer',
        height: 110,
        transition: 'border-color 0.15s',
      }}
    >
      {/* Radial heat blob */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: `radial-gradient(ellipse 65% 58% at 50% 55%, ${oc.center}${(d * 0.82).toFixed(2)}) 0%, ${oc.glow}${(d * 0.55).toFixed(2)}) 44%, transparent 72%)`,
        pointerEvents: 'none',
      }} />

      {/* Zone name */}
      <span style={{
        position: 'absolute', top: 7, left: 8,
        fontSize: 10, fontWeight: 600,
        color: 'var(--sw-text-1)',
        fontFamily: 'var(--sw-font-ui)',
        zIndex: 2,
      }}>
        {zone.name}
      </span>

      {/* Worker dots */}
      {dots.map((dot, i) => (
        <div key={i} style={{
          position: 'absolute',
          left: `${dot.x}%`,
          top: `${dot.y}%`,
          width: 4, height: 4,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.55)',
          transform: 'translate(-50%,-50%)',
          zIndex: 1,
          pointerEvents: 'none',
        }} />
      ))}

      {/* Cam badge */}
      <div style={{
        position: 'absolute', bottom: 6, left: 8, zIndex: 2,
        background: 'rgba(0,0,0,0.32)', borderRadius: 3,
        padding: '1px 5px',
        fontSize: 8, color: '#7B9FD4',
        fontFamily: 'var(--sw-font-mono)', fontWeight: 600,
      }}>
        {zone.cams} cams
      </div>

      {/* Density % */}
      <div style={{
        position: 'absolute', bottom: 6, right: 8, zIndex: 2,
        fontSize: 8, color: 'rgba(255,255,255,0.45)',
        fontFamily: 'var(--sw-font-mono)',
      }}>
        {Math.round(d * 100)}%
      </div>
    </div>
  );
}

const FLOORS = ['Ground floor', 'Floor 1', 'Floor 2'];

export function ZoneMapping() {
  const [overlay, setOverlay]       = useState<OverlayMode>('ppe');
  const [sideTab, setSideTab]       = useState<SideTab>('zones');
  const [timeHour, setTimeHour]     = useState(14);
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const [floor, setFloor]           = useState('Ground floor');

  const { branches, regions, role } = useRoleScope();

  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(
    branches.length === 1 ? branches[0].id : null,
  );

  const site = useSiteZoneData(selectedBranchId, timeHour);
  const row1 = site.zones.slice(0, 3);
  const row2 = site.zones.slice(3);
  const oc   = OVERLAY_COLOR[overlay];

  return (
    <div style={{ padding: 12 }}>

      {/* Site selector */}
      <div style={{ marginBottom: 10 }}>
        <SiteSelector
          branches={branches}
          regions={regions}
          selectedId={selectedBranchId}
          onChange={setSelectedBranchId}
          showAllOption={role === 'Owner' || role === 'RegionManager'}
          quickStats={[
            { label: 'WORKERS ON SITE', value: site.totalWorkers.toLocaleString(),  color: '#457B9D' },
            { label: 'PPE VIOLATIONS',  value: site.ppeViolations.toLocaleString(), color: '#E63946' },
            { label: 'COMPLIANCE',      value: site.compliance,                      color: '#2DC653' },
          ]}
        />
      </div>

      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, marginBottom: 10 }}>
        {[
          { label: 'WORKERS ON SITE', value: site.totalWorkers.toLocaleString(),  sub: 'Right now',        color: '#457B9D' },
          { label: 'AVG DWELL TIME',  value: site.avgDwell,                       sub: 'Per zone visit',   color: '#2DC653' },
          { label: 'PPE VIOLATIONS',  value: site.ppeViolations.toLocaleString(), sub: 'Last 24 hrs',      color: '#E63946' },
          { label: 'ZONE BREACHES',   value: site.zoneBreaches.toLocaleString(),  sub: 'Restricted areas', color: '#F4845F' },
          { label: 'COMPLIANCE',      value: site.compliance,                      sub: 'PPE + zone rules', color: '#8338EC' },
        ].map((k) => (
          <div key={k.label} style={{ background: 'var(--sw-bg-2)', borderRadius: 10, padding: '10px 14px' }}>
            <div className="sw-label" style={{ color: 'var(--sw-text-3)', marginBottom: 4 }}>{k.label}</div>
            <div className="sw-mono" style={{ fontSize: 22, fontWeight: 700, color: k.color }}>{k.value}</div>
            <div style={{ fontSize: 10, color: 'var(--sw-text-3)' }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Overlay selector + floor + site dropdowns */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
        <span className="sw-label" style={{ color: 'var(--sw-text-3)', marginRight: 2 }}>OVERLAY</span>
        {OVERLAY_TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setOverlay(t.key)}
            style={{
              background: overlay === t.key ? 'var(--sw-bg-3)' : 'var(--sw-bg-2)',
              border: `0.5px solid ${overlay === t.key ? OVERLAY_COLOR[t.key].hex : 'var(--sw-border)'}`,
              borderRadius: 20,
              padding: '4px 12px',
              fontSize: 11,
              fontFamily: 'var(--sw-font-ui)',
              fontWeight: 500,
              color: overlay === t.key ? 'var(--sw-text-1)' : 'var(--sw-text-3)',
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            {t.label}
          </button>
        ))}
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
          <select
            value={selectedBranchId ?? ''}
            onChange={(e) => setSelectedBranchId(e.target.value || null)}
            style={{ background: 'var(--sw-bg-2)', border: '0.5px solid var(--sw-border)', borderRadius: 7, padding: '4px 10px', fontSize: 11, color: 'var(--sw-text-1)', fontFamily: 'var(--sw-font-ui)', outline: 'none', cursor: 'pointer' }}
          >
            {(role === 'Owner' || role === 'RegionManager') && <option value="">All Sites</option>}
            {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <select
            value={floor}
            onChange={(e) => setFloor(e.target.value)}
            style={{ background: 'var(--sw-bg-2)', border: '0.5px solid var(--sw-border)', borderRadius: 7, padding: '4px 10px', fontSize: 11, color: 'var(--sw-text-1)', fontFamily: 'var(--sw-font-ui)', outline: 'none', cursor: 'pointer' }}
          >
            {FLOORS.map((f) => <option key={f}>{f}</option>)}
          </select>
        </div>
      </div>

      {/* Time slider */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
        <span className="sw-label" style={{ color: 'var(--sw-text-3)', width: 34 }}>TIME</span>
        <span className="sw-mono" style={{ fontSize: 11, color: '#E63946', width: 40 }}>
          {String(timeHour).padStart(2, '0')}:00
        </span>
        <input
          type="range"
          min={0} max={23} value={timeHour}
          onChange={(e) => setTimeHour(Number(e.target.value))}
          style={{ flex: 1, accentColor: '#E63946', cursor: 'pointer' }}
        />
        <span className="sw-mono" style={{ fontSize: 11, color: 'var(--sw-text-3)', width: 40 }}>23:00</span>
      </div>

      {/* Floor plan + zone list */}
      <div style={{ display: 'flex', gap: 10 }}>

        {/* Floor plan */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Legend bar */}
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: 11, color: 'var(--sw-text-3)' }}>
              Showing:&nbsp;
              <span style={{ color: 'var(--sw-text-1)', fontWeight: 600 }}>
                {OVERLAY_TABS.find((t) => t.key === overlay)?.label} density
              </span>
            </span>
            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 10, color: 'var(--sw-text-3)' }}>Low</span>
              <div style={{ width: 72, height: 8, borderRadius: 4, background: `linear-gradient(to right, var(--sw-bg-3), ${oc.hex})` }} />
              <span style={{ fontSize: 10, color: 'var(--sw-text-3)' }}>High</span>
            </div>
          </div>

          {/* Building footprint */}
          <div style={{
            border: '1px solid var(--sw-border)',
            borderRadius: 10,
            background: 'var(--sw-bg-1)',
            padding: 10,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}>
            {/* Row 1 — 3 zones */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {row1.map((z) => (
                <ZoneBox key={z.id} zone={z} mode={overlay} branchId={selectedBranchId}
                  selected={selectedZone === z.id}
                  onSelect={() => setSelectedZone(z.id === selectedZone ? null : z.id)} />
              ))}
            </div>
            {/* Row 2 — 4 zones */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
              {row2.map((z) => (
                <ZoneBox key={z.id} zone={z} mode={overlay} branchId={selectedBranchId}
                  selected={selectedZone === z.id}
                  onSelect={() => setSelectedZone(z.id === selectedZone ? null : z.id)} />
              ))}
            </div>
          </div>
        </div>

        {/* Right panel */}
        <div style={{ width: 280, flexShrink: 0 }}>
          <div className="sw-card" style={{ padding: 0, overflow: 'hidden' }}>
            {/* Tabs */}
            <div style={{ display: 'flex', borderBottom: '0.5px solid var(--sw-border)' }}>
              {(['zones', 'details'] as SideTab[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setSideTab(t)}
                  className={sideTab === t ? 'sw-tab-active' : 'sw-tab-inactive'}
                  style={{
                    flex: 1, background: 'none', border: 'none', cursor: 'pointer',
                    padding: '8px 0', fontSize: 11,
                    fontFamily: 'var(--sw-font-ui)', fontWeight: 500,
                  }}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>

            {/* Zones list */}
            {sideTab === 'zones' && (
              <div className="sw-scroll-red" style={{ maxHeight: 460, overflowY: 'auto' }}>
                {site.zones.map((z) => {
                  const d   = z.density[overlay];
                  const sev = densityToSeverity(d);
                  const ss  = SEVERITY_STYLE[sev];
                  return (
                    <div
                      key={z.id}
                      onClick={() => { setSelectedZone(z.id === selectedZone ? null : z.id); setSideTab('details'); }}
                      style={{
                        padding: '8px 12px',
                        borderBottom: '0.5px solid var(--sw-border)',
                        cursor: 'pointer',
                        background: selectedZone === z.id ? 'var(--sw-bg-2)' : 'transparent',
                        transition: 'background 0.1s',
                      }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'var(--sw-bg-2)'; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.background = selectedZone === z.id ? 'var(--sw-bg-2)' : 'transparent'; }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 3 }}>
                        <span style={{ flex: 1, fontSize: 12, fontWeight: 600, color: 'var(--sw-text-1)', fontFamily: 'var(--sw-font-ui)' }}>
                          {z.name}
                        </span>
                        <span style={{ background: ss.bg, color: ss.color, borderRadius: 20, padding: '1px 7px', fontSize: 9, fontFamily: 'var(--sw-font-ui)', fontWeight: 700 }}>
                          {sev}
                        </span>
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--sw-text-3)', marginBottom: 5 }}>
                        <span className="sw-mono">{z.workers}</span> workers &nbsp;·&nbsp;
                        <span className="sw-mono">{z.dwell}</span> avg dwell &nbsp;·&nbsp;
                        <span className="sw-mono">{Math.round(d * 100)}%</span> density
                      </div>
                      <div style={{ height: 3, background: 'var(--sw-bg-3)', borderRadius: 2 }}>
                        <div style={{ width: `${d * 100}%`, height: '100%', background: ss.color, borderRadius: 2, transition: 'width 0.3s' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Zone details */}
            {sideTab === 'details' && (
              <div style={{ padding: 12 }}>
                {selectedZone ? (() => {
                  const z  = site.zones.find((z) => z.id === selectedZone)!;
                  const d  = z.density[overlay];
                  const sev = densityToSeverity(d);
                  const ss  = SEVERITY_STYLE[sev];
                  return (
                    <>
                      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                        <span style={{ flex: 1, fontSize: 13, fontWeight: 700, color: 'var(--sw-text-1)', fontFamily: 'var(--sw-font-ui)' }}>{z.name}</span>
                        <span style={{ background: ss.bg, color: ss.color, borderRadius: 20, padding: '2px 9px', fontSize: 10, fontWeight: 700 }}>{sev}</span>
                      </div>
                      {[
                        { label: 'Workers',        value: z.workers.toString() },
                        { label: 'Avg dwell',       value: z.dwell },
                        { label: 'Cameras',         value: `${z.cams} cams` },
                        { label: 'PPE density',     value: `${Math.round(z.density.ppe * 100)}%` },
                        { label: 'Fire density',    value: `${Math.round(z.density.fire * 100)}%` },
                        { label: 'Dwell density',   value: `${Math.round(z.density.dwell * 100)}%` },
                        { label: 'Breach density',  value: `${Math.round(z.density.breach * 100)}%` },
                      ].map((r) => (
                        <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '0.5px solid var(--sw-border)' }}>
                          <span style={{ fontSize: 11, color: 'var(--sw-text-3)' }}>{r.label}</span>
                          <span className="sw-mono" style={{ fontSize: 11, color: 'var(--sw-text-1)', fontWeight: 600 }}>{r.value}</span>
                        </div>
                      ))}
                      <button
                        onClick={() => setSelectedZone(null)}
                        style={{ marginTop: 12, width: '100%', background: 'var(--sw-bg-2)', border: '0.5px solid var(--sw-border)', borderRadius: 7, padding: '6px 0', fontSize: 11, color: 'var(--sw-text-3)', fontFamily: 'var(--sw-font-ui)', cursor: 'pointer' }}
                      >
                        Clear selection
                      </button>
                    </>
                  );
                })() : (
                  <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--sw-text-3)', fontSize: 11 }}>
                    Click a zone on the map<br />to view details
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
