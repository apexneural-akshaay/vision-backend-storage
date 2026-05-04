import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  HardHat, ShieldAlert, Flame, Users, Car, Layers, Lock, Sparkles,
  CheckCircle2, Clock, Zap, ChevronRight, MonitorSmartphone, Info,
  Timer, ScanLine, PersonStanding, UserCheck, ArrowLeftRight, Hash, EyeOff,
  X, Check, Mail, CalendarDays, Wifi, WifiOff, AlertCircle,
  type LucideIcon,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { Button, Badge, Card, CardBody } from '@/components/user-shared'
import { useModelsStore } from '@/stores/models.store'
import { useHierarchyStore } from '@/stores/hierarchy.store'
import { usePipelinesStore } from '@/stores/pipelines.store'
import { useCamerasStore } from '@/stores/cameras.store'
import { MOCK_PIPELINES, MOCK_PLANS } from '@/data/mock/user-pipelines.mock'
import type { AIModel, ModelCategory, PipelineCategory, Camera } from '@/types'

type PageTab = 'models' | 'pipelines'
type FilterCategory = 'all' | ModelCategory

const PIPELINE_ICON_MAP: Record<string, LucideIcon> = {
  HardHat, ShieldAlert, Flame, Users, Timer, ScanLine, Car,
  PersonStanding, UserCheck, ArrowLeftRight, Hash, EyeOff,
}

const PIPELINE_CATEGORY_META: Record<PipelineCategory, { label: string; tone: 'brand' | 'success' | 'warning' }> = {
  safety:    { label: 'Safety',    tone: 'warning' },
  security:  { label: 'Security',  tone: 'brand' },
  analytics: { label: 'Analytics', tone: 'success' },
}

const TIER_COLORS: Record<string, string> = {
  starter:      'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  professional: 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300',
  enterprise:   'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
}

const CATEGORY_LABELS: Record<ModelCategory, string> = {
  ppe: 'PPE',
  zone: 'Zone',
  behaviour: 'Behaviour',
  vehicle: 'Vehicle',
  environment: 'Environment',
  fire_safety: 'Fire Safety',
}

const CATEGORY_ICONS: Record<ModelCategory, React.ReactNode> = {
  ppe: <HardHat size={13} />,
  zone: <Layers size={13} />,
  behaviour: <Users size={13} />,
  vehicle: <Car size={13} />,
  environment: <ShieldAlert size={13} />,
  fire_safety: <Flame size={13} />,
}

const STATUS_CONFIG = {
  active: { label: 'Active', tone: 'success' as const, icon: <CheckCircle2 size={12} /> },
  available: { label: 'Available', tone: 'neutral' as const, icon: <ChevronRight size={12} /> },
  upgrade: { label: 'Upgrade', tone: 'warning' as const, icon: <Lock size={12} /> },
  coming_soon: { label: 'Coming Soon', tone: 'info' as const, icon: <Clock size={12} /> },
}

const PLAN_COLORS: Record<string, string> = {
  starter: 'bg-brand-50 text-brand-700 border-brand-200 dark:bg-brand-500/10 dark:text-brand-300 dark:border-brand-800',
  pro: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/10 dark:text-violet-300 dark:border-violet-800',
  enterprise: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-800',
}

export const ModelsPage = () => {
  const models = useModelsStore(s => s.models)
  const deployModel = useModelsStore(s => s.deployModel)
  const [tab, setTab] = useState<PageTab>('models')
  const [filter, setFilter] = useState<FilterCategory>('all')
  const [detailModel, setDetailModel] = useState<AIModel | null>(null)
  const macs = useHierarchyStore(s => s.macs)

  const activeCount = models.filter(m => m.status === 'active').length
  const total = models.filter(m => m.status !== 'coming_soon').length
  const filtered = filter === 'all' ? models : models.filter(m => m.category === filter)
  const categories: FilterCategory[] = ['all', 'ppe', 'zone', 'behaviour', 'vehicle', 'environment', 'fire_safety']

  return (
    <div>
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 pt-4 md:px-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-50">AI Models</h1>
            <p className="mt-0.5 text-sm text-gray-500">
              {activeCount} active · {total} available · {models.filter(m => m.status === 'coming_soon').length} coming soon
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700 dark:border-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
            <Sparkles size={12} />
            Enterprise Plan · {activeCount}/{total} models active
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-4 flex gap-1">
          {(['models', 'pipelines'] as PageTab[]).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`cursor-pointer border-b-2 px-4 py-2 text-sm font-medium capitalize transition-colors ${
                tab === t
                  ? 'border-brand-600 text-brand-600 dark:border-brand-400 dark:text-brand-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              {t === 'models' ? 'Models' : 'Pipelines'}
            </button>
          ))}
        </div>
      </div>

      {tab === 'models' && (
        <>
          {/* Category filter pills */}
          <div className="border-b border-gray-100 bg-white px-4 py-3 dark:border-gray-800 dark:bg-gray-900">
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    filter === cat
                      ? 'border-brand-600 bg-brand-600 text-white'
                      : 'border-gray-200 bg-white text-gray-600 hover:border-brand-300 hover:text-brand-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300'
                  }`}
                >
                  {cat !== 'all' && CATEGORY_ICONS[cat as ModelCategory]}
                  {cat === 'all' ? 'All' : CATEGORY_LABELS[cat as ModelCategory]}
                </button>
              ))}
            </div>
          </div>

          {/* Grid */}
          <div className="p-4 md:p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map(model => (
                <ModelCard
                  key={model.id}
                  model={model}
                  macs={macs}
                  onDetail={() => setDetailModel(model)}
                />
              ))}
            </div>
          </div>

          {detailModel && (
            <ModelDetailPopup
              model={detailModel}
              macs={macs}
              onDeploy={deployModel}
              onClose={() => setDetailModel(null)}
            />
          )}
        </>
      )}

      {tab === 'pipelines' && <PipelinesTab />}
    </div>
  )
}

