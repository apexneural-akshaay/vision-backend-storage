import { AnimatePresence, motion } from 'framer-motion';
import { Chart, registerables } from 'chart.js';
import { useSafetyStore } from './store/useSafetyStore';
import { useUIStore } from '@/stores/user-ui.store';
import { SiteOverview } from './components/pages/SiteOverview';
import { PersonnelFlow } from './components/pages/PersonnelFlow';
import { RiskEvents } from './components/pages/RiskEvents';
import { ZoneMapping } from './components/pages/ZoneMapping';
import './styles/safetywatch.css';
import { ActivePage } from './types';

Chart.register(...registerables);

const TABS: { key: ActivePage; label: string }[] = [
  { key: 'overview', label: 'Site Overview' },
  { key: 'flow',     label: 'Personnel Flow' },
  { key: 'risk',     label: 'Risk Events' },
  { key: 'zones',    label: 'Zone Mapping' },
];

export function SafetyWatchApp() {
  const { activePage, setActivePage } = useSafetyStore();
  const globalTheme = useUIStore(s => s.theme);
  const theme = globalTheme === 'dark' ? 'dark' : 'light';

  return (
    <div className={`sw-root ${theme === 'dark' ? 'sw-dark' : 'sw-light'}`} style={{ minHeight: '100%', background: 'var(--sw-bg-0)' }}>

      {/* ── Tab bar ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 0,
          borderBottom: '0.5px solid var(--sw-border)',
          background: 'var(--sw-bg-1)',
          padding: '0 16px',
        }}
      >
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActivePage(tab.key)}
            className={activePage === tab.key ? 'sw-tab-active' : 'sw-tab-inactive'}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '10px 14px',
              fontSize: 12,
              fontFamily: 'var(--sw-font-ui)',
              fontWeight: 500,
            }}
          >
            {tab.label}
          </button>
        ))}

        <div style={{ flex: 1 }} />

        {/* Live badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'var(--sw-bg-2)', borderRadius: 20, padding: '2px 9px' }}>
          <div className="sw-pulse-dot" style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--sw-green)' }} />
          <span className="sw-mono sw-label" style={{ color: 'var(--sw-green)', fontSize: 10 }}>Live</span>
        </div>

      </div>

      {/* ── Page content ── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activePage}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18 }}
        >
          {activePage === 'overview' && <SiteOverview />}
          {activePage === 'flow'     && <PersonnelFlow />}
          {activePage === 'risk'     && <RiskEvents />}
          {activePage === 'zones'    && <ZoneMapping />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
