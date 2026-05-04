import { useMemo } from 'react';
import { useState } from 'react';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import { FilterRow } from '../shared/FilterRow';
import { SeverityPill } from '../shared/SeverityPill';
import { StatusPill } from '../shared/StatusPill';
import { CameraHealthPanel } from '../shared/CameraHealthPanel';
import { SiteSelector, seedVal } from '../shared/SiteSelector';
import { useUIStore } from '@/stores/user-ui.store';
import { useRoleScope } from '@/hooks/useRoleScope';
import { MOCK_ALERTS, EVENT_TIMELINE, ALERT_TYPE_SPLIT, TOP_CAMERAS, BY_FACILITY } from '../../data/mockData';
import { baseLineOptions, baseDoughnutOptions, baseBarOptions, hexToRgba } from '../../lib/chartHelpers';

const FILTER_FIELDS = [
  { label: 'Facility',   type: 'select' as const, options: ['All Facilities','Plant A','Warehouse B','Chem Wing'] },
  { label: 'Zone',       type: 'select' as const, options: ['All Zones','Welding Bay','Assembly East'] },
  { label: 'Camera',     type: 'select' as const, options: ['All Cameras','CAM-WB04','CAM-AL09'] },
  { label: 'Type',       type: 'select' as const, options: ['All Types','Fire','Smoke','PPE'] },
  { label: 'Severity',   type: 'select' as const, options: ['All Severities','Critical','High','Medium','Low'] },
  { label: 'Status',     type: 'select' as const, options: ['All Statuses','Open','Acknowledged','Resolved'] },
  { label: 'Start date', type: 'date' as const },
  { label: 'End date',   type: 'date' as const },
];

function useSiteRiskData(branchId: string | null) {
  return useMemo(() => {
    const sv = (base: number, range: number) => seedVal(branchId, base, range);

    const totalAlerts   = sv(4613, 800);
    const uniqueCameras = sv(1911, 300);
    const uniqueSites   = sv(86,   20);
    const eventTypes    = sv(362,  60);

    const timelineValues = EVENT_TIMELINE.values.map((v) => Math.max(100, sv(v, 120)));

    const camValues  = TOP_CAMERAS.values.map((v) => Math.max(3, sv(v, 10)));
    const facValues  = BY_FACILITY.values.map((v) => Math.max(10, sv(v, 30)));

    const topEventType = totalAlerts > 3000 ? 'PPE VIOLATION' : totalAlerts > 2000 ? 'SMOKE DETECT' : 'FIRE ALARM';
    const topEventCount = sv(1382, 300);
    const peakHour = `${String(sv(14, 4)).padStart(2,'0')}:00–${String(sv(15, 4)).padStart(2,'0')}:00`;
    const peakCount = sv(91, 30);

    return { totalAlerts, uniqueCameras, uniqueSites, eventTypes, timelineValues, camValues, facValues, topEventType, topEventCount, peakHour, peakCount };
  }, [branchId]);
}

