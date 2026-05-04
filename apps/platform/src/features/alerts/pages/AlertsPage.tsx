import { useState, useMemo, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Camera as CameraIcon, MapPin, CheckCircle2, CheckCheck,
  ExternalLink, ShieldAlert, Filter, ChevronLeft, X, Store,
  Clock, Flag,
} from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { cn } from '@/lib/cn'
import { ALERT_ICONS, SEVERITY_META, alertCta } from '@/lib/alerts.helpers'
import { useAlertsStore } from '@/stores/alerts.store'
import { useAuthStore } from '@/stores/user-auth.store'
import { useHierarchyStore } from '@/stores/hierarchy.store'
import { useRoleScope } from '@/hooks/useRoleScope'
import { useCamerasStore } from '@/stores/cameras.store'
import { can } from '@/lib/roleGuard'
import type { Alert, AlertSeverity, AlertType } from '@/types'

// ─── Constants ────────────────────────────────────────────────────────────────

const shortId = (id: string) => '#' + id.slice(-6).toUpperCase()
const mockConfidence = (a: Alert) => 65 + (a.id.charCodeAt(a.id.length - 1) % 33)

type StatusFilter = 'active' | 'acknowledged' | 'resolved' | ''

const SEV: Record<AlertSeverity, { label: string; pill: string; pillDark: string; border: string; title: string; hex: string }> = {
  critical: { label: 'CRITICAL', pill: 'bg-red-500 text-white',    pillDark: '', border: 'border-l-red-500',    title: 'text-red-700 dark:text-red-400',    hex: '#EF4444' },
  warning:  { label: 'WARNING',  pill: 'bg-amber-400 text-white',  pillDark: '', border: 'border-l-amber-500',  title: 'text-amber-700 dark:text-amber-400', hex: '#F59E0B' },
  info:     { label: 'INFO',     pill: 'bg-blue-500 text-white',   pillDark: '', border: 'border-l-blue-500',   title: 'text-blue-700 dark:text-blue-400',   hex: '#3B82F6' },
}

const TYPE_COLOR: Record<string, string> = {
  ppe_violation:'#F59E0B', zone_intrusion:'#EF4444', camera_offline:'#6B7280',
  camera_stream_degraded:'#F59E0B', loitering:'#EAB308', fire_smoke:'#EF4444',
  crowd_density:'#3B82F6', vehicle_detected:'#6366F1', fall_detected:'#EF4444',
  perimeter_breach:'#A855F7', tailgating:'#F97316', wrong_direction:'#EF4444', manual_sos:'#DC2626',
}

const TYPE_LABEL: Record<string, string> = {
  ppe_violation:'PPE Violation', zone_intrusion:'Zone Intrusion', camera_offline:'Camera Offline',
  camera_stream_degraded:'Stream Degraded', loitering:'Loitering', fire_smoke:'Fire / Smoke',
  crowd_density:'Crowd Density', vehicle_detected:'Vehicle Detected', fall_detected:'Fall Detected',
  perimeter_breach:'Perimeter Breach', tailgating:'Tailgating', wrong_direction:'Wrong Direction',
  manual_sos:'Manual SOS',
}

const ALERT_TYPE_OPTIONS: { value: AlertType; label: string }[] = [
  { value: 'ppe_violation',          label: 'PPE Violation' },
  { value: 'zone_intrusion',         label: 'Zone Intrusion' },
  { value: 'camera_offline',         label: 'Camera Offline' },
  { value: 'camera_stream_degraded', label: 'Stream Degraded' },
  { value: 'loitering',              label: 'Loitering' },
  { value: 'fire_smoke',             label: 'Fire / Smoke' },
  { value: 'crowd_density',          label: 'Crowd Density' },
  { value: 'vehicle_detected',       label: 'Vehicle Detected' },
  { value: 'fall_detected',          label: 'Fall Detected' },
  { value: 'perimeter_breach',       label: 'Perimeter Breach' },
  { value: 'tailgating',             label: 'Tailgating' },
  { value: 'wrong_direction',        label: 'Wrong Direction' },
  { value: 'manual_sos',             label: 'Manual SOS' },
]