interface ModelCardProps {
  model: AIModel
  macs: { id: string; displayName: string }[]
  onDetail: () => void
}

const ModelCard = ({ model, macs, onDetail }: ModelCardProps) => {
  const cfg = STATUS_CONFIG[model.status]
  const isLocked = model.status === 'upgrade'
  const isComingSoon = model.status === 'coming_soon'
  const isActive = model.status === 'active'
  const deployedMacNames = model.deployedOnMacs
    .map(id => macs.find(m => m.id === id)?.displayName ?? id)
    .slice(0, 2)

  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-xl border bg-white shadow-sm transition-shadow dark:bg-gray-900 ${
        isActive
          ? 'border-green-200 dark:border-green-900'
          : isLocked
          ? 'border-gray-200 opacity-80 dark:border-gray-800'
          : 'border-gray-200 dark:border-gray-800'
      } hover:shadow-md`}
    >
      {/* Locked overlay for upgrade */}
      {isLocked && (
        <div className="pointer-events-none absolute inset-0 z-10 rounded-xl bg-gradient-to-b from-transparent via-transparent to-amber-50/60 dark:to-amber-950/30" />
      )}

      {/* Top strip for active */}
      {isActive && (
        <div className="h-1 w-full bg-gradient-to-r from-green-400 to-emerald-500" />
      )}

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
              {CATEGORY_ICONS[model.category]}
            </span>
            <div>
              <p className="text-sm font-semibold leading-tight text-gray-900 dark:text-gray-50">
                {model.name}
              </p>
              <span className={`mt-0.5 inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium ${PLAN_COLORS[model.requiredPlan]}`}>
                {model.requiredPlan}
              </span>
            </div>
          </div>
          <div className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
            isActive ? 'bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400' :
            isLocked ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400' :
            isComingSoon ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400' :
            'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
          }`}>
            {cfg.icon}
            {cfg.label}
          </div>
        </div>

        <p className="mt-2.5 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
          {model.description}
        </p>

        {/* Accuracy bar (active only) */}
        {isActive && (
          <div className="mt-3">
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span className="text-gray-500">Accuracy</span>
              <span className="font-semibold text-green-700 dark:text-green-400">{model.accuracy}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-green-400 to-emerald-500 transition-all"
                style={{ width: `${model.accuracy}%` }}
              />
            </div>
          </div>
        )}

        {/* Stats row */}
        <div className="mt-3 flex items-center gap-3 text-[11px] text-gray-500">
          <span className="flex items-center gap-1">
            <Zap size={11} />
            {model.inferenceSpeed}
          </span>
          <span className="flex items-center gap-1">
            <Layers size={11} />
            {model.version}
          </span>
          {!isActive && !isComingSoon && (
            <span className="ml-auto font-medium text-gray-600 dark:text-gray-400">
              {model.accuracy}% acc.
            </span>
          )}
        </div>

        {/* Deployed macs */}
        {isActive && model.deployedOnMacs.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {deployedMacNames.map(name => (
              <span
                key={name}
                className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-600 dark:bg-gray-800 dark:text-gray-400"
              >
                <MonitorSmartphone size={9} />
                {name}
              </span>
            ))}
            {model.deployedOnMacs.length > 2 && (
              <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                +{model.deployedOnMacs.length - 2} more
              </span>
            )}
          </div>
        )}

        {/* Coming soon ribbon */}
        {isComingSoon && (
          <div className="mt-3 rounded-lg bg-blue-50 px-3 py-2 text-[11px] text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
            Coming Q3 2026 · beta {model.version}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 border-t border-gray-100 px-4 py-3 dark:border-gray-800">
        <button
          onClick={onDetail}
          className="cursor-pointer text-[11px] text-gray-500 hover:text-brand-600 underline-offset-2 hover:underline"
        >
          <Info size={12} className="inline mr-0.5" />
          Details
        </button>

        <div className="flex-1" />

        {isLocked && (
          <Button size="sm" variant="secondary" leftIcon={<Lock size={13} />} onClick={onDetail}>
            Upgrade Plan
          </Button>
        )}
        {model.status === 'available' && macs.length > 0 && (
          <Button size="sm" onClick={onDetail}>
            Deploy
          </Button>
        )}
        {isActive && (
          <span className="inline-flex items-center gap-1 text-[11px] text-green-700 dark:text-green-400">
            <CheckCircle2 size={12} />
            Deployed
          </span>
        )}
      </div>
    </div>
  )
}

