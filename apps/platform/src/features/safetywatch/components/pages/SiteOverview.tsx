import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { Line, Doughnut } from 'react-chartjs-2';
import { AlertFeedItem } from '../shared/AlertFeedItem';
import { MacHealthPanel } from '../shared/MacHealthPanel';
import { CameraHealthPanel } from '../shared/CameraHealthPanel';
import { SensorCell } from '../shared/SensorCell';
import { ZoneRow } from '../shared/ZoneRow';
import { MOCK_SENSORS, LIVE_FEED, HOURLY_ALERTS_24H, ALERT_TYPE_SPLIT } from '../../data/mockData';
import { baseLineOptions, baseDoughnutOptions, hexToRgba } from '../../lib/chartHelpers';
import { useUIStore } from '@/stores/user-ui.store';
import { useRoleScope } from '@/hooks/useRoleScope';
import { useHierarchyStore } from '@/stores/hierarchy.store';
import { useCamerasStore } from '@/stores/cameras.store';
import { useAlertsStore } from '@/stores/alerts.store';
import { useEventsStore } from '@/stores/events.store';

// ── Per-site derived data seeded from branchId ───────────────────────────────
function useSiteData(branchId: string | null) {
  const allMacs    = useHierarchyStore((s) => s.macs);
  const allCameras = useCamerasStore((s) => s.cameras);
  const allAlerts  = useAlertsStore((s) => s.alerts);
  const allEvents  = useEventsStore((s) => s.events);

  return useMemo(() => {
    // seed a numeric hash from branchId for deterministic variation
    const seed = branchId
      ? branchId.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
      : 0;
    const v = (base: number, range: number) =>
      base + Math.round(((seed * 31 + range) % range) - range / 2);

    const macs    = branchId ? allMacs.filter((m) => m.branchId === branchId)    : allMacs;
    const cameras = branchId ? allCameras.filter((c) => c.branchId === branchId) : allCameras;
    const alerts  = branchId ? allAlerts.filter((a) => a.branchId === branchId)  : allAlerts;
    const events  = branchId ? allEvents.filter((e) => e.branchId === branchId)  : allEvents;

    const totalAlerts    = v(4613, 800);
    const sensorOnline   = v(1530, 200);
    const sensorTotal    = v(1911, 100);
    const compliancePct  = Math.min(99, Math.max(75, v(91, 12)));

    // hourly pulse — vary shape by seed
    const hourlyPulse = HOURLY_ALERTS_24H.map((val) =>
      Math.max(0, val + v(0, 30)),
    );

    // zone headcount — vary by seed
    const zones = [
      { id: 'z1', name: 'Welding Bay – Unit 3',  headcount: v(2694, 600) },
      { id: 'z2', name: 'Chemical Storage – B2', headcount: v(2524, 500) },
      { id: 'z3', name: 'Assembly Line – East',  headcount: v(2222, 400) },
      { id: 'z4', name: 'Generator Room – G1',   headcount: v(2193, 380) },
      { id: 'z5', name: 'Paint Booth – Block 4', headcount: v(2153, 350) },
      { id: 'z6', name: 'Boiler House – P1',     headcount: v(2019, 300) },
      { id: 'z7', name: 'Cold Storage – W2',     headcount: v(1611, 250) },
      { id: 'z8', name: 'Lab Wing – L3',         headcount: v(1490, 200) },
      { id: 'z9', name: 'Loading Dock – D1',     headcount: v(1210, 180) },
    ].sort((a, b) => b.headcount - a.headcount);

    const maxZoneCount = zones[0].headcount;

    // severity breakdown — vary percentages
    const severityBars = [
      { label: 'Critical', pct: Math.max(10, v(28, 10)), color: '#E63946' },
      { label: 'High',     pct: Math.max(15, v(42, 12)), color: '#F4845F' },
      { label: 'Medium',   pct: Math.max(8,  v(20, 8)),  color: '#457B9D' },
      { label: 'Low',      pct: Math.max(5,  v(10, 6)),  color: '#B4B2A9' },
    ];
    const totalPct = severityBars.reduce((s, b) => s + b.pct, 0);
    const severityBarsNorm = severityBars.map((b) => ({
      ...b,
      count: Math.round((b.pct / totalPct) * totalAlerts),
    }));

    return {
      macs, cameras, alerts, events,
      totalAlerts, sensorOnline, sensorTotal, compliancePct,
      hourlyPulse, zones, maxZoneCount, severityBarsNorm,
    };
  }, [branchId, allMacs, allCameras, allAlerts, allEvents]);
}