export function RiskEvents() {
  const rawTheme                    = useUIStore(s => s.theme);
  const isDark                      = rawTheme === 'dark';
  const { branches, regions, role } = useRoleScope();

  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(
    branches.length === 1 ? branches[0].id : null,
  );

  const site = useSiteRiskData(selectedBranchId);

  const timelineData = {
    labels: EVENT_TIMELINE.labels,
    datasets: [{
      data: site.timelineValues,
      borderColor: '#E63946',
      backgroundColor: hexToRgba('#E63946', 0.1),
      fill: true, tension: 0.4, borderWidth: 2,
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

  const camBarData = {
    labels: TOP_CAMERAS.labels,
    datasets: [{ data: site.camValues, backgroundColor: '#E63946', borderRadius: 3, barPercentage: 0.6 }],
  };

  const facBarData = {
    labels: BY_FACILITY.labels,
    datasets: [{ data: site.facValues, backgroundColor: BY_FACILITY.colors, borderRadius: 4, barPercentage: 0.6 }],
  };

  const donutTotal = ALERT_TYPE_SPLIT.reduce((s, d) => s + d.value, 0);
  const lineOpts   = { ...baseLineOptions(isDark), elements: { point: { radius: 0, hoverRadius: 4 } } };

  return (
    <div style={{ padding: 12 }}>

      {/* ── Site selector ── */}
      <div style={{ marginBottom: 10 }}>
        <SiteSelector
          branches={branches}
          regions={regions}
          selectedId={selectedBranchId}
          onChange={setSelectedBranchId}
          showAllOption={role === 'Owner' || role === 'RegionManager'}
          quickStats={[
            { label: 'TOTAL ALERTS',   value: site.totalAlerts.toLocaleString(),   color: '#E63946' },
            { label: 'UNIQUE CAMERAS', value: site.uniqueCameras.toLocaleString(), color: '#F4845F' },
            { label: 'EVENT TYPES',    value: site.eventTypes.toLocaleString(),    color: '#457B9D' },
          ]}
        />
      </div>

      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 10 }}>
        {[
          { label: 'TOTAL ALERTS',    value: site.totalAlerts.toLocaleString(),   sub: 'Last 7 days',          color: '#E63946' },
          { label: 'UNIQUE CAMERAS',  value: site.uniqueCameras.toLocaleString(), sub: 'Triggered cameras',    color: '#F4845F' },
          { label: 'UNIQUE SITES',    value: site.uniqueSites.toLocaleString(),   sub: 'Sites with alerts',    color: '#2DC653' },
          { label: 'EVENT TYPES',     value: site.eventTypes.toLocaleString(),    sub: 'Distinct event types', color: '#457B9D' },
        ].map((k) => (
          <div key={k.label} style={{ background: 'var(--sw-bg-2)', borderRadius: 10, padding: '10px 14px' }}>
            <div className="sw-label" style={{ color: 'var(--sw-text-3)', marginBottom: 4 }}>{k.label}</div>
            <div className="sw-mono" style={{ fontSize: 22, fontWeight: 700, color: k.color }}>{k.value}</div>
            <div style={{ fontSize: 10, color: 'var(--sw-text-3)' }}>{k.sub}</div>
          </div>
        ))}
      </div>

      <FilterRow fields={FILTER_FIELDS} />

      {/* Camera Health */}
      <div style={{ marginBottom: 10 }}>
        <CameraHealthPanel />
      </div>

      {/* AI Summary */}
      <div style={{ background: 'var(--sw-bg-2)', border: '0.5px solid #C4B5FD', borderRadius: 12, padding: 12, marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#8338EC' }} />
          <span className="sw-label" style={{ color: '#8338EC' }}>AI SUMMARY · 24 APR 2026</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, marginBottom: 8 }}>
          {[
            { label: 'TOP EVENT TYPE', value: `${site.topEventType} · ${site.topEventCount.toLocaleString()}` },
            { label: 'TOP FACILITY',   value: `${branches[0]?.name ?? 'PLANT A – UNIT 3'} · ${seedVal(selectedBranchId, 85, 30)}` },
            { label: 'TOP CAMERA',     value: `${TOP_CAMERAS.labels[0]} · ${site.camValues[0]}` },
            { label: 'PEAK WINDOW',    value: `${site.peakHour} · ${site.peakCount}` },
          ].map((c) => (
            <div key={c.label} style={{ background: 'var(--sw-bg-1)', borderRadius: 8, padding: '7px 10px' }}>
              <div className="sw-label" style={{ color: 'var(--sw-text-3)', marginBottom: 3 }}>{c.label}</div>
              <div className="sw-mono" style={{ fontSize: 11, color: '#8338EC', fontWeight: 700 }}>{c.value}</div>
            </div>
          ))}
        </div>
        <p style={{ margin: 0, fontSize: 11, color: '#8338EC', opacity: 0.75, lineHeight: 1.5 }}>
          PPE violations account for 30% of all events — primarily in welding and assembly zones.
          Smoke detections spiked on Apr 19 during boiler maintenance. Use Start/End time to isolate specific windows.
        </p>
      </div>

      {/* Chart row 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
        <div className="sw-card">
          <span className="sw-label" style={{ color: 'var(--sw-text-2)', display: 'block', marginBottom: 8 }}>EVENT TIMELINE</span>
          <div style={{ height: 180, position: 'relative' }}>
            <Line data={timelineData} options={lineOpts} />
          </div>
        </div>
        <div className="sw-card">
          <span className="sw-label" style={{ color: 'var(--sw-text-2)', display: 'block', marginBottom: 8 }}>BY EVENT TYPE</span>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ height: 160, width: 160, position: 'relative', flexShrink: 0 }}>
              <Doughnut data={donutData} options={{ ...baseDoughnutOptions(), cutout: '62%' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {ALERT_TYPE_SPLIT.map((item) => (
                <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: item.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 11, color: 'var(--sw-text-2)', width: 55 }}>{item.label}</span>
                  <span className="sw-mono" style={{ fontSize: 11, color: 'var(--sw-text-1)', fontWeight: 600 }}>
                    {Math.round(item.value / donutTotal * 100)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Chart row 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
        <div className="sw-card">
          <span className="sw-label" style={{ color: 'var(--sw-text-2)', display: 'block', marginBottom: 8 }}>BY CAMERA (TOP 10)</span>
          <div style={{ height: 240, position: 'relative' }}>
            <Bar data={camBarData} options={baseBarOptions(isDark, true)} />
          </div>
        </div>
        <div className="sw-card">
          <span className="sw-label" style={{ color: 'var(--sw-text-2)', display: 'block', marginBottom: 8 }}>BY FACILITY</span>
          <div style={{ height: 240, position: 'relative' }}>
            <Bar data={facBarData} options={baseBarOptions(isDark, false)} />
          </div>
        </div>
      </div>

      {/* Event log table */}
      <div className="sw-card">
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 10 }}>
          <span className="sw-label" style={{ color: 'var(--sw-text-2)', flex: 1 }}>DETAILED EVENT LOG</span>
          <span style={{ background: '#E63946', color: '#fff', borderRadius: 20, padding: '2px 8px', fontSize: 10, fontFamily: 'var(--sw-font-mono)', fontWeight: 700 }}>
            {site.totalAlerts > 1000 ? '634' : Math.max(40, Math.round(site.totalAlerts / 7))} records
          </span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
            <colgroup>
              <col style={{ width: 100 }} /><col style={{ width: 160 }} /><col style={{ width: 110 }} />
              <col style={{ width: 160 }} /><col style={{ width: 75 }}  /><col style={{ width: 110 }} />
            </colgroup>
            <thead>
              <tr>
                {['Time','Facility','Camera','Event','Severity','Status'].map((h) => (
                  <th key={h} style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '0.5px solid var(--sw-border)', fontSize: 10, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--sw-text-3)', fontFamily: 'var(--sw-font-ui)' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MOCK_ALERTS.map((alert) => (
                <tr key={alert.id}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = 'var(--sw-bg-2)'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = 'transparent'; }}
                >
                  <td style={{ padding: '6px 8px', borderBottom: '0.5px solid var(--sw-border)' }}>
                    <span className="sw-mono" style={{ fontSize: 11, color: 'var(--sw-text-2)' }}>{alert.time}</span>
                  </td>
                  <td style={{ padding: '6px 8px', borderBottom: '0.5px solid var(--sw-border)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    <span style={{ fontSize: 11, color: 'var(--sw-text-1)' }}>{alert.facility}</span>
                  </td>
                  <td style={{ padding: '6px 8px', borderBottom: '0.5px solid var(--sw-border)' }}>
                    <span className="sw-mono" style={{ fontSize: 11, color: 'var(--sw-text-2)' }}>{alert.camera}</span>
                  </td>
                  <td style={{ padding: '6px 8px', borderBottom: '0.5px solid var(--sw-border)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    <span style={{ fontSize: 11, color: 'var(--sw-text-1)' }}>{alert.event}</span>
                  </td>
                  <td style={{ padding: '6px 8px', borderBottom: '0.5px solid var(--sw-border)' }}>
                    <SeverityPill severity={alert.severity} />
                  </td>
                  <td style={{ padding: '6px 8px', borderBottom: '0.5px solid var(--sw-border)' }}>
                    <StatusPill status={alert.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