// ─── Detection Preview ─────────────────────────────────────────────────────────

const SCENE_COLORS: Record<ModelCategory, { primary: string; secondary: string }> = {
  ppe:         { primary: '#22C55E', secondary: '#F59E0B' },
  zone:        { primary: '#6366F1', secondary: '#8B5CF6' },
  behaviour:   { primary: '#F59E0B', secondary: '#EF4444' },
  vehicle:     { primary: '#06B6D4', secondary: '#3B82F6' },
  environment: { primary: '#F97316', secondary: '#EF4444' },
  fire_safety: { primary: '#EF4444', secondary: '#F97316' },
}

const DetBox = ({ x, y, w, h, color, label, conf }: {
  x: number; y: number; w: number; h: number; color: string; label: string; conf: number
}) => {
  const cs = 5
  const labelW = Math.max(label.length * 5.4 + 20, 44)
  return (
    <g>
      <rect x={x} y={y - 12} width={labelW} height={12} rx={2} fill={color} opacity={0.92} />
      <text x={x + 3} y={y - 3} fontSize={7} fill="white" fontFamily="monospace">{label} {conf}%</text>
      <path d={`M${x+cs},${y} L${x},${y} L${x},${y+cs}`} fill="none" stroke={color} strokeWidth="1.5" />
      <path d={`M${x+w-cs},${y} L${x+w},${y} L${x+w},${y+cs}`} fill="none" stroke={color} strokeWidth="1.5" />
      <path d={`M${x},${y+h-cs} L${x},${y+h} L${x+cs},${y+h}`} fill="none" stroke={color} strokeWidth="1.5" />
      <path d={`M${x+w-cs},${y+h} L${x+w},${y+h} L${x+w},${y+h-cs}`} fill="none" stroke={color} strokeWidth="1.5" />
    </g>
  )
}

type SceneProps = { mode: 'before' | 'after'; primary: string; secondary: string }

const PersonSVG = ({ cx, cy, fill = '#374151' }: { cx: number; cy: number; fill?: string }) => (
  <g>
    <circle cx={cx} cy={cy - 28} r={7} fill={fill} />
    <rect x={cx - 6} y={cy - 20} width={12} height={20} rx={3} fill={fill} />
    <line x1={cx - 6} y1={cy - 15} x2={cx - 13} y2={cy - 3} stroke={fill} strokeWidth={3} strokeLinecap="round" />
    <line x1={cx + 6} y1={cy - 15} x2={cx + 13} y2={cy - 3} stroke={fill} strokeWidth={3} strokeLinecap="round" />
    <line x1={cx - 4} y1={cy} x2={cx - 6} y2={cy + 16} stroke={fill} strokeWidth={3} strokeLinecap="round" />
    <line x1={cx + 4} y1={cy} x2={cx + 6} y2={cy + 16} stroke={fill} strokeWidth={3} strokeLinecap="round" />
  </g>
)

const PPEScene = ({ mode, primary, secondary }: SceneProps) => (
  <>
    <line x1="0" y1="128" x2="280" y2="128" stroke="#1F2937" strokeWidth="2" />
    <PersonSVG cx={80} cy={123} />
    <ellipse cx={80} cy={91} rx={9} ry={4.5} fill="#3B82F6" />
    <rect x={72} y={89} width={16} height={5} rx={2} fill="#2563EB" />
    <PersonSVG cx={185} cy={123} />
    {mode === 'after' && (
      <>
        <DetBox x={62} y={86} w={36} h={48} color={primary} label="HELMET" conf={97} />
        <DetBox x={167} y={86} w={36} h={48} color="#EF4444" label="NO HELMET" conf={94} />
      </>
    )}
  </>
)