// ── Page ─────────────────────────────────────────────────────────────────────
export function SiteOverview() {
  const rawTheme = useUIStore(s => s.theme);
  const isDark   = rawTheme === 'dark';
  const { role, branches, regions } = useRoleScope();

  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(
    branches.length === 1 ? branches[0].id : null,
  );
  const [zoneSearch, setZoneSearch] = useState('');

  const site = useSiteData(selectedBranchId);
  const regionMap = new Map(regions.map((r) => [r.id, r.name]));

  const selectedBranch = branches.find((b) => b.id === selectedBranchId);

  const filteredZones = site.zones.filter((z) =>
    z.name.toLowerCase().includes(zoneSearch.toLowerCase()),
  );

  const lineData = {
    labels: Array.from({ length: 24 }, (_, i) => i % 6 === 0 ? `${i}:00` : ''),
    datasets: [{
      data: site.hourlyPulse,
      borderColor: '#E63946',
      backgroundColor: hexToRgba('#E63946', 0.1),
      fill: true,
      tension: 0.4,
      borderWidth: 2,
    }],
  };

  const donutData = {
    labels: ALERT_TYPE_SPLIT.map((d) => d.label),
    datasets: [{
      data: ALERT_TYPE_SPLIT.map((d) => d.value),
      backgroundColor: ALERT_TYPE_SPLIT.map((d) => d.color),
      borderWidth: 0,
    }],
  };

  const donutTotal = ALERT_TYPE_SPLIT.reduce((s, d) => s + d.value, 0);

  const sensorUpPct = Math.round((site.sensorOnline / site.sensorTotal) * 100);

  return (
    <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>

      {/* ── Site selector ── */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        background: 'var(--sw-bg-1)',
        border: '0.5px solid var(--sw-border)',
        borderRadius: 10,
        padding: '8px 14px',
      }}>
        <span className="sw-label" style={{ color: 'var(--sw-text-3)', whiteSpace: 'nowrap' }}>VIEWING SITE</span>
        <select
          value={selectedBranchId ?? ''}
          onChange={(e) => setSelectedBranchId(e.target.value || null)}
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
          {(role === 'Owner' || role === 'RegionManager') && (
            <option value="">All Sites</option>
          )}
          {branches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}{regionMap.get(b.regionId) ? ` — ${regionMap.get(b.regionId)}` : ''}
            </option>
          ))}
        </select>

        {selectedBranch && (
          <>
            <div style={{ width: '0.5px', height: 16, background: 'var(--sw-border)' }} />
            <span style={{ fontSize: 11, color: 'var(--sw-text-3)' }}>
              {selectedBranch.address}
            </span>
          </>
        )}

        <div style={{ marginLeft: 'auto', display: 'flex', gap: 14 }}>
          <div style={{ textAlign: 'right' }}>
            <div className="sw-mono" style={{ fontSize: 14, fontWeight: 700, color: '#E63946' }}>
              {site.totalAlerts.toLocaleString()}
            </div>
            <div className="sw-label" style={{ fontSize: 8, color: 'var(--sw-text-3)' }}>ALERTS TODAY</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="sw-mono" style={{ fontSize: 14, fontWeight: 700, color: '#2DC653' }}>
              {sensorUpPct}%
            </div>
            <div className="sw-label" style={{ fontSize: 8, color: 'var(--sw-text-3)' }}>SENSOR UP</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="sw-mono" style={{ fontSize: 14, fontWeight: 700, color: '#8338EC' }}>
              {site.compliancePct}%
            </div>
            <div className="sw-label" style={{ fontSize: 8, color: 'var(--sw-text-3)' }}>COMPLIANCE</div>
          </div>
        </div>
      </div>

      {/* ── ROW 1 — 3 KPI tiles ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
        {/* KPI 1 */}
        <div className="sw-card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="sw-label" style={{ color: 'var(--sw-text-2)' }}>TOTAL ALERTS TODAY</span>
          <span className="sw-mono" style={{ fontSize: 28, fontWeight: 700, color: '#E63946' }}>
            {site.totalAlerts.toLocaleString()}
          </span>
          <span style={{ fontSize: 11, color: 'var(--sw-text-3)' }}>24 Apr 2026</span>
          <div style={{ width: 28, height: 3, background: '#E63946', borderRadius: 2 }} />
        </div>

        {/* KPI 2 — donut ring */}
        <div className="sw-card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="sw-label" style={{ color: 'var(--sw-text-2)' }}>SENSOR UPTIME</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <svg width="54" height="54" viewBox="0 0 54 54" style={{ flexShrink: 0 }}>
              <circle cx="27" cy="27" r="22" fill="none" stroke="var(--sw-bg-3)" strokeWidth="5" />
              <circle
                cx="27" cy="27" r="22" fill="none" stroke="#2DC653" strokeWidth="5"
                strokeDasharray={`${2 * Math.PI * 22 * sensorUpPct / 100} ${2 * Math.PI * 22}`}
                strokeDashoffset={2 * Math.PI * 22 * 0.25}
                strokeLinecap="round"
              />
              <text x="27" y="31" textAnchor="middle" fill="#2DC653" fontSize="9"
                fontFamily="JetBrains Mono" fontWeight="700">{sensorUpPct}%</text>
            </svg>
            <div>
              <div className="sw-mono" style={{ fontSize: 18, fontWeight: 700, color: '#2DC653' }}>
                {site.sensorOnline.toLocaleString()}/{site.sensorTotal.toLocaleString()}
              </div>
              <div style={{ fontSize: 11, color: 'var(--sw-text-3)' }}>Sensors online</div>
            </div>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="sw-card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="sw-label" style={{ color: 'var(--sw-text-2)' }}>SITES MONITORED</span>
          <span className="sw-mono" style={{ fontSize: 28, fontWeight: 700, color: '#457B9D' }}>
            {branches.length || 86}
          </span>
          <span style={{ fontSize: 11, color: 'var(--sw-text-3)' }}>
            Across {regions.length || 12} regions
          </span>
          <div style={{ width: 28, height: 3, background: '#457B9D', borderRadius: 2 }} />
        </div>
      </div>

      {/* ── Severity breakdown (full width) ── */}
      <div className="sw-card">
        <div className="sw-label" style={{ color: 'var(--sw-text-2)', marginBottom: 8 }}>
          SEVERITY BREAKDOWN — {site.totalAlerts.toLocaleString()} TOTAL
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {site.severityBarsNorm.map((bar) => (
            <div key={bar.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 55, fontSize: 11, color: 'var(--sw-text-2)' }}>{bar.label}</span>
              <div style={{ flex: 1, height: 5, background: 'var(--sw-bg-3)', borderRadius: 3 }}>
                <div
                  className="sw-bar-fill"
                  style={{ width: `${bar.pct}%`, height: '100%', background: bar.color, borderRadius: 3 }}
                />
              </div>
              <span className="sw-mono" style={{ width: 40, fontSize: 11, color: 'var(--sw-text-2)', textAlign: 'right' }}>
                {bar.count.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ── ROW 2 — Zone headcount | Sensor grid | Live feed ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>

        {/* Zone headcount */}
        <div className="sw-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="sw-label" style={{ color: 'var(--sw-text-2)', flex: 1 }}>ZONE HEADCOUNT</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'var(--sw-bg-2)', borderRadius: 6, padding: '3px 8px' }}>
              <Search size={11} color="var(--sw-text-3)" />
              <input
                value={zoneSearch}
                onChange={(e) => setZoneSearch(e.target.value)}
                placeholder="Search"
                style={{
                  background: 'none', border: 'none', outline: 'none',
                  fontSize: 11, color: 'var(--sw-text-1)', width: 70,
                  fontFamily: 'var(--sw-font-ui)',
                }}
              />
            </div>
          </div>
          <div className="sw-scroll-red" style={{ maxHeight: 220, overflowY: 'auto' }}>
            {filteredZones.map((z, i) => (
              <ZoneRow key={z.id} rank={i + 1} name={z.name} headcount={z.headcount} maxCount={site.maxZoneCount} />
            ))}
          </div>
        </div>

        {/* Sensor health grid */}
        <div className="sw-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span className="sw-label" style={{ color: 'var(--sw-text-2)' }}>SENSOR HEALTH GRID</span>
            <span style={{ fontSize: 10, color: 'var(--sw-text-3)' }}>8 types</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5 }}>
            {MOCK_SENSORS.map((s, i) => (
              <SensorCell key={s.id} name={s.name} active={s.active} total={s.total} index={i} />
            ))}
          </div>
        </div>

        {/* Live incident feed */}
        <div className="sw-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span className="sw-label" style={{ color: 'var(--sw-text-2)', flex: 1 }}>LIVE INCIDENT FEED</span>
            <span className="sw-mono" style={{ fontSize: 11, color: 'var(--sw-text-3)' }}>634/634</span>
          </div>
          <div className="sw-scroll-red" style={{ maxHeight: 220, overflowY: 'auto' }}>
            {LIVE_FEED.map((item, i) => (
              <AlertFeedItem key={i} type={item.type} event={item.event} location={item.location} time={item.time} />
            ))}
          </div>
        </div>
      </div>

      {/* ── ROW 3 — 24H pulse | Alert type split ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <div className="sw-card">
          <span className="sw-label" style={{ color: 'var(--sw-text-2)', display: 'block', marginBottom: 8 }}>
            24H ALERT PULSE
          </span>
          <div style={{ height: 150, position: 'relative' }}>
            <Line data={lineData} options={{ ...baseLineOptions(isDark), elements: { point: { radius: 0, hoverRadius: 4 } } }} />
          </div>
        </div>

        <div className="sw-card">
          <span className="sw-label" style={{ color: 'var(--sw-text-2)', display: 'block', marginBottom: 8 }}>
            ALERT TYPE SPLIT
          </span>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ height: 150, width: 150, position: 'relative', flexShrink: 0 }}>
              <Doughnut data={donutData} options={baseDoughnutOptions()} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {ALERT_TYPE_SPLIT.map((item) => (
                <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: item.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 11, color: 'var(--sw-text-2)', width: 50 }}>{item.label}</span>
                  <span className="sw-mono" style={{ fontSize: 11, color: 'var(--sw-text-1)', fontWeight: 600 }}>
                    {Math.round(item.value / donutTotal * 100)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── ROW 4 — MAC health | Camera health ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <MacHealthPanel />
        <CameraHealthPanel />
      </div>
    </div>
  );
}
