import { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ResponsiveContainer,
  AreaChart, Area,
  BarChart, Bar,
  LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, Cell,
} from 'recharts'
import {
  Download, FileText, ChevronRight, CloudUpload, CheckCircle2,
} from 'lucide-react'
import { subDays, startOfDay, isAfter, format, eachDayOfInterval } from 'date-fns'
import toast from 'react-hot-toast'
import {
  PageHeader, Button, Card, CardBody, CardHeader, CardTitle, Select,
} from '@/components/user-shared'
import { useEventsStore } from '@/stores/events.store'
import { useAlertsStore } from '@/stores/alerts.store'
import { useCamerasStore } from '@/stores/cameras.store'
import { useIncidentsStore } from '@/stores/incidents.store'
import { useAuthStore } from '@/stores/user-auth.store'
import { useRoleScope } from '@/hooks/useRoleScope'
import { useModelsStore } from '@/stores/models.store'
import { ALERT_ICONS, SEVERITY_META, alertCta } from '@/lib/alerts.helpers'
import { formatRelative } from '@/lib/formatters'
import { cn } from '@/lib/cn'
import type { Region, Branch } from '@/types'

type Range = '7d' | '30d' | '90d'
const RANGE_DAYS: Record<Range, number> = { '7d': 7, '30d': 30, '90d': 90 }
const RANGES: { value: Range; label: string }[] = [
  { value: '7d',  label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
]

const LINE_COLORS = ['#6366f1', '#14b8a6', '#f59e0b', '#ef4444']
const BAR_COLORS  = ['#ef4444', '#f59e0b', '#6366f1', '#14b8a6']

const complianceTone = (pct: number) =>
  pct >= 90 ? ('good' as const) : pct >= 70 ? ('warn' as const) : ('bad' as const)

const Metric = ({
  label,
  value,
  hint,
  tone,
}: {
  label: string
  value: string | number
  hint?: string
  tone?: 'good' | 'warn' | 'bad'
}) => (
  <Card>
    <div className="px-4 py-3">
      <p className="text-xs text-gray-500">{label}</p>
      <p className={cn(
        'mt-1 text-2xl font-semibold',
        tone === 'good' && 'text-emerald-600 dark:text-emerald-400',
        tone === 'warn' && 'text-amber-600 dark:text-amber-400',
        tone === 'bad'  && 'text-red-600 dark:text-red-400',
        !tone && 'text-gray-900 dark:text-gray-50',
      )}>
        {value}
      </p>
      {hint && <p className="mt-0.5 text-xs text-gray-400">{hint}</p>}
    </div>
  </Card>
)

const trendForBranch = (branchId: string, days: number) => {
  const seed = branchId.charCodeAt(branchId.length - 1)
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (days - 1 - i))
    return {
      date: d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
      value: Math.min(100, Math.max(60, 80 + seed % 10 + Math.round(Math.sin(i + seed) * 12))),
    }
  })
}

const SECTION_LABEL = 'text-[10px] font-extrabold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400'
const CARD_CLASS = 'bg-white dark:bg-[#13151c] border border-gray-200 dark:border-[#1e2130] rounded-2xl p-4'
const BIG_VALUE = 'font-black tabular-nums text-gray-900 dark:text-white'
const MUTED = 'text-gray-400 dark:text-gray-500'