const STATUS_STYLE: Record<string, string> = {
  active:       'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400',
  acknowledged: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400',
  resolved:     'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400',
}

// ─── Deterministic bbox ───────────────────────────────────────────────────────

function bboxFor(alertId: string) {
  const h  = alertId.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  const bw = 22 + (h % 30); const bh = 22 + ((h * 7) % 25)
  return { x: 8 + ((h * 3) % (84 - bw)), y: 10 + ((h * 11) % (72 - bh)), w: bw, h: bh }
}

// ─── CCTV thumbnail ───────────────────────────────────────────────────────────

function GalleryThumb({ alert }: { alert: Alert }) {
  const color = TYPE_COLOR[alert.type] ?? SEV[alert.severity].hex
  const label = (TYPE_LABEL[alert.type] ?? alert.type).toUpperCase()
  const { x, y, w, h } = bboxFor(alert.id)
  const ts = format(alert.timestamp, 'hh:mm a')
  const corners: React.CSSProperties[] = [
    { top:-1, left:-1,  borderTop:`2px solid ${color}`, borderLeft:`2px solid ${color}` },
    { top:-1, right:-1, borderTop:`2px solid ${color}`, borderRight:`2px solid ${color}` },
    { bottom:-1, left:-1,  borderBottom:`2px solid ${color}`, borderLeft:`2px solid ${color}` },
    { bottom:-1, right:-1, borderBottom:`2px solid ${color}`, borderRight:`2px solid ${color}` },
  ]
  return (
    <div className="relative aspect-video overflow-hidden bg-[#07080c] select-none">
      <div className="absolute inset-0 pointer-events-none z-10"
        style={{ backgroundImage:'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,.14) 2px,rgba(0,0,0,.14) 3px)' }}
      />
      <div className="absolute inset-0 pointer-events-none"
        style={{ background:`radial-gradient(ellipse 55% 45% at ${x+w/2}% ${y+h/2}%, ${color}2e 0%, transparent 70%)` }}
      />
      <div className="absolute pointer-events-none"
        style={{ left:`${x}%`, top:`${y}%`, width:`${w}%`, height:`${h}%`, border:`1.5px dashed ${color}bb` }}
      >
        {corners.map((s,i) => <div key={i} className="absolute w-2 h-2" style={{ position:'absolute',...s }} />)}
        <div className="absolute -top-4 left-0 px-1 text-[8px] font-mono font-bold whitespace-nowrap leading-4"
          style={{ background:color, color:'#fff' }}
        >{label}</div>
      </div>
      {/* LIVE/REC */}
      <div className="absolute top-1.5 left-1.5 flex items-center gap-1 z-20">
        <span className={cn('h-1.5 w-1.5 rounded-full', alert.status==='active' ? 'bg-red-500 animate-pulse':'bg-gray-500')} />
        <span className="text-[8px] font-mono font-bold text-white/70 tracking-wider">
          {alert.status==='active' ? 'LIVE':'REC'}
        </span>
      </div>
      {alert.cameraName && (
        <div className="absolute bottom-1 left-1.5 z-20 font-mono text-[7px] text-white/35">
          {alert.cameraName.slice(0,14).toUpperCase()}
        </div>
      )}
      <div className="absolute bottom-1 right-1.5 z-20 font-mono text-[7px] text-white/35">{ts}</div>
    </div>
  )
}

// ─── Gallery card — matches reference layout ───────────────────────────────────