const ZoneScene = ({ mode, primary, secondary }: SceneProps) => (
  <>
    <line x1="0" y1="128" x2="280" y2="128" stroke="#1F2937" strokeWidth="2" />
    <rect x={55} y={45} width={170} height={88} rx={3} fill="none" stroke="#1F2937" strokeWidth="1" strokeDasharray="4 3" />
    <text x={118} y={64} fontSize="8" fill="#374151" fontFamily="monospace">ZONE A</text>
    <PersonSVG cx={140} cy={123} />
    {mode === 'after' && (
      <>
        <rect x={55} y={45} width={170} height={88} rx={3} fill={primary} fillOpacity="0.07" stroke={primary} strokeWidth="1.5" strokeDasharray="5 3" />
        <rect x={55} y={33} width={112} height={13} rx={2} fill={primary} opacity={0.9} />
        <text x={58} y={43} fontSize="7" fill="white" fontFamily="monospace">RESTRICTED ZONE</text>
        <DetBox x={122} y={86} w={36} h={48} color={secondary} label="INTRUDER" conf={91} />
      </>
    )}
  </>
)

const BehaviourScene = ({ mode, primary }: SceneProps) => (
  <>
    <line x1="0" y1="128" x2="280" y2="128" stroke="#1F2937" strokeWidth="2" />
    <line x1="60" y1="20" x2="60" y2="128" stroke="#1F2937" strokeWidth="1.5" />
    <line x1="220" y1="20" x2="220" y2="128" stroke="#1F2937" strokeWidth="1.5" />
    <PersonSVG cx={140} cy={123} />
    {mode === 'after' && (
      <>
        <DetBox x={122} y={86} w={36} h={48} color={primary} label="LOITERING" conf={88} />
        <rect x={122} y={137} width={58} height={12} rx={2} fill={primary} opacity={0.9} />
        <text x={125} y={146} fontSize="7" fill="white" fontFamily="monospace">TIME: 4m 12s</text>
      </>
    )}
  </>
)

const VehicleScene = ({ mode, primary, secondary }: SceneProps) => (
  <>
    <line x1="0" y1="130" x2="280" y2="130" stroke="#1F2937" strokeWidth="2" />
    <rect x={70} y={98} width={140} height={35} rx={8} fill="#374151" />
    <rect x={90} y={83} width={100} height={30} rx={5} fill="#2D3748" />
    <circle cx={95} cy={133} r={10} fill="#1F2937" />
    <circle cx={185} cy={133} r={10} fill="#1F2937" />
    <rect x={95} y={86} width={90} height={22} rx={3} fill="#1E3A5F" opacity="0.5" />
    {mode === 'after' && (
      <>
        <DetBox x={58} y={76} w={164} h={66} color={primary} label="VEHICLE" conf={99} />
        <rect x={115} y={123} width={50} height={10} rx={2} fill="none" stroke={secondary} strokeWidth="1" />
        <text x={117} y={131} fontSize="6.5" fill={secondary} fontFamily="monospace">MH 12 AB 3456</text>
      </>
    )}
  </>
)

const EnvironmentScene = ({ mode, primary }: SceneProps) => (
  <>
    <line x1="0" y1="128" x2="280" y2="128" stroke="#1F2937" strokeWidth="2" />
    {[0, 1, 2].map(i => (
      <g key={i}>
        <rect x={55 + i * 32} y={96} width={22} height={36} rx={4} fill="#374151" />
        {[0, 1, 2].map(j => (
          <rect key={j} x={55 + i * 32} y={100 + j * 9} width={22} height={3} fill="#F59E0B" opacity="0.3" />
        ))}
      </g>
    ))}
    {mode === 'after' && (
      <DetBox x={47} y={86} w={112} h={50} color={primary} label="HAZARD AREA" conf={92} />
    )}
  </>
)

const FireSafetyScene = ({ mode, primary, secondary }: SceneProps) => (
  <>
    <line x1="0" y1="128" x2="280" y2="128" stroke="#1F2937" strokeWidth="2" />
    <circle cx={120} cy={75} r={22} fill="#374151" opacity="0.5" />
    <circle cx={145} cy={65} r={18} fill="#374151" opacity="0.45" />
    <circle cx={168} cy={78} r={16} fill="#374151" opacity="0.4" />
    <ellipse cx={140} cy={120} rx={20} ry={8} fill="#374151" opacity="0.6" />
    <path d="M130,115 Q135,90 140,110 Q145,85 150,115 Q145,100 140,115 Q135,100 130,115" fill="#F97316" opacity="0.45" />
    {mode === 'after' && (
      <>
        <DetBox x={94} y={46} w={90} h={48} color={secondary} label="SMOKE" conf={96} />
        <DetBox x={115} y={98} w={50} h={34} color={primary} label="FIRE" conf={98} />
      </>
    )}
  </>
)

