import { useState, useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import { FilterRow } from '../shared/FilterRow';
import { SiteSelector, seedVal } from '../shared/SiteSelector';
import { useUIStore } from '@/stores/user-ui.store';
import { useRoleScope } from '@/hooks/useRoleScope';
import { HOURLY_COMPARISON, ENTRY_INTENSITY, TOP_FACILITIES_FLOW } from '../../data/mockData';
import { baseLineOptions, hexToRgba } from '../../lib/chartHelpers';

type TabKey = 'entry' | 'ppe' | 'helmet' | 'vest';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'entry',  label: 'Entry count' },
  { key: 'ppe',    label: 'PPE violations' },
  { key: 'helmet', label: 'No helmet' },
  { key: 'vest',   label: 'No vest' },
];

const HOUR_LABELS = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2,'0')}:00`);

const BASE_ENTRY = [0,50,120,280,580,940,1380,1820,2540,3200,3960,4620,4320,3840,3240,2680,2100,1560,980,580,340,180,90,30];

const FILTER_FIELDS = [
  { label: 'Facility', type: 'select' as const, options: ['All Facilities','Plant A','Warehouse B','Chemical Wing'] },
  { label: 'Zone',     type: 'select' as const, options: ['All Zones','Welding Bay','Assembly East','Paint Booth'] },
  { label: 'From',     type: 'date' as const },
  { label: 'To',       type: 'date' as const },
  { label: 'Start',    type: 'time' as const },
  { label: 'End',      type: 'time' as const },
];

function intensityColor(count: number, max: number): string {
  const t = count / max;
  return `rgb(${Math.round(254 - t * 60)},${Math.round(226 - t * 180)},${Math.round(226 - t * 180)})`;
}

function useSiteFlowData(branchId: string | null) {
  return useMemo(() => {
    const sv = (base: number, range: number) => seedVal(branchId, base, range);

    const totalEntries   = sv(35379, 8000);
    const avgPerHour     = Math.round(totalEntries / 24);
    const lastEntry      = `${String(sv(17, 4)).padStart(2,'0')}:${String(sv(30, 30)).padStart(2,'0')}`;
    const ppeViolations  = sv(782, 200);
    const violationRaw   = sv(221, 40);
    const violationRate  = `${Math.floor(violationRaw / 10)}.${violationRaw % 10}%`;

    const scale = totalEntries / 35379;
    const entryData  = BASE_ENTRY.map((v) => Math.max(0, Math.round(v * scale + sv(0, 60))));
    const ppeData    = entryData.map((v) => Math.round(v * sv(22, 8)  / 100));
    const helmetData = entryData.map((v) => Math.round(v * sv(14, 6)  / 100));
    const vestData   = entryData.map((v) => Math.round(v * sv(11, 5)  / 100));

    const weldingBay   = HOURLY_COMPARISON.weldingBay.map((v)   => Math.max(0, sv(v, 80)));
    const assemblyLine = HOURLY_COMPARISON.assemblyLine.map((v) => Math.max(0, sv(v, 70)));
    const paintBooth   = HOURLY_COMPARISON.paintBooth.map((v)   => Math.max(0, sv(v, 60)));

    const intensity = ENTRY_INTENSITY.map((e) => ({
      hour: e.hour,
      count: Math.max(50, sv(e.count, 300)),
    }));
    const maxIntensity = Math.max(...intensity.map((e) => e.count));

    const topFacilities = TOP_FACILITIES_FLOW.map((f) => ({
      name: f.name,
      count: Math.max(200, sv(f.count, 600)),
    })).sort((a, b) => b.count - a.count);

    return {
      totalEntries, avgPerHour, lastEntry, ppeViolations, violationRate,
      tabData: { entry: entryData, ppe: ppeData, helmet: helmetData, vest: vestData },
      weldingBay, assemblyLine, paintBooth,
      intensity, maxIntensity,
      topFacilities,
    };
  }, [branchId]);
}

export function PersonnelFlow() {
  const [activeTab, setActiveTab]         = useState<TabKey>('entry');
  const rawTheme                          = useUIStore(s => s.theme);
  const { branches, regions, role }       = useRoleScope();
  const isDark                            = rawTheme === 'dark';

  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(
    branches.length === 1 ? branches[0].id : null,
  );

  const site = useSiteFlowData(selectedBranchId);

  const TAB_COLORS: Record<TabKey, string> = {
    entry:  '#457B9D',
    ppe:    '#E63946',
    helmet: '#F4845F',
    vest:   '#FFBA08',
  };
  const tabColor = TAB_COLORS[activeTab];

  const tabLineData = {
    labels: HOUR_LABELS,
    datasets: [{
      data: site.tabData[activeTab],
      borderColor: tabColor,
      backgroundColor: hexToRgba(tabColor, 0.1),
      fill: true, tension: 0.4, borderWidth: 2,
    }],
  };

  const comparisonData = {
    labels: HOURLY_COMPARISON.labels,
    datasets: [
      { label: 'Welding Bay',   data: site.weldingBay,   borderColor: '#E63946', backgroundColor: 'transparent', borderWidth: 2, tension: 0.4 },
      { label: 'Assembly Line', data: site.assemblyLine, borderColor: '#457B9D', backgroundColor: 'transparent', borderWidth: 2, borderDash: [4,3], tension: 0.4 },
      { label: 'Paint Booth',   data: site.paintBooth,   borderColor: '#2DC653', backgroundColor: 'transparent', borderWidth: 2, borderDash: [2,4], tension: 0.4 },
    ],
  };

  const lineOpts = { ...baseLineOptions(isDark), elements: { point: { radius: 0, hoverRadius: 4 } } };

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
            { label: 'TOTAL ENTRIES',   value: site.totalEntries.toLocaleString(),  color: '#457B9D' },
            { label: 'PPE VIOLATIONS',  value: site.ppeViolations.toLocaleString(), color: '#E63946' },
            { label: 'VIOLATION RATE',  value: site.violationRate,                  color: '#F4845F' },
          ]}
        />
      </div>

      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 10 }}>
        {[
          { label: 'TOTAL ENTRIES TODAY', value: site.totalEntries.toLocaleString(),  sub: '00:00 – 23:59',        color: '#457B9D' },
          { label: 'PPE VIOLATIONS',      value: site.ppeViolations.toLocaleString(), sub: 'Missing PPE detected',  color: '#E63946' },
          { label: 'VIOLATION RATE',      value: site.violationRate,                  sub: '% of total entries',   color: '#F4845F' },
          { label: 'AVG ENTRIES / HR',    value: site.avgPerHour.toLocaleString(),    sub: "Today's average",      color: '#2DC653' },
        ].map((k) => (
          <div key={k.label} style={{ background: 'var(--sw-bg-2)', borderRadius: 10, padding: '10px 14px' }}>
            <div className="sw-label" style={{ color: 'var(--sw-text-3)', marginBottom: 4 }}>{k.label}</div>
            <div className="sw-mono" style={{ fontSize: 22, fontWeight: 700, color: k.color }}>{k.value}</div>
            <div style={{ fontSize: 10, color: 'var(--sw-text-3)' }}>{k.sub}</div>
          </div>
        ))}
      </div>

      <FilterRow fields={FILTER_FIELDS} />

      {/* Two-column layout */}
      <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>

        {/* Left — charts */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>

          {/* Tab chart */}
          <div className="sw-card">
            <div style={{ display: 'flex', gap: 0, borderBottom: '0.5px solid var(--sw-border)', marginBottom: 10 }}>
              {TABS.map((t) => (
                <button key={t.key} onClick={() => setActiveTab(t.key)}
                  className={activeTab === t.key ? 'sw-tab-active' : 'sw-tab-inactive'}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px 12px', fontSize: 11, fontFamily: 'var(--sw-font-ui)', fontWeight: 500 }}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div style={{ height: 220, position: 'relative' }}>
              <Line data={tabLineData} options={lineOpts} />
            </div>
          </div>

          {/* Comparison */}
          <div className="sw-card">
            <div className="sw-label" style={{ color: 'var(--sw-text-2)', marginBottom: 8 }}>
              HOURLY COMPARISON — TOP 3 ZONES
            </div>
            <div style={{ height: 180, position: 'relative' }}>
              <Line data={comparisonData} options={{ ...lineOpts, plugins: { legend: { display: false } } }} />
            </div>
            <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
              {[
                { label: 'Welding Bay',   color: '#E63946', dash: false },
                { label: 'Assembly Line', color: '#457B9D', dash: true  },
                { label: 'Paint Booth',   color: '#2DC653', dash: true  },
              ].map((l) => (
                <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <div style={{ width: 18, height: 2, background: l.dash ? 'none' : l.color, borderTop: l.dash ? `2px dashed ${l.color}` : 'none' }} />
                  <span style={{ fontSize: 11, color: 'var(--sw-text-2)' }}>{l.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right sidebar */}
        <div style={{ width: 280, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>

          {/* Top Facilities by PPE violations */}
          <div className="sw-card">
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
              <span className="sw-label" style={{ color: 'var(--sw-text-2)', flex: 1 }}>TOP FACILITIES · PPE VIOLATIONS</span>
              <span className="sw-mono" style={{ fontSize: 11, color: 'var(--sw-text-3)' }}>
                {site.topFacilities.length}/{branches.length || 78}
              </span>
            </div>
            {site.topFacilities.map((f, i) => (
              <div key={f.name} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 0', borderBottom: '0.5px solid var(--sw-border)' }}>
                <span className="sw-mono" style={{ width: 14, fontSize: 10, color: 'var(--sw-text-3)' }}>{i + 1}</span>
                <span style={{ flex: 1, fontSize: 11, color: 'var(--sw-text-1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.name}</span>
                <span className="sw-mono" style={{ fontSize: 11, color: '#E63946', fontWeight: 700 }}>{f.count.toLocaleString()}</span>
              </div>
            ))}
          </div>

          {/* PPE violation intensity by hour */}
          <div className="sw-card">
            <span className="sw-label" style={{ color: 'var(--sw-text-2)', display: 'block', marginBottom: 8 }}>
              PPE VIOLATION INTENSITY · BY HOUR
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
              {site.intensity.map((e) => (
                <div key={e.hour} style={{ borderRadius: 6, padding: '6px 8px', background: intensityColor(e.count, site.maxIntensity) }}>
                  <div className="sw-mono" style={{ fontSize: 10, color: '#5A1A1A' }}>{e.hour}</div>
                  <div className="sw-mono" style={{ fontSize: 11, fontWeight: 700, color: '#3D0F0F' }}>{e.count.toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