function GalleryCard({
  alert, selected, onSelect, branches,
}: {
  alert: Alert
  selected: boolean
  onSelect: () => void
  branches: { id: string; name: string }[]
}) {
  const cfg    = SEV[alert.severity]
  const color  = TYPE_COLOR[alert.type] ?? cfg.hex
  const branch = branches.find(b => b.id === alert.branchId)
  const ts     = format(alert.timestamp, 'hh:mm a')

  return (
    <button
      onClick={onSelect}
      className={cn(
        'w-full text-left overflow-hidden rounded-xl border border-l-2 cursor-pointer transition-all bg-white dark:bg-gray-900',
        selected
          ? 'ring-2 ring-brand-500 border-brand-300 dark:border-brand-700'
          : 'border-gray-200 dark:border-gray-800 hover:shadow-lg hover:border-gray-300 dark:hover:border-gray-600',
      )}
      style={{ borderLeftColor: color }}
    >
      <GalleryThumb alert={alert} />

      <div className="px-3 pt-2 pb-2.5">
        {/* Title + status */}
        <div className="flex items-start justify-between gap-1.5 mb-2">
          <p className="text-xs font-extrabold uppercase leading-tight text-gray-900 dark:text-gray-50 line-clamp-2">
            {TYPE_LABEL[alert.type] ?? alert.title}
          </p>
          <span className={cn(
            'shrink-0 rounded-full px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide whitespace-nowrap',
            STATUS_STYLE[alert.status],
          )}>
            {alert.status}
          </span>
        </div>

        {/* Metadata rows — Camera / Zone / Store / Time */}
        <div className="space-y-1 mb-2">
          {alert.cameraName && (
            <div className="flex items-center gap-1.5 text-[10px] text-gray-600 dark:text-gray-400">
              <CameraIcon size={9} className="shrink-0 text-gray-400" />
              <span className="font-medium text-gray-500 dark:text-gray-500 shrink-0">Camera:</span>
              <span className="truncate font-mono">{alert.cameraName}</span>
            </div>
          )}
          {alert.zoneName && (
            <div className="flex items-center gap-1.5 text-[10px] text-gray-600 dark:text-gray-400">
              <MapPin size={9} className="shrink-0 text-gray-400" />
              <span className="font-medium text-gray-500 dark:text-gray-500 shrink-0">Zone:</span>
              <span className="truncate">{alert.zoneName}</span>
            </div>
          )}
          {branch && (
            <div className="flex items-center gap-1.5 text-[10px] text-gray-600 dark:text-gray-400">
              <Store size={9} className="shrink-0 text-gray-400" />
              <span className="font-medium text-gray-500 dark:text-gray-500 shrink-0">Store:</span>
              <span className="truncate">{branch.name}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5 text-[10px] text-gray-600 dark:text-gray-400">
            <Clock size={9} className="shrink-0 text-gray-400" />
            <span className="font-mono">{ts}</span>
          </div>
        </div>

        {/* Severity badge */}
        <span className={cn('inline-block rounded px-2 py-0.5 text-[9px] font-extrabold tracking-widest', cfg.pill)}>
          {cfg.label}
        </span>
      </div>
    </button>
  )
}

// ─── Camera placeholder ───────────────────────────────────────────────────────

const CameraPlaceholder = ({ alert }: { alert: Alert }) => {
  const Icon    = ALERT_ICONS[alert.type]
  const meta    = SEVERITY_META[alert.severity]
  const bboxClr = alert.severity === 'critical' ? '#EF4444' : '#F59E0B'
  return (
    <div className="relative overflow-hidden rounded-xl bg-gray-950" style={{ aspectRatio:'16/9' }}>
      <div className="absolute inset-0 bg-gradient-to-br from-gray-800 via-gray-900 to-gray-950" />
      <div className="absolute inset-0 opacity-[0.07]"
        style={{ backgroundImage:'linear-gradient(to right,#6366f1 1px,transparent 1px),linear-gradient(to bottom,#6366f1 1px,transparent 1px)', backgroundSize:'36px 36px' }}
      />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
        <div className={cn('flex h-12 w-12 items-center justify-center rounded-full', meta.bgClass)}>
          <Icon size={22} className={meta.iconClass} />
        </div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-gray-500">
          {alert.cameraName ?? 'Camera feed unavailable'}
        </p>
      </div>
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 16 9" preserveAspectRatio="none">
        <rect x="4.5" y="1.8" width="3.5" height="4.8" fill="none" stroke={bboxClr} strokeWidth="0.07" />
        <rect x="4.5" y="1.4" width="3.5" height="0.5" fill={bboxClr} fillOpacity="0.85" rx="0.05" />
        <text x="4.65" y="1.78" fontSize="0.28" fill="white" fontFamily="monospace" fontWeight="bold">
          {meta.label.toUpperCase()} DETECTED
        </text>
      </svg>
      <div className="absolute right-3 top-3 flex items-center gap-1 rounded bg-red-600 px-2 py-0.5">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
        <span className="text-[9px] font-extrabold tracking-wider text-white">REC 4K</span>
      </div>
      <div className="absolute bottom-3 left-3 rounded bg-black/60 px-2 py-1 backdrop-blur-sm">
        <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-white">
          {alert.zoneName ? `LIVE FEED | ${alert.zoneName}` : 'NO LIVE FEED'}
        </p>
      </div>
    </div>
  )
}

const MetaCell = ({ label, value, accent }: { label: string; value: string; accent?: boolean }) => (
  <div className={cn('rounded-lg px-3 py-2.5', accent ? 'bg-red-50 dark:bg-red-500/10' : 'bg-gray-50 dark:bg-gray-800')}>
    <p className={cn('text-[10px] font-bold uppercase tracking-wider', accent ? 'text-red-500':'text-gray-400')}>{label}</p>
    <p className={cn('mt-0.5 text-xs font-semibold', accent ? 'text-red-700 dark:text-red-400':'text-gray-900 dark:text-gray-50')}>{value}</p>
  </div>
)

// ─── Detail slide-over ────────────────────────────────────────────────────────

interface DetailProps {
  alert: Alert
  canAct: boolean
  userId?: string
  branches: { id: string; name: string }[]
  onAcknowledge: () => void
  onResolve: () => void
  onClose: () => void
}

const AlertDetailPanel = ({ alert, canAct, branches, onAcknowledge, onResolve, onClose }: DetailProps) => {
  const cfg        = SEV[alert.severity]
  const cta        = alertCta(alert)
  const confidence = mockConfidence(alert)
  const branch     = branches.find(b => b.id === alert.branchId)

  // close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  const auditEntries = [
    { time: alert.timestamp,                             actor:'SYSTEM',                        msg:`Alert generated via AI Engine (Rule: ${alert.type})` },
    { time: new Date(alert.timestamp.getTime()+4000),   actor:'SYSTEM',                        msg:`Notification dispatched. AI confidence: ${confidence}%.` },
    ...(alert.acknowledgedAt ? [{ time:alert.acknowledgedAt, actor:alert.acknowledgedBy??'OPERATOR', msg:'Alert acknowledged. Reviewing visual telemetry.' }] : []),
    ...(alert.resolvedAt     ? [{ time:alert.resolvedAt,     actor:'OPERATOR',                  msg:'Alert resolved and closed.' }] : []),
  ]

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]" onClick={onClose} />

      {/* Slide-over panel */}
      <div className="fixed right-0 top-0 bottom-0 z-50 flex w-full max-w-md flex-col bg-white dark:bg-gray-900 shadow-2xl overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 px-4 py-3 shrink-0">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-gray-400">Alert Detail</p>
          <button onClick={onClose} className="cursor-pointer flex h-7 w-7 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <X size={15} />
          </button>
        </div>

        <div className="p-4 pb-3">
          <CameraPlaceholder alert={alert} />
        </div>

        <div className="flex flex-col gap-4 px-4 pb-8">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400">Protocol Triage</p>
            <h2 className={cn('mt-1 text-base font-extrabold uppercase leading-tight tracking-wide', cfg.title)}>
              {alert.title}
            </h2>
            <p className="mt-1 font-mono text-[10px] text-gray-400">
              {shortId(alert.id)} · {format(alert.timestamp, 'HH:mm:ss')} UTC
            </p>
          </div>

          <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
            {alert.description ?? alert.message}
          </p>

          <div className="grid grid-cols-2 gap-2">
            {alert.cameraName && <MetaCell label="Camera"       value={alert.cameraName} />}
            {alert.zoneName   && <MetaCell label="Zone"         value={alert.zoneName} />}
            {branch           && <MetaCell label="Store"        value={branch.name} />}
            <div className="rounded-lg bg-emerald-50 px-3 py-2.5 dark:bg-emerald-500/10">
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">AI Confidence</p>
              <p className="mt-0.5 text-sm font-extrabold text-emerald-700 dark:text-emerald-300">{confidence}%</p>
            </div>
            <MetaCell label="Severity" value={SEV[alert.severity].label} accent={alert.severity==='critical'} />
          </div>

          {canAct && alert.status !== 'resolved' && (
            <div className="flex gap-2">
              {alert.status === 'active' && (
                <button onClick={onAcknowledge} className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2.5 text-[10px] font-extrabold uppercase tracking-widest text-white transition-colors hover:bg-amber-600">
                  <CheckCheck size={13} /> Acknowledge
                </button>
              )}
              <button onClick={onResolve} className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-brand-600 px-3 py-2.5 text-[10px] font-extrabold uppercase tracking-widest text-white transition-colors hover:bg-brand-700">
                <CheckCircle2 size={13} /> Resolve
              </button>
              <Link to={cta.path} className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-[10px] font-extrabold uppercase tracking-widest text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
                <ExternalLink size={13} /> {cta.label}
              </Link>
            </div>
          )}

          {alert.status === 'resolved' && (
            <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-3 dark:bg-emerald-500/10">
              <CheckCircle2 size={14} className="text-emerald-600 dark:text-emerald-400" />
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                Resolved {alert.resolvedAt ? format(alert.resolvedAt, 'hh:mm a · dd/MM/yyyy') : ''}
              </p>
            </div>
          )}

          {/* Report Incident */}
          <div className="rounded-xl border border-orange-200 dark:border-orange-900/60 bg-orange-50 dark:bg-orange-950/30 px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400 mb-2">
              Escalate to Incident
            </p>
            <p className="text-xs text-orange-700/70 dark:text-orange-400/60 mb-3 leading-relaxed">
              If this alert requires investigation or team response, report it as a formal incident.
            </p>
            <Link
              to={`/app/incidents?alertId=${alert.id}&type=${alert.type}&cameraId=${alert.cameraId ?? ''}&branchId=${alert.branchId ?? ''}`}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-orange-500 hover:bg-orange-600 px-3 py-2.5 text-[10px] font-extrabold uppercase tracking-widest text-white transition-colors"
            >
              <Flag size={13} /> Report Incident
            </Link>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-gray-400">Audit Trail</p>
              <span className="font-mono text-[10px] text-gray-300 dark:text-gray-700">{shortId(alert.id)}</span>
            </div>
            <div className="space-y-3 border-l-2 border-gray-100 pl-3.5 dark:border-gray-800">
              {auditEntries.map((entry, i) => (
                <div key={i} className="relative">
                  <div className="absolute -left-[19px] mt-0.5 h-2 w-2 rounded-full bg-gray-300 dark:bg-gray-700" />
                  <p className="font-mono text-[10px] text-gray-400">{format(entry.time, 'HH:mm:ss')}</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-gray-600 dark:text-gray-400">
                    <span className="font-bold text-gray-800 dark:text-gray-200">{entry.actor}: </span>
                    {entry.msg}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

// ─── Filter select ────────────────────────────────────────────────────────────

const FilterSelect = ({ label, value, onChange, options }: {
  label: string; value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
}) => (
  <div className="flex flex-col gap-1 min-w-0">
    <label className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">{label}</label>
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-2.5 py-1.5 text-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer"
    >
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </div>
)

// ─── Main page ────────────────────────────────────────────────────────────────

export const AlertsPage = () => {
  const userId       = useAuthStore(s => s.user?.id)
  const role         = useAuthStore(s => s.user?.role)
  const alerts       = useAlertsStore(s => s.alerts)
  const acknowledge  = useAlertsStore(s => s.acknowledge)
  const resolve      = useAlertsStore(s => s.resolve)
  const { filterAlerts, branches } = useRoleScope()
  const cameras      = useCamerasStore(s => s.cameras)
  const scopedAlerts = filterAlerts(alerts)
  const canAct       = can(role, 'ack_alerts')

  const [storeFilter,    setStoreFilter]    = useState('')
  const [zoneFilter,     setZoneFilter]     = useState('')
  const [cameraFilter,   setCameraFilter]   = useState('')
  const [typeFilter,     setTypeFilter]     = useState('')
  const [severityFilter, setSeverityFilter] = useState('')
  const [statusFilter,   setStatusFilter]   = useState<StatusFilter>('active')
  const [dateFrom,       setDateFrom]       = useState('')
  const [dateTo,         setDateTo]         = useState('')
  const [selectedId,     setSelectedId]     = useState<string | null>(null)

  const zoneOptions = useMemo(() => {
    const names = [...new Set(scopedAlerts.map(a => a.zoneName).filter(Boolean) as string[])]
    return [{ value:'', label:'All Zones' }, ...names.map(n => ({ value:n, label:n }))]
  }, [scopedAlerts])

  const cameraOptions = useMemo(() => {
    const scoped = cameras.filter(c => !storeFilter || c.branchId === storeFilter)
    return [{ value:'', label:'All Cameras' }, ...scoped.map(c => ({ value:c.id, label:c.name }))]
  }, [cameras, storeFilter])

  const filtered = useMemo(() => {
    let r = [...scopedAlerts]
    if (statusFilter)   r = r.filter(a => a.status === statusFilter)
    if (storeFilter)    r = r.filter(a => a.branchId === storeFilter)
    if (zoneFilter)     r = r.filter(a => a.zoneName === zoneFilter)
    if (cameraFilter)   r = r.filter(a => a.cameraId === cameraFilter)
    if (typeFilter)     r = r.filter(a => a.type === typeFilter)
    if (severityFilter) r = r.filter(a => a.severity === severityFilter)
    if (dateFrom) { const from = new Date(dateFrom).getTime(); r = r.filter(a => new Date(a.timestamp).getTime() >= from) }
    if (dateTo)   { const to   = new Date(dateTo+'T23:59:59').getTime(); r = r.filter(a => new Date(a.timestamp).getTime() <= to) }
    return r.sort((a, b) => {
      const ord = { critical:0, warning:1, info:2 }
      const s = ord[a.severity] - ord[b.severity]
      return s !== 0 ? s : b.timestamp.getTime() - a.timestamp.getTime()
    })
  }, [scopedAlerts, statusFilter, storeFilter, zoneFilter, cameraFilter, typeFilter, severityFilter, dateFrom, dateTo])

  const hasFilters = !!(storeFilter || zoneFilter || cameraFilter || typeFilter || severityFilter || dateFrom || dateTo || statusFilter !== 'active')

  const resetFilters = () => {
    setStoreFilter(''); setZoneFilter(''); setCameraFilter('')
    setTypeFilter(''); setSeverityFilter(''); setStatusFilter('active')
    setDateFrom(''); setDateTo('')
  }

  const selectedAlert = useMemo(
    () => scopedAlerts.find(a => a.id === selectedId) ?? null,
    [scopedAlerts, selectedId],
  )

  const handleAcknowledge = () => { if (!selectedAlert) return; acknowledge(selectedAlert.id, userId); toast.success('Alert acknowledged') }
  const handleResolve     = () => { if (!selectedAlert) return; resolve(selectedAlert.id); toast.success('Alert resolved') }

  return (
    <div className="flex h-full flex-col overflow-hidden">

      {/* ── Filter bar ── */}
      <div className="shrink-0 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-3 md:px-6">
        <div className="flex items-center gap-2 mb-3">
          <Filter size={13} className="text-gray-400" />
          <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">Filter Alerts</span>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4 lg:grid-cols-8">
          <FilterSelect label="Store"      value={storeFilter}    onChange={v => { setStoreFilter(v); setCameraFilter('') }}
            options={[{ value:'', label:'All Stores' }, ...branches.map(b => ({ value:b.id, label:b.name }))]}
          />
          <FilterSelect label="Zone"       value={zoneFilter}     onChange={setZoneFilter}     options={zoneOptions} />
          <FilterSelect label="Camera"     value={cameraFilter}   onChange={setCameraFilter}   options={cameraOptions} />
          <FilterSelect label="Alert Type" value={typeFilter}     onChange={setTypeFilter}
            options={[{ value:'', label:'All Types' }, ...ALERT_TYPE_OPTIONS]}
          />
          <FilterSelect label="Severity"   value={severityFilter} onChange={setSeverityFilter}
            options={[{ value:'', label:'All Severities' }, { value:'critical', label:'Critical' }, { value:'warning', label:'Warning' }, { value:'info', label:'Info' }]}
          />
          <FilterSelect label="Status"     value={statusFilter}   onChange={v => setStatusFilter(v as StatusFilter)}
            options={[{ value:'', label:'All Statuses' }, { value:'active', label:'Active' }, { value:'acknowledged', label:'Acknowledged' }, { value:'resolved', label:'Resolved' }]}
          />

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">Start Date</label>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
              className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-2.5 py-1.5 text-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">End Date</label>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
              className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-2.5 py-1.5 text-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-gray-500">
            <span className="font-semibold text-gray-900 dark:text-gray-50">{filtered.length}</span>
            {' / '}{scopedAlerts.length} alerts
          </span>
          {hasFilters && (
            <button onClick={resetFilters}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 dark:border-gray-700 px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <X size={12} /> Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* ── Gallery heading ── */}
      <div className="shrink-0 flex items-center justify-between px-4 py-2.5 md:px-6 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/60">
        <div className="flex items-center gap-2">
          <ShieldAlert size={14} className="text-brand-500" />
          <span className="text-xs font-bold text-gray-700 dark:text-gray-200">Alert Gallery</span>
        </div>
        <span className="text-xs font-semibold text-brand-600 dark:text-brand-400">
          {filtered.length} / {scopedAlerts.length}
        </span>
      </div>

      {/* ── Full-width gallery grid ── */}
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 p-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
              <ShieldAlert size={22} className="text-gray-400" />
            </div>
            <p className="text-sm text-gray-500">No alerts match your filters</p>
            <button onClick={resetFilters} className="cursor-pointer text-xs text-brand-600 hover:underline">Clear filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 md:p-6">
            {filtered.map(alert => (
              <GalleryCard
                key={alert.id}
                alert={alert}
                selected={selectedAlert?.id === alert.id}
                onSelect={() => setSelectedId(prev => prev === alert.id ? null : alert.id)}
                branches={branches}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Detail slide-over ── */}
      {selectedAlert && (
        <AlertDetailPanel
          alert={selectedAlert}
          canAct={canAct}
          userId={userId}
          branches={branches}
          onAcknowledge={handleAcknowledge}
          onResolve={handleResolve}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  )
}