const DetectionPreviewSVG = ({ category, mode }: { category: ModelCategory; mode: 'before' | 'after' }) => {
  const { primary, secondary } = SCENE_COLORS[category]
  const uid = `${category}-${mode}`
  return (
    <svg viewBox="0 0 280 160" className="w-full rounded-lg" style={{ background: '#0F172A' }}>
      <defs>
        <pattern id={`grid-${uid}`} width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#1E293B" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="280" height="160" fill={`url(#grid-${uid})`} />
      {category === 'ppe'         && <PPEScene         mode={mode} primary={primary} secondary={secondary} />}
      {category === 'zone'        && <ZoneScene        mode={mode} primary={primary} secondary={secondary} />}
      {category === 'behaviour'   && <BehaviourScene   mode={mode} primary={primary} secondary={secondary} />}
      {category === 'vehicle'     && <VehicleScene     mode={mode} primary={primary} secondary={secondary} />}
      {category === 'environment' && <EnvironmentScene mode={mode} primary={primary} secondary={secondary} />}
      {category === 'fire_safety' && <FireSafetyScene  mode={mode} primary={primary} secondary={secondary} />}
      <g opacity="0.65">
        <circle cx="9" cy="9" r="3" fill="#EF4444" />
        <text x="15" y="13" fontSize="7" fill="#EF4444" fontFamily="monospace">REC</text>
        <text x="228" y="13" fontSize="7" fill="#4B5563" fontFamily="monospace">CAM-01</text>
        <text x="6" y="155" fontSize="6" fill="#4B5563" fontFamily="monospace">14:23:07</text>
      </g>
      {mode === 'after' && (
        <g>
          <circle cx="240" cy="151" r="2.5" fill={primary} />
          <text x="244" y="155" fontSize="6.5" fill={primary} fontFamily="monospace">AI ON</text>
        </g>
      )}
    </svg>
  )
}

// ─── Shared stat tile ──────────────────────────────────────────────────────────

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-lg bg-gray-50 px-3 py-2.5 text-center dark:bg-gray-800">
    <p className="text-[10px] uppercase tracking-wider text-gray-500">{label}</p>
    <p className="mt-0.5 text-sm font-semibold text-gray-900 dark:text-gray-50">{value}</p>
  </div>
)

// ─── Overview tab ──────────────────────────────────────────────────────────────

const OverviewTab = ({ model, macs }: { model: AIModel; macs: { id: string; displayName: string }[] }) => (
  <div className="space-y-5 p-5">
    <div>
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-gray-400">Detection Preview</p>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <p className="mb-1.5 text-center text-[9px] font-medium uppercase tracking-wider text-gray-500">Without AI</p>
          <DetectionPreviewSVG category={model.category} mode="before" />
        </div>
        <div>
          <p className="mb-1.5 text-center text-[9px] font-semibold uppercase tracking-wider text-green-600 dark:text-green-400">With AI Active</p>
          <DetectionPreviewSVG category={model.category} mode="after" />
        </div>
      </div>
    </div>

    <div className="grid grid-cols-4 gap-2">
      <Stat label="Accuracy" value={`${model.accuracy}%`} />
      <Stat label="Speed"    value={model.inferenceSpeed} />
      <Stat label="Version"  value={model.version} />
      <Stat label="Plan"     value={model.requiredPlan} />
    </div>

    <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">{model.description}</p>

    <div>
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-gray-500">Detects</p>
      <div className="flex flex-wrap gap-1.5">
        {model.detects.map(d => (
          <span key={d} className="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-0.5 text-xs text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
            {d}
          </span>
        ))}
      </div>
    </div>

    {model.status === 'active' && model.deployedOnMacs.length > 0 && (
      <div>
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-gray-500">Active On</p>
        <div className="flex flex-wrap gap-1.5">
          {model.deployedOnMacs.map(id => {
            const mac = macs.find(m => m.id === id)
            return (
              <span key={id} className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700 dark:bg-green-500/10 dark:text-green-400">
                <MonitorSmartphone size={11} />
                {mac?.displayName ?? id}
              </span>
            )
          })}
        </div>
      </div>
    )}
  </div>
)

// ─── Deploy tab ────────────────────────────────────────────────────────────────

type TestStatus = 'idle' | 'testing' | 'ok' | 'fail'
type DeployStep = 1 | 2 | 3