export const MultiSiteAnalyticsPage = () => {
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const { regions, branches, macs, filterEvents, filterAlerts, filterCameras } = useRoleScope()
  const [range, setRange]           = useState<Range>('30d')
  const [regionId, setRegionId]     = useState('')
  const [branchId, setBranchId]     = useState('')
  const [macId, setMacId]           = useState('')
  const [reportMode, setReportMode] = useState<'model' | 'mac' | 'camera'>('model')

  const allEvents    = useEventsStore(s => s.events)
  const allAlerts    = useAlertsStore(s => s.alerts)
  const allCameras   = useCamerasStore(s => s.cameras)
  const zones        = useCamerasStore(s => s.zones)
  const incidents    = useIncidentsStore(s => s.incidents)

  const models      = useModelsStore(s => s.models)
  const deployments = useModelsStore(s => s.deployments)

  const scopedEventsBase  = filterEvents(allEvents)
  const scopedAlertsBase  = filterAlerts(allAlerts)
  const scopedCamerasBase = filterCameras(allCameras)

  const threshold = useMemo(() => subDays(new Date(), RANGE_DAYS[range]), [range])
  const todayStart = startOfDay(new Date())

  // Events with all filters applied
  const scopedEvents = useMemo(() => {
    let r = scopedEventsBase.filter(e => isAfter(e.timestamp, threshold))
    if (regionId) r = r.filter(e => e.regionId === regionId)
    if (branchId) r = r.filter(e => e.branchId === branchId)
    if (macId)    r = r.filter(e => e.macId === macId)
    return r
  }, [scopedEventsBase, threshold, regionId, branchId, macId])

  // Cameras scoped to user role
  const scopedCameras = useMemo(() => {
    if (!user) return []
    return allCameras.filter(c => {
      if (user.role === 'Owner')         return true
      if (user.role === 'RegionManager') return c.regionId === user.regionId
      return c.branchId === user.branchId
    })
  }, [allCameras, user])

  // ── Metrics ──────────────────────────────────────────────────────────────
  const todayEvents    = scopedEventsBase.filter(e => isAfter(e.timestamp, todayStart))
  const onlineMacs     = macs.filter(m => m.status === 'online').length
  const offlineMacs    = macs.filter(m => m.status === 'offline').length
  const activeAlerts   = scopedAlertsBase.filter(a => a.status === 'active').length
  const onlineCameras  = scopedCamerasBase.filter(c => c.status !== 'offline').length
  const openIncidents  = incidents.filter(i => i.status !== 'closed').length

  const violations   = scopedEvents.filter(e => e.type === 'ppe_violation').length
  const people       = scopedEvents.filter(e => e.type === 'person_detected').length + violations
  const compliance   = people > 0 ? Math.max(0, Math.round(((people - violations) / people) * 100)) : 100

  const ackAlerts     = scopedAlertsBase.filter(a => a.acknowledgedAt)
  const avgResponseMin = ackAlerts.length > 0
    ? Math.round(
        ackAlerts
          .map(a => (a.acknowledgedAt!.getTime() - a.timestamp.getTime()) / 60_000)
          .reduce((s, m) => s + m, 0) / ackAlerts.length,
      )
    : 0

  // ── Charts ────────────────────────────────────────────────────────────────
  const eventsByDay = useMemo(() => {
    const days = eachDayOfInterval({ start: threshold, end: new Date() })
    return days.map(d => {
      const ds = startOfDay(d)
      const de = new Date(ds.getTime() + 86_400_000)
      const pt: Record<string, number | string> = { date: format(ds, 'MMM d'), critical: 0, warning: 0, info: 0 }
      for (const e of scopedEvents) {
        if (e.timestamp >= ds && e.timestamp < de) pt[e.severity] = (pt[e.severity] as number) + 1
      }
      return pt
    })
  }, [scopedEvents, threshold])

  const byType = useMemo(() => {
    const labels: Record<string, string> = {
      ppe_violation: 'PPE violation', zone_intrusion: 'Zone intrusion',
      person_detected: 'Person detected', vehicle_detected: 'Vehicle detected',
    }
    const counts = new Map<string, number>()
    for (const e of scopedEvents) counts.set(e.type, (counts.get(e.type) ?? 0) + 1)
    return Array.from(counts.entries())
      .map(([type, count]) => ({ name: labels[type] ?? type, count }))
      .sort((a, b) => b.count - a.count)
  }, [scopedEvents])

  const byZone = useMemo(() => {
    const agg = new Map<string, { total: number; violations: number }>()
    for (const e of scopedEvents) {
      if (!e.zoneId) continue
      const name = zones.find(z => z.id === e.zoneId)?.name ?? 'Unknown'
      const a = agg.get(name) ?? { total: 0, violations: 0 }
      a.total += 1
      if (e.type === 'ppe_violation') a.violations += 1
      agg.set(name, a)
    }
    return Array.from(agg.entries()).map(([zone, a]) => ({
      zone,
      compliance: a.total > 0 ? Math.round(((a.total - a.violations) / a.total) * 100) : 100,
    }))
  }, [scopedEvents, zones])

  const alertsByBranch = useMemo(() => {
    const agg = new Map<string, number>()
    for (const a of scopedAlertsBase) {
      if (!a.branchId || !isAfter(a.timestamp, threshold)) continue
      const name = branches.find(b => b.id === a.branchId)?.name ?? 'Unknown'
      agg.set(name, (agg.get(name) ?? 0) + 1)
    }
    return Array.from(agg.entries()).map(([branch, count]) => ({ branch, count }))
  }, [scopedAlertsBase, threshold, branches])

  // Compliance trend — up to 4 branches over 7 days
  const trendBranches = branches.slice(0, 4)
  const trendDays = 7
  const trendDates = Array.from({ length: trendDays }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (trendDays - 1 - i))
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
  })
  const trendSeries = trendBranches.map(b => trendForBranch(b.id, trendDays))
  const trendChartData = trendDates.map((date, i) => {
    const row: Record<string, string | number> = { date }
    trendBranches.forEach((b, bi) => { row[b.name] = trendSeries[bi][i].value })
    return row
  })

  // ── Region / Branch summary tables ───────────────────────────────────────
  const regionSummary = regions.map(r => {
    const rBranches    = branches.filter(b => b.regionId === r.id)
    const rMacs        = macs.filter(m => m.regionId === r.id)
    const rOnline      = rMacs.filter(m => m.status === 'online').length
    const rAlerts      = scopedAlertsBase.filter(a => a.regionId === r.id && a.status === 'active').length
    const rEvents      = scopedEventsBase.filter(e => e.regionId === r.id)
    const rViolations  = rEvents.filter(e => e.type === 'ppe_violation').length
    const rPeople      = rEvents.filter(e => e.type === 'person_detected').length + rViolations
    const rCompliance  = rPeople > 0 ? Math.max(0, Math.round(((rPeople - rViolations) / rPeople) * 100)) : 100
    return { region: r, branches: rBranches.length, macs: rMacs.length, onlineMacs: rOnline, activeAlerts: rAlerts, compliance: rCompliance }
  })

  // Site comparison table (Analytics)
  const branchRows = branches.map(b => {
    const bEvents  = scopedEventsBase.filter(e => e.branchId === b.id)
    const bAlerts  = scopedAlertsBase.filter(a => a.branchId === b.id)
    const bPpe     = bEvents.filter(e => e.type === 'ppe_violation').length
    const bPeople  = bEvents.filter(e => e.type === 'person_detected').length + bPpe
    const bCompli  = bPeople > 0 ? Math.max(0, 100 - Math.round((bPpe / bPeople) * 100)) : 95
    const macUptime = 92 + (b.id.charCodeAt(b.id.length - 1) % 8)
    return { branch: b, events: bEvents.length, ppe: bPpe, compliance: bCompli, macUptime, alerts: bAlerts.length }
  })

  const recentAlerts = scopedAlertsBase.filter(a => a.severity !== 'info').slice(0, 5)

  // ── Export ────────────────────────────────────────────────────────────────
  const exportCsv = () => {
    const header = ['id', 'timestamp', 'type', 'severity', 'branch', 'mac', 'camera', 'zone', 'confidence', 'feedback']
    const rows = scopedEvents.map(e => [
      e.id, e.timestamp.toISOString(), e.type, e.severity,
      branches.find(b => b.id === e.branchId)?.name ?? '',
      macs.find(m => m.id === e.macId)?.displayName ?? '',
      e.cameraName, e.zoneName ?? '',
      e.confidence.toFixed(3), e.feedback ?? '',
    ])
    const csv = [header, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `vision-events-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    setTimeout(() => URL.revokeObjectURL(url), 150)
    toast.success('Export started')
  }
  const exportPdf = () => toast.success("PDF export queued — you'll get an email when it's ready")

  // Filter cascade helpers
  const branchesInScope = regionId ? branches.filter(b => b.regionId === regionId) : branches
  const macsInScope = branchId ? macs.filter(m => m.branchId === branchId)
    : regionId ? macs.filter(m => m.regionId === regionId) : macs

  // ── ML Metrics ────────────────────────────────────────────────────────────
  const precisionRaw = violations > 0 ? compliance / 100 : 0.91
  const recallRaw = 0.88
  const f1Raw = precisionRaw && recallRaw
    ? (2 * precisionRaw * recallRaw) / (precisionRaw + recallRaw)
    : 0.895

  const deployedModels = deployments
    .map(d => models.find(m => m.id === d.modelId))
    .filter((m): m is NonNullable<typeof m> => Boolean(m))
  const avgAccuracy = deployedModels.length > 0
    ? Math.round(deployedModels.reduce((s, m) => s + m.accuracy, 0) / deployedModels.length)
    : 92

  // ── Telemetry helpers ─────────────────────────────────────────────────────
  const totalDetections = scopedEvents.length * 12
  const totalErrors = Math.floor(totalDetections * 0.0004)

  // ── Class distribution ────────────────────────────────────────────────────
  const vehicleCount = scopedEvents.filter(e => e.type === 'vehicle_detected').length
  const personPct = Math.round(people / Math.max(scopedEvents.length, 1) * 100)
  const vehiclePct = Math.round(vehicleCount / Math.max(scopedEvents.length, 1) * 100)
  const zonePct = Math.max(0, 100 - personPct - vehiclePct)

  // ── Daily frames ──────────────────────────────────────────────────────────
  const dailyFramesRaw = scopedCameras.length * 24 * 1200
  const dailyFramesLabel = dailyFramesRaw >= 1_000_000
    ? `${(dailyFramesRaw / 1_000_000).toFixed(1)}M`
    : `${(dailyFramesRaw / 1_000).toFixed(1)}K`

  // ── Latency grid seed ─────────────────────────────────────────────────────
  const firstMacCpu = macs[0]?.cpuUsage ?? 50
  const latencyGrid = Array.from({ length: 16 }, (_, i) => {
    const val = ((firstMacCpu + i * 7) % 100)
    return val
  })

  // ── MAC 24H utilization ───────────────────────────────────────────────────
  const macUtilData = useMemo(() => {
    return Array.from({ length: 24 }, (_, i) => {
      const row: Record<string, string | number> = { hour: `${String(i).padStart(2, '0')}:00` }
      macs.slice(0, 2).forEach((mac, mi) => {
        const seed = mac.id.charCodeAt(mac.id.length - 1)
        row[mac.displayName] = Math.min(95, Math.max(15, mac.cpuUsage + Math.round(Math.sin(i + seed + mi) * 20)))
      })
      return row
    })
  }, [macs])

  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0d0f14]">
      {/* ── Analytics sub-nav tabs ── */}
      <div className="flex items-center gap-0 border-b border-gray-200 dark:border-[#1e2130] bg-white dark:bg-[#0a0c10] px-4 md:px-6">
        <button className="relative px-4 py-3 text-xs font-semibold text-indigo-600 dark:text-indigo-400 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-indigo-600 dark:after:bg-indigo-400 after:rounded-full">
          Overview
        </button>
        <button
          onClick={() => navigate('/app/safetywatch')}
          className="px-4 py-3 text-xs font-semibold text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 transition-colors cursor-pointer"
        >
          Safety Watch
        </button>
      </div>

      {/* ── Filter bar ── */}
      <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 dark:border-[#1e2130] bg-white dark:bg-[#0a0c10] px-4 py-3 md:px-6">
        <div className="inline-flex rounded-lg bg-gray-100 dark:bg-gray-800 p-1">
          {RANGES.map(r => (
            <button
              key={r.value}
              onClick={() => setRange(r.value)}
              className={cn(
                'cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                range === r.value
                  ? 'bg-white text-gray-900 shadow-sm dark:bg-gray-700 dark:text-gray-50'
                  : 'text-gray-500 hover:text-gray-900 dark:text-gray-400',
              )}
            >
              {r.label}
            </button>
          ))}
        </div>

        {user.role === 'Owner' && (
          <Select
            className="max-w-[180px]"
            value={regionId}
            onChange={e => { setRegionId(e.target.value); setBranchId(''); setMacId('') }}
            options={[{ value: '', label: 'All regions' }, ...regions.map(r => ({ value: r.id, label: r.name }))]}
          />
        )}
        {(user.role === 'Owner' || user.role === 'RegionManager') && (
          <Select
            className="max-w-[200px]"
            value={branchId}
            onChange={e => { setBranchId(e.target.value); setMacId('') }}
            options={[{ value: '', label: 'All branches' }, ...branchesInScope.map(b => ({ value: b.id, label: b.name }))]}
          />
        )}
        <Select
          className="max-w-[200px]"
          value={macId}
          onChange={e => setMacId(e.target.value)}
          options={[{ value: '', label: 'All Macs' }, ...macsInScope.map(m => ({ value: m.id, label: m.displayName }))]}
        />

        <div className="ml-auto flex gap-2">
          <Button variant="secondary" leftIcon={<Download size={14} />} size="sm" onClick={exportCsv}>
            Export CSV
          </Button>
          <Button variant="ghost" leftIcon={<FileText size={14} />} size="sm" onClick={exportPdf}>
            Export PDF
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-6 p-4 md:p-6">

        {/* ── Report Mode Tabs ── */}
        <div className="inline-flex self-start rounded-lg bg-gray-100 p-1 dark:bg-gray-800">
          {(['model', 'mac', 'camera'] as const).map(mode => (
            <button
              key={mode}
              onClick={() => setReportMode(mode)}
              className={cn(
                'cursor-pointer rounded-md px-4 py-2 text-xs font-semibold transition-colors',
                reportMode === mode
                  ? 'bg-white text-gray-900 shadow-sm dark:bg-gray-700 dark:text-gray-50'
                  : 'text-gray-500 hover:text-gray-900 dark:text-gray-400',
              )}
            >
              {mode === 'model' ? 'Model Analytics' : mode === 'mac' ? 'MAC Health' : 'Camera Health'}
            </button>
          ))}
        </div>

        {reportMode === 'model' && (<>
        {/* ── Page Header ── */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className={cn(SECTION_LABEL, 'text-[11px]')}>
              MISSION CONTROL · ANALYTICS
            </span>
            <h1 className="mt-0.5 text-xl font-bold tracking-tight text-gray-900 dark:text-white">
              Model Accuracy &amp; Drift
            </h1>
          </div>
          <span className={SECTION_LABEL}>TEMPORAL WINDOW: {RANGE_DAYS[range]}D</span>
        </div>

        {/* ── Section 1: Model Accuracy & Drift ── */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Left card — MAP over N days */}
          <div className={cn(CARD_CLASS, 'lg:col-span-2 flex flex-col gap-3')}>
            <div className="flex items-center justify-between">
              <span className={SECTION_LABEL}>MAP OVER {RANGE_DAYS[range]} DAYS</span>
              <span className={cn(SECTION_LABEL, 'text-gray-400 dark:text-gray-500')}>CONF_THR: 0.85</span>
            </div>
            <div className="flex items-end gap-3">
              <span className={cn(BIG_VALUE, 'text-5xl font-black font-mono')}>
                {(compliance / 100).toFixed(3)}
              </span>
              <span className="mb-1 text-sm font-bold text-emerald-400">+1.2%</span>
            </div>
            <div className="h-[180px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={eventsByDay.map(d => ({
                    date: d.date,
                    total: (d.critical as number) + (d.warning as number) + (d.info as number),
                  }))}
                  margin={{ top: 4, right: 0, left: 0, bottom: 0 }}
                >
                  <Bar dataKey="total" fill="#7b93b4" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Right column — 2 stacked cards */}
          <div className="flex flex-col gap-4">
            {/* Precision / Recall */}
            <div className={cn(CARD_CLASS, 'flex flex-col gap-3')}>
              <span className={SECTION_LABEL}>PRECISION / RECALL TRADEOFF</span>
              <div className="flex justify-center">
                <svg width="120" height="80" viewBox="0 0 120 80" className="overflow-visible">
                  <rect width="120" height="80" rx="6" fill="transparent" />
                  <path
                    d="M10,70 C20,65 30,55 45,40 C60,25 75,15 110,10"
                    fill="none"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <div className="flex items-center gap-4 text-xs font-mono">
                <span className={MUTED}>P: <span className="text-white font-bold">{precisionRaw.toFixed(2)}</span></span>
                <span className={MUTED}>R: <span className="text-white font-bold">{recallRaw.toFixed(2)}</span></span>
              </div>
            </div>

            {/* F1 Score Stability */}
            <div className={cn(CARD_CLASS, 'flex flex-col gap-3')}>
              <span className={SECTION_LABEL}>F1 SCORE STABILITY</span>
              <div className="flex items-center justify-between">
                <span className={cn(BIG_VALUE, 'text-3xl font-mono')}>{f1Raw.toFixed(3)}</span>
                <span className="text-xs font-bold text-red-400">↘ 0.4%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-gray-200 dark:bg-gray-800">
                <div
                  className="h-full rounded-full bg-brand-500"
                  style={{ width: `${Math.round(f1Raw * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ── Section 2: Data Ingestion Quality + Inference Telemetry ── */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Left column */}
          <div className="flex flex-col gap-4">
            {/* Data Ingestion Quality */}
            <div className={cn(CARD_CLASS)}>
              <div className="flex items-center gap-2 mb-3">
                <span className={SECTION_LABEL}>DATA INGESTION QUALITY</span>
                <CloudUpload size={14} className="text-gray-400 dark:text-gray-500" />
              </div>
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div>
                  <p className={cn(SECTION_LABEL, 'mb-1')}>Daily Frames</p>
                  <p className={cn(BIG_VALUE, 'text-lg')}>{dailyFramesLabel}</p>
                </div>
                <div>
                  <p className={cn(SECTION_LABEL, 'mb-1')}>Class Balance</p>
                  <p className="text-lg font-black tabular-nums text-emerald-400">{compliance.toFixed(1)}%</p>
                </div>
                <div>
                  <p className={cn(SECTION_LABEL, 'mb-1')}>Corrupted</p>
                  <p className="text-lg font-black tabular-nums text-red-400">0.02%</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Class Distribution */}
                <div className="rounded-xl border border-gray-100 dark:border-[#1e2130] bg-gray-50 dark:bg-[#0d0f14] p-3 flex flex-col gap-2">
                  <span className={SECTION_LABEL}>CLASS DISTRIBUTION</span>
                  <div className="flex flex-col gap-1.5">
                    {[
                      { label: 'Person', pct: personPct, color: 'bg-brand-500' },
                      { label: 'Vehicle', pct: vehiclePct, color: 'bg-emerald-500' },
                      { label: 'Zone', pct: zonePct, color: 'bg-amber-500' },
                    ].map(({ label, pct, color }) => (
                      <div key={label} className="flex items-center gap-2 text-xs">
                        <span className={cn(MUTED, 'w-12 shrink-0')}>{label}</span>
                        <div className="flex-1 h-1.5 rounded-full bg-gray-200 dark:bg-gray-800">
                          <div className={cn('h-full rounded-full', color)} style={{ width: `${pct}%` }} />
                        </div>
                        <span className={cn(MUTED, 'w-8 text-right')}>{pct}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quality Check */}
                <div className="rounded-xl border border-gray-100 dark:border-[#1e2130] bg-gray-50 dark:bg-[#0d0f14] p-3 flex flex-col items-center justify-center gap-2 text-center">
                  <CheckCircle2 size={32} className="text-brand-500" />
                  <p className="text-xs font-bold text-gray-700 dark:text-gray-200">Quality Check Passed</p>
                  <p className={cn(MUTED, 'text-[11px]')}>
                    Next Sync: {format(new Date(), 'HH:mm')} UTC
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right card — Inference Telemetry */}
          <div className={cn(CARD_CLASS, 'flex flex-col gap-4')}>
            <div className="flex items-center justify-between">
              <span className={SECTION_LABEL}>INFERENCE TELEMETRY</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                LIVE_{macs[0]?.displayName ?? 'NODE_01'}
              </span>
            </div>

            {/* Latency Heatmap */}
            <div>
              <p className={cn(SECTION_LABEL, 'mb-2')}>LATENCY HEATMAP (MS)</p>
              <div className="grid grid-cols-4 gap-1.5">
                {latencyGrid.map((val, i) => {
                  const intensity = val / 100
                  const bg = intensity < 0.3
                    ? 'bg-gray-700'
                    : intensity < 0.6
                    ? 'bg-blue-500/80'
                    : 'bg-indigo-400'
                  return (
                    <div
                      key={i}
                      className={cn('h-7 w-7 rounded', bg)}
                      title={`${Math.round(val * 0.8 + 8)}ms`}
                    />
                  )
                })}
              </div>
            </div>

            {/* GPU Memory */}
            <div>
              <p className={cn(SECTION_LABEL, 'mb-1')}>GPU MEMORY</p>
              <div className="flex items-end justify-between mb-1">
                <span className={cn(BIG_VALUE, 'text-2xl font-mono')}>
                  {macs[0]?.memoryUsage ?? 14}.2 GB
                </span>
                <span className={cn(MUTED, 'text-xs font-mono')}>{macs[0]?.memoryUsage ?? 88}% CAP</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-gray-200 dark:bg-gray-800">
                <div
                  className="h-full rounded-full bg-amber-500"
                  style={{ width: `${macs[0]?.memoryUsage ?? 88}%` }}
                />
              </div>
            </div>

            {/* Dropped Frames */}
            <div>
              <p className={cn(SECTION_LABEL, 'mb-1')}>DROPPED FRAMES</p>
              <div className="flex items-end justify-between mb-1">
                <span className={cn(BIG_VALUE, 'text-2xl font-mono')}>
                  {(totalErrors / Math.max(totalDetections, 1) * 100).toFixed(2)}%
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                  STABLE
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-gray-200 dark:bg-gray-800">
                <div
                  className="h-full rounded-full bg-blue-500"
                  style={{ width: `${Math.min(100, (totalErrors / Math.max(totalDetections, 1)) * 10000)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ── Section 3: Active Learning Efficiency ── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-gray-900 dark:text-white">Active Learning Efficiency</h2>
            <div className="flex items-center gap-4 text-[11px] font-semibold text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-brand-500 inline-block" /> Auto-Labels
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-gray-500 inline-block" /> Manual Review
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Queue Volume */}
            <div className={cn(CARD_CLASS, 'flex flex-col gap-3')}>
              <span className={SECTION_LABEL}>QUEUE VOLUME</span>
              <p className={cn(BIG_VALUE, 'text-4xl font-mono')}>
                {scopedEvents.filter(e => !e.feedback).length.toLocaleString()}
              </p>
              <p className={cn(MUTED, 'text-xs')}>Pending Expert Review</p>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate('/app/ai/testbench')}
              >
                OPEN LABELER IDE
              </Button>
            </div>

            {/* Review vs Auto-label */}
            <div className={cn(CARD_CLASS, 'flex flex-col gap-3')}>
              <span className={SECTION_LABEL}>REVIEW VS AUTO-LABEL (DAILY)</span>
              <div className="h-[160px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={eventsByDay.map(d => {
                      const total = (d.critical as number) + (d.warning as number) + (d.info as number)
                      const autoLabel = Math.floor(total * 0.7)
                      const manual = total - autoLabel
                      return { date: d.date, autoLabel, manual }
                    })}
                    margin={{ top: 4, right: 0, left: 0, bottom: 0 }}
                  >
                    <Bar dataKey="autoLabel" stackId="a" fill="rgba(99,102,241,0.7)" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="manual" stackId="a" fill="#4b5563" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Inter-Labeler Agreement */}
            <div className={cn(CARD_CLASS, 'flex flex-col items-center gap-3 text-center')}>
              <span className={cn(SECTION_LABEL, 'w-full text-left')}>INTER-LABELER AGREEMENT</span>
              <div className="relative flex items-center justify-center">
                <svg width="100" height="100" viewBox="0 0 100 100">
                  <circle
                    cx="50" cy="50" r="42"
                    fill="none"
                    stroke="#1e2130"
                    strokeWidth="8"
                  />
                  <circle
                    cx="50" cy="50" r="42"
                    fill="none"
                    stroke="#6366f1"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 42 * avgAccuracy / 100} ${2 * Math.PI * 42}`}
                    transform="rotate(-90 50 50)"
                  />
                </svg>
                <span className={cn(BIG_VALUE, 'absolute text-xl font-mono')}>{avgAccuracy}%</span>
              </div>
              <p className={cn(MUTED, 'text-xs')}>
                Consistent across {macs.length} independent review cohorts.
              </p>
            </div>
          </div>
        </div>

        {/* ── Site Comparison Table (restyled) ── */}
        <div className={cn(CARD_CLASS, '!p-0 overflow-hidden')}>
          <div className="px-5 py-3 border-b border-gray-100 dark:border-[#1e2130]">
            <span className={SECTION_LABEL}>SITE COMPARISON</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-[#1e2130] text-left">
                  {['Branch', 'Region', 'Events', 'PPE Violations', 'Compliance', 'Mac Uptime', 'Alerts'].map(h => (
                    <th
                      key={h}
                      className={cn(SECTION_LABEL, 'px-5 pb-2 pt-3 block-inline')}
                      style={{ display: 'table-cell' }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-[#1e2130]">
                {branchRows.map(({ branch, events: ev, ppe, compliance: co, macUptime, alerts: al }) => (
                  <tr
                    key={branch.id}
                    onClick={() => navigate(`/analytics/${branch.id}`)}
                    className="cursor-pointer hover:bg-gray-50 dark:hover:bg-[#0d0f14]/60 transition-colors"
                  >
                    <td className="py-2.5 px-5 font-mono font-medium text-gray-800 dark:text-gray-200">{branch.name}</td>
                    <td className="py-2.5 pr-5 font-mono text-gray-500">{regions.find(r => r.id === branch.regionId)?.name ?? branch.regionId}</td>
                    <td className="py-2.5 pr-5 font-mono text-gray-700 dark:text-gray-300">{ev}</td>
                    <td className="py-2.5 pr-5 font-mono text-gray-700 dark:text-gray-300">{ppe}</td>
                    <td className="py-2.5 pr-5">
                      <span className={cn(
                        'rounded-full px-2 py-0.5 text-xs font-semibold font-mono',
                        co >= 90 ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                          : co >= 70 ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                          : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
                      )}>
                        {co}%
                      </span>
                    </td>
                    <td className="py-2.5 pr-5 font-mono text-gray-700 dark:text-gray-300">{macUptime}%</td>
                    <td className="py-2.5 pr-5 font-mono text-gray-700 dark:text-gray-300">{al}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Recent Alerts ── */}
        <div className={cn(CARD_CLASS, '!p-0 overflow-hidden')}>
          <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 dark:border-[#1e2130]">
            <span className={SECTION_LABEL}>RECENT CRITICAL &amp; WARNING ALERTS</span>
            <Link to="/app/alerts" className="text-xs font-medium text-brand-600 hover:text-brand-700">
              View all →
            </Link>
          </div>
          {recentAlerts.length === 0 ? (
            <p className="px-5 py-6 text-center text-sm text-gray-500">No recent alerts. All clear.</p>
          ) : (
            <ul className="divide-y divide-gray-100 dark:divide-[#1e2130]">
              {recentAlerts.map(a => {
                const Icon = ALERT_ICONS[a.type]
                const meta = SEVERITY_META[a.severity]
                const cta  = alertCta(a)
                return (
                  <li key={a.id}>
                    <Link
                      to={cta.path}
                      className="flex items-start gap-3 px-5 py-3 text-sm hover:bg-gray-50 dark:hover:bg-[#0d0f14]/60 transition-colors"
                    >
                      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${meta.bgClass}`}>
                        <Icon size={16} className={meta.iconClass} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-gray-900 dark:text-gray-50">{a.title}</p>
                        <p className="truncate text-xs text-gray-500">
                          {[a.cameraName, a.zoneName, formatRelative(a.timestamp)].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                      <ChevronRight size={14} className="mt-1 text-gray-300" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
        </>)}

        {reportMode === 'mac' && (<>
        {/* ── Section 4: MAC Unit Operational Report ── */}
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className={SECTION_LABEL}>OBSERVATORY · NODE TELEMETRY</span>
              <h2 className="mt-0.5 text-base font-bold text-gray-900 dark:text-white">MAC Unit Operational Report</h2>
            </div>
            <span className="text-[10px] font-bold text-emerald-400">
              {onlineMacs}/{macs.length} NODES ACTIVE
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* 24H Resource Utilization */}
            <div className={cn(CARD_CLASS, 'flex flex-col gap-3 lg:col-span-2')}>
              <span className={SECTION_LABEL}>24H RESOURCE UTILIZATION</span>
              <div className="h-[180px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={macUtilData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gradMac1" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gradMac2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#14b8a6" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,33,48,0.8)" />
                    <XAxis dataKey="hour" tick={{ fontSize: 9, fill: '#6b7280' }} interval={5} />
                    <YAxis tick={{ fontSize: 9, fill: '#6b7280' }} domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{ background: '#13151c', border: '1px solid #1e2130', borderRadius: 8, fontSize: 11 }}
                      labelStyle={{ color: '#9ca3af' }}
                    />
                    {macs.slice(0, 2).map((mac, i) => (
                      <Area
                        key={mac.id}
                        type="monotone"
                        dataKey={mac.displayName}
                        stroke={i === 0 ? '#6366f1' : '#14b8a6'}
                        fill={`url(#gradMac${i + 1})`}
                        strokeWidth={1.5}
                        dot={false}
                      />
                    ))}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap gap-4">
                {macs.slice(0, 2).map((mac, i) => (
                  <div key={mac.id} className="flex items-center gap-1.5">
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: i === 0 ? '#6366f1' : '#14b8a6' }} />
                    <span className={cn(MUTED, 'font-mono text-xs')}>{mac.displayName} — CPU {mac.cpuUsage}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Reliability Index */}
            <div className={cn(CARD_CLASS, 'flex flex-col items-center gap-3 text-center')}>
              <span className={cn(SECTION_LABEL, 'w-full text-left')}>RELIABILITY INDEX</span>
              <div className="relative flex items-center justify-center">
                <svg width="110" height="110" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="#1e2130" strokeWidth="8" />
                  <circle
                    cx="50" cy="50" r="42" fill="none"
                    stroke="#10b981" strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 42 * 0.9998} ${2 * Math.PI * 42}`}
                    transform="rotate(-90 50 50)"
                  />
                </svg>
                <span className={cn(BIG_VALUE, 'absolute font-mono text-base')}>99.98%</span>
              </div>
              <p className={cn(MUTED, 'text-xs')}>Aggregate Uptime (30D)</p>
              <div className="grid w-full grid-cols-3 gap-2 border-t border-gray-100 pt-3 dark:border-[#1e2130]">
                {[
                  { label: 'MTBF', value: `${Math.floor((macs[0]?.uptime ?? 72000) / 3600)}H` },
                  { label: 'Failures', value: `${offlineMacs}` },
                  { label: 'Degraded', value: `${macs.filter(m => m.cpuUsage > 80).length}` },
                ].map(({ label, value }) => (
                  <div key={label} className="flex flex-col items-center gap-0.5">
                    <span className={cn(MUTED, 'text-[9px] uppercase tracking-wider')}>{label}</span>
                    <span className={cn(BIG_VALUE, 'font-mono text-sm')}>{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Performance KPI tiles */}
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              { label: 'P99 LATENCY',        value: `${12 + (macs[0]?.cpuUsage ?? 50) % 8}ms`,                           color: 'text-brand-400' },
              { label: 'POWER EFF.',          value: `${(88 - (macs[0]?.cpuUsage ?? 50) * 0.1).toFixed(1)}%`,             color: 'text-emerald-400' },
              { label: 'CLUSTER THROUGHPUT', value: `${Math.round(scopedCameras.length * 24)}fps`,                        color: 'text-white' },
              { label: 'QUEUE DEPTH',         value: `${scopedEvents.filter(e => !e.feedback).length}`,                    color: 'text-amber-400' },
            ].map(({ label, value, color }) => (
              <div key={label} className={cn(CARD_CLASS, 'flex flex-col gap-1')}>
                <span className={SECTION_LABEL}>{label}</span>
                <span className={cn('tabular-nums font-black font-mono text-2xl', color)}>{value}</span>
              </div>
            ))}
          </div>
        </div>
        </>)}

        {reportMode === 'camera' && (<>
        {/* ── Section 5: Camera Stream Health Report ── */}
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className={SECTION_LABEL}>OBSERVATORY · STREAM DIAGNOSTICS</span>
              <h2 className="mt-0.5 text-base font-bold text-gray-900 dark:text-white">Camera Stream Health Report</h2>
            </div>
            <span className={cn(MUTED, 'font-mono text-xs')}>
              {scopedCameras.filter(c => c.status === 'online').length}/{scopedCameras.length} STREAMS STABLE
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* Stability Matrix */}
            <div className={cn(CARD_CLASS, '!p-0 overflow-hidden lg:col-span-2')}>
              <div className="border-b border-gray-100 px-4 py-3 dark:border-[#1e2130]">
                <span className={SECTION_LABEL}>STABILITY MATRIX</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 dark:border-[#1e2130]">
                      {['CAMERA ID', 'RES / FPS', 'JITTER', 'LOSS', 'STATUS'].map(h => (
                        <th key={h} className={cn(SECTION_LABEL, 'px-4 py-2 text-left')} style={{ display: 'table-cell' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 dark:divide-[#1e2130]">
                    {scopedCameras.slice(0, 8).map(cam => {
                      const isOffline  = cam.status === 'offline'
                      const isDegraded = !isOffline && cam.status !== 'online'
                      const statusCls  = isOffline
                        ? 'bg-red-500/10 text-red-400'
                        : isDegraded
                        ? 'bg-amber-500/10 text-amber-400'
                        : 'bg-emerald-500/10 text-emerald-400'
                      const statusLabel = isOffline ? 'OFFLINE' : isDegraded ? 'DEGRADED' : 'STABLE'
                      const seed = cam.id.charCodeAt(cam.id.length - 1)
                      return (
                        <tr key={cam.id} className="cursor-default transition-colors hover:bg-gray-50 dark:hover:bg-[#0d0f14]/60">
                          <td className="px-4 py-2.5 font-mono font-medium text-gray-800 dark:text-gray-200">{cam.name}</td>
                          <td className="px-4 py-2.5 font-mono text-gray-500">1080p / {25 + (seed % 6)}fps</td>
                          <td className="px-4 py-2.5 font-mono text-gray-500">{(2 + seed % 8).toFixed(1)}ms</td>
                          <td className="px-4 py-2.5 font-mono text-gray-500">{(seed % 3).toFixed(2)}%</td>
                          <td className="px-4 py-2.5">
                            <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-bold', statusCls)}>
                              {statusLabel}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Detection Quality Audit */}
            <div className={cn(CARD_CLASS, 'flex flex-col gap-3')}>
              <span className={SECTION_LABEL}>DETECTION QUALITY AUDIT</span>
              <div className="flex flex-col gap-3">
                {[
                  { label: 'Precision Score', value: precisionRaw, barCls: 'bg-brand-500', textCls: 'text-brand-400' },
                  { label: 'Recall Score',    value: recallRaw,    barCls: 'bg-emerald-500', textCls: 'text-emerald-400' },
                ].map(({ label, value, barCls, textCls }) => (
                  <div key={label}>
                    <div className="mb-1 flex items-center justify-between">
                      <span className={cn(MUTED, 'text-xs')}>{label}</span>
                      <span className={cn('font-mono text-sm font-bold', textCls)}>{(value * 100).toFixed(1)}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-gray-100 dark:bg-gray-800">
                      <div className={cn('h-full rounded-full', barCls)} style={{ width: `${value * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2 border-t border-gray-100 pt-3 dark:border-[#1e2130]">
                <div className="rounded-lg bg-red-50 p-2 text-center dark:bg-red-900/10">
                  <p className={cn(MUTED, 'mb-1 text-[9px] uppercase tracking-wider')}>False Pos.</p>
                  <p className="font-mono text-sm font-black text-red-500">
                    {Math.round(totalDetections * 0.012).toLocaleString()}
                  </p>
                </div>
                <div className="rounded-lg bg-amber-50 p-2 text-center dark:bg-amber-900/10">
                  <p className={cn(MUTED, 'mb-1 text-[9px] uppercase tracking-wider')}>False Neg.</p>
                  <p className="font-mono text-sm font-black text-amber-500">
                    {Math.round(totalDetections * 0.008).toLocaleString()}
                  </p>
                </div>
              </div>
              <button
                onClick={() => navigate('/app/ai/testbench')}
                className="w-full cursor-pointer rounded-lg border border-gray-200 bg-white py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 dark:border-[#1e2130] dark:bg-[#13151c] dark:text-gray-200 dark:hover:bg-[#0d0f14]"
              >
                Deep Audit Analysis →
              </button>
            </div>
          </div>

          {/* Critical Events Timeline */}
          <div className={cn(CARD_CLASS, 'mt-4')}>
            <div className="mb-3 flex items-center justify-between">
              <span className={SECTION_LABEL}>CRITICAL EVENTS TIMELINE</span>
              <span className={cn(MUTED, 'font-mono text-xs')}>
                {Math.min(scopedAlertsBase.filter(a => a.severity === 'critical').length, 6)} EVENTS
              </span>
            </div>
            <div className="flex gap-6 overflow-x-auto pb-1">
              {scopedAlertsBase.filter(a => a.severity === 'critical').slice(0, 6).map(alert => (
                <div key={alert.id} className="flex min-w-[150px] shrink-0 flex-col gap-1">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-red-500" />
                    <span className="font-mono text-[9px] text-gray-400">{format(alert.timestamp, 'MMM d HH:mm')}</span>
                  </div>
                  <p className="truncate text-xs font-semibold text-gray-800 dark:text-gray-200">{alert.title}</p>
                  <p className={cn(MUTED, 'truncate text-[10px]')}>{alert.cameraName ?? 'Unknown camera'}</p>
                </div>
              ))}
              {scopedAlertsBase.filter(a => a.severity === 'critical').length === 0 && (
                <p className={cn(MUTED, 'text-sm')}>No critical events in selected window.</p>
              )}
            </div>
          </div>
        </div>

        {/* ── Bottom Stats Bar ── */}
        <div className={cn(CARD_CLASS, 'flex flex-wrap items-center justify-between gap-4')}>
          <div className="flex flex-wrap gap-6">
            {[
              { label: 'AVG CLUSTER LATENCY', value: `${12 + (macs[0]?.cpuUsage ?? 50) % 8}ms`,        color: 'text-brand-400' },
              { label: 'OPS COST / NODE',      value: `$${(0.12 + macs.length * 0.02).toFixed(2)}/hr`,  color: 'text-white' },
              { label: 'DATA INGESTION (24H)', value: dailyFramesLabel,                                  color: 'text-emerald-400' },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex flex-col gap-0.5">
                <span className={SECTION_LABEL}>{label}</span>
                <span className={cn('tabular-nums font-black font-mono text-lg', color)}>{value}</span>
              </div>
            ))}
          </div>
          <button
            onClick={exportCsv}
            className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 dark:border-[#1e2130] dark:bg-[#13151c] dark:text-gray-200 dark:hover:bg-[#0d0f14]"
          >
            <Download size={13} />
            Download Audit Logs
          </button>
        </div>
        </>)}

        {/* ── Preserved hidden data computations (keep for downstream use) ── */}
        <div className="hidden">
          {JSON.stringify({ byType, byZone, alertsByBranch, trendChartData, regionSummary, onlineMacs, offlineMacs, activeAlerts, onlineCameras, openIncidents, todayEvents: todayEvents.length, avgResponseMin, complianceTone: complianceTone(compliance) })}
        </div>
      </div>
    </div>
  )
}

// ── Sub-tables ────────────────────────────────────────────────────────────────

interface RegionRow {
  region: Region; branches: number; macs: number; onlineMacs: number; activeAlerts: number; compliance: number
}
const RegionTable = ({ data }: { data: RegionRow[] }) => (
  <Card>
    <CardHeader><CardTitle>Regions</CardTitle></CardHeader>
    <CardBody className="!p-0">
      <div className="hidden grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr_auto] gap-3 px-5 py-2 text-[11px] font-semibold uppercase tracking-wider text-gray-500 md:grid">
        <span>Region</span><span>Branches</span><span>Macs</span><span>Online</span><span>Alerts</span><span>Compliance</span><span />
      </div>
      <ul className="divide-y divide-gray-100 dark:divide-gray-800">
        {data.map(r => (
          <li key={r.region.id}>
            <Link
              to="/app/macs"
              className="grid grid-cols-2 items-center gap-3 px-5 py-3 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 md:grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr_auto]"
            >
              <div className="col-span-2 font-medium text-gray-900 dark:text-gray-50 md:col-span-1">{r.region.name}</div>
              <div className="text-gray-700 dark:text-gray-300">{r.branches}</div>
              <div className="text-gray-700 dark:text-gray-300">{r.macs}</div>
              <div className={cn('font-medium', r.onlineMacs === r.macs ? 'text-emerald-600' : 'text-amber-600')}>{r.onlineMacs}/{r.macs}</div>
              <div className={cn('font-medium', r.activeAlerts === 0 ? 'text-emerald-600' : 'text-red-600')}>{r.activeAlerts}</div>
              <div className={cn('font-medium', r.compliance >= 90 ? 'text-emerald-600' : r.compliance >= 70 ? 'text-amber-600' : 'text-red-600')}>{r.compliance}%</div>
              <ChevronRight size={14} className="hidden text-gray-300 md:block" />
            </Link>
          </li>
        ))}
      </ul>
    </CardBody>
  </Card>
)

interface BranchSummaryRow {
  branch: Branch; macs: number; onlineMacs: number; cameras: number; activeAlerts: number; compliance: number
}
const BranchSummaryTable = ({ data }: { data: BranchSummaryRow[] }) => (
  <Card>
    <CardHeader><CardTitle>Branches</CardTitle></CardHeader>
    <CardBody className="!p-0">
      <div className="hidden grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr_auto] gap-3 px-5 py-2 text-[11px] font-semibold uppercase tracking-wider text-gray-500 md:grid">
        <span>Branch</span><span>Macs</span><span>Online</span><span>Cameras</span><span>Alerts</span><span>Compliance</span><span />
      </div>
      <ul className="divide-y divide-gray-100 dark:divide-gray-800">
        {data.map(r => (
          <li key={r.branch.id}>
            <Link
              to="/app/macs"
              className="grid grid-cols-2 items-center gap-3 px-5 py-3 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 md:grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr_auto]"
            >
              <div className="col-span-2 font-medium text-gray-900 dark:text-gray-50 md:col-span-1">{r.branch.name}</div>
              <div className="text-gray-700 dark:text-gray-300">{r.macs}</div>
              <div className={cn('font-medium', r.onlineMacs === r.macs ? 'text-emerald-600' : 'text-amber-600')}>{r.onlineMacs}/{r.macs}</div>
              <div className="text-gray-700 dark:text-gray-300">{r.cameras}</div>
              <div className={cn('font-medium', r.activeAlerts === 0 ? 'text-emerald-600' : 'text-red-600')}>{r.activeAlerts}</div>
              <div className={cn('font-medium', r.compliance >= 90 ? 'text-emerald-600' : r.compliance >= 70 ? 'text-amber-600' : 'text-red-600')}>{r.compliance}%</div>
              <ChevronRight size={14} className="hidden text-gray-300 md:block" />
            </Link>
          </li>
        ))}
      </ul>
    </CardBody>
  </Card>
)

// Suppress unused variable warnings for preserved sub-table components
void RegionTable
void BranchSummaryTable