const StepDot = ({ step, current }: { step: number; current: number }) => (
  <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-colors ${
    current > step
      ? 'bg-brand-600 text-white'
      : current === step
      ? 'bg-brand-100 text-brand-700 ring-2 ring-brand-600 dark:bg-brand-500/20 dark:text-brand-300 dark:ring-brand-500'
      : 'bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500'
  }`}>
    {current > step ? <Check size={12} /> : step}
  </div>
)

interface DeployTabProps {
  model: AIModel
  macs: { id: string; displayName: string }[]
  cameras: Camera[]
  selectedMacId: string
  testStatus: TestStatus
  deployStep: DeployStep
  selectedCamId: string
  isDeploying: boolean
  onMacChange: (id: string) => void
  onTestConnection: () => void
  onCamChange: (id: string) => void
  onProceedToDeploy: () => void
  onDeploy: () => void
}

const DeployTab = ({
  model, macs, cameras, selectedMacId, testStatus, deployStep,
  selectedCamId, isDeploying, onMacChange, onTestConnection,
  onCamChange, onProceedToDeploy, onDeploy,
}: DeployTabProps) => {
  const selectedMac = macs.find(m => m.id === selectedMacId)
  const selectedCam = cameras.find(c => c.id === selectedCamId)

  return (
    <div className="space-y-6 p-5">
      {/* Step progress */}
      <div className="flex items-center gap-2">
        <StepDot step={1} current={deployStep} />
        <div className={`h-0.5 flex-1 transition-colors ${deployStep > 1 ? 'bg-brand-600' : 'bg-gray-200 dark:bg-gray-700'}`} />
        <StepDot step={2} current={deployStep} />
        <div className={`h-0.5 flex-1 transition-colors ${deployStep > 2 ? 'bg-brand-600' : 'bg-gray-200 dark:bg-gray-700'}`} />
        <StepDot step={3} current={deployStep} />
      </div>

      {/* Step 1: Select MAC + Test Connection */}
      <div className={deployStep !== 1 ? 'pointer-events-none opacity-50' : ''}>
        <p className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-50">1. Select MAC Unit</p>
        <select
          value={selectedMacId}
          onChange={e => onMacChange(e.target.value)}
          disabled={testStatus === 'testing' || testStatus === 'ok'}
          className="w-full cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-brand-400 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
        >
          {macs.map(mac => (
            <option key={mac.id} value={mac.id}>{mac.displayName}</option>
          ))}
        </select>

        <button
          onClick={onTestConnection}
          disabled={testStatus === 'testing' || testStatus === 'ok' || !selectedMacId}
          className={`mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
            testStatus === 'ok'
              ? 'border-green-300 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-500/10 dark:text-green-400'
              : testStatus === 'fail'
              ? 'border-red-300 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-500/10 dark:text-red-400'
              : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
          }`}
        >
          {testStatus === 'testing' ? (
            <>
              <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Testing connection…
            </>
          ) : testStatus === 'ok' ? (
            <><Check size={14} /> Connected to {selectedMac?.displayName}</>
          ) : testStatus === 'fail' ? (
            <><AlertCircle size={14} /> Retry Connection</>
          ) : (
            <><Wifi size={14} /> Test Connection</>
          )}
        </button>

        {testStatus === 'fail' && (
          <p className="mt-2 flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400">
            <WifiOff size={11} />
            Connection failed. Check that the MAC unit is online and try again.
          </p>
        )}
      </div>

      {/* Step 2: Camera Select */}
      {deployStep >= 2 && (
        <div className={deployStep !== 2 ? 'pointer-events-none opacity-50' : ''}>
          <p className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-50">2. Select Camera</p>
          {cameras.length === 0 ? (
            <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-800/50">
              No cameras on this MAC yet. Configure one below.
            </div>
          ) : (
            <select
              value={selectedCamId}
              onChange={e => onCamChange(e.target.value)}
              className="w-full cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-brand-400 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
            >
              <option value="">Choose a camera…</option>
              {cameras.map(cam => (
                <option key={cam.id} value={cam.id}>{cam.name}</option>
              ))}
            </select>
          )}
          <button
            type="button"
            className="mt-2 cursor-pointer text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
          >
            + Configure New Camera
          </button>
          <button
            onClick={onProceedToDeploy}
            disabled={cameras.length > 0 && !selectedCamId}
            className="mt-3 w-full cursor-pointer rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Continue
          </button>
        </div>
      )}

      {/* Step 3: Confirm & Deploy */}
      {deployStep >= 3 && (
        <div>
          <p className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-50">3. Deploy Model</p>
          <div className="mb-4 rounded-xl border border-brand-200 bg-brand-50 p-4 dark:border-brand-800 dark:bg-brand-950/30">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-100 dark:bg-brand-500/20">
                {CATEGORY_ICONS[model.category]}
              </div>
              <div>
                <p className="text-sm font-semibold text-brand-900 dark:text-brand-100">{model.name}</p>
                <p className="mt-0.5 text-xs text-brand-600 dark:text-brand-400">
                  → {selectedMac?.displayName ?? selectedMacId}
                  {selectedCam ? ` · ${selectedCam.name}` : ' · All cameras'}
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={onDeploy}
            disabled={isDeploying}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-60"
          >
            {isDeploying ? (
              <>
                <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Deploying…
              </>
            ) : 'Deploy & View Logs'}
          </button>
          <p className="mt-2 text-center text-xs text-gray-400">
            You'll be redirected to Deployments to monitor progress.
          </p>
        </div>
      )}
    </div>
  )
}

// ─── Upgrade tab ───────────────────────────────────────────────────────────────

const UpgradeTab = ({ model }: { model: AIModel }) => {
  const planName = model.requiredPlan.charAt(0).toUpperCase() + model.requiredPlan.slice(1)
  return (
    <div className="space-y-5 p-5">
      <div>
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-gray-400">What this model detects</p>
        <DetectionPreviewSVG category={model.category} mode="after" />
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/30">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-sm font-bold text-amber-800 dark:text-amber-300">Requires {planName} Plan</p>
            <p className="mt-1 text-xs leading-relaxed text-amber-700 dark:text-amber-400">
              Unlock <strong>{model.name}</strong> and gain advanced detection capabilities for your operations.
            </p>
          </div>
          <Lock size={18} className="shrink-0 text-amber-600 dark:text-amber-400" />
        </div>
        <div className="mt-3 flex flex-wrap gap-1">
          {model.detects.map(d => (
            <span key={d} className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
              <CheckCircle2 size={8} />
              {d}
            </span>
          ))}
        </div>
      </div>

      {/* Plan comparison */}
      <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between bg-gray-50 px-4 py-3 dark:bg-gray-800/50">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-gray-500">Current Plan</p>
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">Professional</p>
          </div>
          <p className="text-xs text-gray-500">4 models active</p>
        </div>
        <div className="h-px bg-gray-200 dark:bg-gray-700" />
        <div className="flex items-center justify-between px-4 py-3">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-amber-600 dark:text-amber-400">Required</p>
            <p className="text-sm font-bold text-amber-700 dark:text-amber-300">{planName}</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-medium text-amber-600 dark:text-amber-400">All models unlocked</p>
            <p className="text-[10px] text-gray-500">Priority support · Advanced analytics</p>
          </div>
        </div>
      </div>

      {/* Contact options */}
      <div className="flex gap-2">
        <a
          href="mailto:sales@visionplatform.ai"
          className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-brand-200 bg-brand-50 py-2.5 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-100 dark:border-brand-800 dark:bg-brand-950/30 dark:text-brand-300 dark:hover:bg-brand-900/40"
        >
          <Mail size={14} />
          Email Sales
        </a>
        <a
          href="https://cal.com/vision-platform/upgrade"
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
        >
          <CalendarDays size={14} />
          Schedule a Call
        </a>
      </div>
    </div>
  )
}

// ─── Main popup ────────────────────────────────────────────────────────────────

type PopupTab = 'overview' | 'deploy' | 'upgrade'

interface PopupProps {
  model: AIModel
  macs: { id: string; displayName: string }[]
  onDeploy: (macId: string, modelId: string) => void
  onClose: () => void
}

const ModelDetailPopup = ({ model, macs, onDeploy, onClose }: PopupProps) => {
  const navigate = useNavigate()
  const cameras = useCamerasStore(s => s.cameras)

  const canDeploy  = model.status === 'available' || model.status === 'active'
  const canUpgrade = model.status === 'upgrade'
  const tabs: PopupTab[] = canUpgrade
    ? ['overview', 'upgrade']
    : canDeploy
    ? ['overview', 'deploy']
    : ['overview']

  const [activeTab,    setActiveTab]    = useState<PopupTab>('overview')
  const [selectedMacId, setSelectedMacId] = useState(macs[0]?.id ?? '')
  const [testStatus,   setTestStatus]   = useState<TestStatus>('idle')
  const [deployStep,   setDeployStep]   = useState<DeployStep>(1)
  const [selectedCamId, setSelectedCamId] = useState('')
  const [isDeploying,  setIsDeploying]  = useState(false)

  const macCameras = cameras.filter(c => c.macId === selectedMacId)

  const handleMacChange = (macId: string) => {
    setSelectedMacId(macId)
    setTestStatus('idle')
    setDeployStep(1)
    setSelectedCamId('')
  }

  const handleTestConnection = async () => {
    setTestStatus('testing')
    await new Promise<void>(r => setTimeout(r, 2200))
    const ok = Math.random() > 0.15
    setTestStatus(ok ? 'ok' : 'fail')
    if (ok) setTimeout(() => setDeployStep(2), 500)
  }

  const handleDeploy = async () => {
    setIsDeploying(true)
    await new Promise<void>(r => setTimeout(r, 1800))
    const macName = macs.find(m => m.id === selectedMacId)?.displayName ?? selectedMacId
    onDeploy(selectedMacId, model.id)
    toast.success(`${model.name} deployed to ${macName}`, { duration: 4000 })
    onClose()
    navigate('/app/ai/deployments')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div
        className="relative flex w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-900"
        style={{ maxHeight: '92vh' }}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center gap-3 border-b border-gray-200 px-5 py-4 dark:border-gray-800">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400">
            {CATEGORY_ICONS[model.category]}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-base font-semibold text-gray-900 dark:text-gray-50">{model.name}</h2>
              <span className={`shrink-0 inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium ${PLAN_COLORS[model.requiredPlan]}`}>
                {model.requiredPlan}
              </span>
            </div>
            <p className="text-xs text-gray-500">{model.version} · {CATEGORY_LABELS[model.category]}</p>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X size={16} />
          </button>
        </div>

        {/* Tab bar */}
        {tabs.length > 1 && (
          <div className="flex shrink-0 border-b border-gray-200 px-5 dark:border-gray-800">
            {tabs.map(t => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                className={`cursor-pointer border-b-2 px-4 py-2.5 text-sm font-medium capitalize transition-colors ${
                  activeTab === t
                    ? 'border-brand-600 text-brand-600 dark:border-brand-400 dark:text-brand-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                {t === 'upgrade' ? 'Upgrade Plan' : t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        )}

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === 'overview' && <OverviewTab model={model} macs={macs} />}
          {activeTab === 'deploy' && (
            <DeployTab
              model={model}
              macs={macs}
              cameras={macCameras}
              selectedMacId={selectedMacId}
              testStatus={testStatus}
              deployStep={deployStep}
              selectedCamId={selectedCamId}
              isDeploying={isDeploying}
              onMacChange={handleMacChange}
              onTestConnection={handleTestConnection}
              onCamChange={setSelectedCamId}
              onProceedToDeploy={() => setDeployStep(3)}
              onDeploy={handleDeploy}
            />
          )}
          {activeTab === 'upgrade' && <UpgradeTab model={model} />}
        </div>
      </div>
    </div>
  )
}

const PipelinesTab = () => {
  const navigate = useNavigate()
  const orgPlanId = usePipelinesStore(s => s.orgPlanId)
  const cameraPipelinesMap = usePipelinesStore(s => s.cameraPipelines)
  const cameras = useCamerasStore(s => s.cameras)

  const orgPlan = useMemo(() => MOCK_PLANS.find(p => p.id === orgPlanId), [orgPlanId])
  const activePipelineIds = new Set(orgPlan?.pipelineIds ?? [])

  const cameraCountPerPipeline = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const cam of cameras) {
      for (const pid of cameraPipelinesMap[cam.id] ?? []) {
        counts[pid] = (counts[pid] ?? 0) + 1
      }
    }
    return counts
  }, [cameras, cameraPipelinesMap])

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {orgPlan && (
        <Card>
          <CardBody>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${TIER_COLORS[orgPlan.tier]}`}>
                    {orgPlan.tier}
                  </span>
                  <h2 className="text-base font-semibold text-gray-900 dark:text-gray-50">{orgPlan.name} Plan</h2>
                </div>
                <p className="mt-1 text-sm text-gray-500">{orgPlan.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {orgPlan.features.map(f => (
                    <span key={f} className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                      <CheckCircle2 size={10} className="text-green-500" />
                      {f}
                    </span>
                  ))}
                </div>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">${orgPlan.priceUsd.toLocaleString()}</p>
                <p className="text-xs text-gray-400">/ month</p>
                <p className="mt-1 text-xs text-gray-500">
                  {orgPlan.maxCameras === -1 ? 'Unlimited' : `Up to ${orgPlan.maxCameras}`} cameras ·{' '}
                  {orgPlan.maxMacs === -1 ? 'Unlimited' : orgPlan.maxMacs} MACs
                </p>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      <div>
        <h3 className="mb-3 text-xs font-medium uppercase tracking-wide text-gray-500">
          {activePipelineIds.size} of {MOCK_PIPELINES.length} pipelines active
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MOCK_PIPELINES.map(pipeline => {
            const active = activePipelineIds.has(pipeline.id)
            const Icon = PIPELINE_ICON_MAP[pipeline.iconName] ?? ShieldAlert
            const meta = PIPELINE_CATEGORY_META[pipeline.category]
            const camCount = cameraCountPerPipeline[pipeline.id] ?? 0
            return (
              <div
                key={pipeline.id}
                className={`relative rounded-xl border p-4 transition-all ${
                  active
                    ? 'border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900'
                    : 'border-dashed border-gray-200 bg-gray-50/50 opacity-60 dark:border-gray-800 dark:bg-gray-900/50'
                }`}
              >
                {!active && <Lock size={13} className="absolute right-3 top-3 text-gray-400" />}
                <div className="flex items-start gap-3">
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                    active ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300' : 'bg-gray-100 text-gray-400 dark:bg-gray-800'
                  }`}>
                    <Icon size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-50">{pipeline.name}</p>
                      <Badge tone={meta.tone} size="sm">{meta.label}</Badge>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-gray-500">{pipeline.description}</p>
                    {active
                      ? <p className="mt-2 text-xs font-medium text-brand-600 dark:text-brand-400">
                          {camCount === 0 ? 'Not assigned to any camera' : `${camCount} camera${camCount > 1 ? 's' : ''}`}
                        </p>
                      : <button
                          onClick={() => navigate('/app/ai/deployments')}
                          className="mt-2 inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-amber-600 hover:underline dark:text-amber-400"
                        >
                          <Lock size={10} /> Upgrade to unlock
                        </button>
                    }
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
