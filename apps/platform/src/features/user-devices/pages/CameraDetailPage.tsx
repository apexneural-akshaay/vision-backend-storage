import { useParams, useNavigate, Link } from 'react-router-dom'
import { useMemo, useState } from 'react'
import {
  ArrowLeft, MapPin, Video, Trash2, Pencil, Layers, MonitorSmartphone,
  Navigation, Maximize2, Cpu, HardDrive, Activity,
  HardHat, ShieldAlert, Flame, Users, Timer, ScanLine, Car,
  PersonStanding, UserCheck, ArrowLeftRight, Hash, EyeOff,
  type LucideIcon,
} from 'lucide-react'
import { GitBranch } from 'lucide-react'
import toast from 'react-hot-toast'
import {
  Button, Card, CardBody, CardHeader, CardTitle, Badge, StatusDot, EmptyState,
} from '@/components/user-shared'
import { HierarchyBreadcrumb } from '@/components/hierarchy/HierarchyBreadcrumb'
import { CameraNameEditor } from '../components/CameraNameEditor'
import { ConfigurePipelinesDialog } from '../components/ConfigurePipelinesDialog'
import { useCamerasStore } from '@/stores/cameras.store'
import { useHierarchyStore } from '@/stores/hierarchy.store'
import { useAuthStore } from '@/stores/user-auth.store'
import { usePipelinesStore } from '@/stores/pipelines.store'
import { can } from '@/lib/roleGuard'
import { formatRelative, formatDateTime } from '@/lib/formatters'
import type { Camera } from '@/types'

// ─── Seeding ──────────────────────────────────────────────────────────────────

function lcg(seed: number) {
  let s = seed & 0x7fffffff
  return () => { s = (s * 1664525 + 1013904223) & 0x7fffffff; return s / 0x7fffffff }
}

function hashId(id: string) {
  return id.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
}

// ─── Alert constants ──────────────────────────────────────────────────────────

const ALERT_TYPE_POOL = [
  'ppe_violation', 'ppe_violation', 'ppe_violation',
  'zone_intrusion', 'zone_intrusion',
  'loitering', 'fire_smoke', 'fall_detected',
  'perimeter_breach', 'crowd_density',
  'camera_stream_degraded', 'tailgating', 'wrong_direction', 'manual_sos',
]
const SEV_POOL = ['Critical', 'High', 'High', 'Medium', 'Medium', 'Medium', 'Low']

const ALERT_LABEL: Record<string, string> = {
  ppe_violation:          'PPE Violation',
  zone_intrusion:         'Zone Intrusion',
  camera_offline:         'Camera Offline',
  camera_stream_degraded: 'Stream Degraded',
  loitering:              'Loitering',
  fire_smoke:             'Fire / Smoke',
  crowd_density:          'Crowd Density',
  vehicle_detected:       'Vehicle Detected',
  fall_detected:          'Fall Detected',
  perimeter_breach:       'Perimeter Breach',
  tailgating:             'Tailgating',
  wrong_direction:        'Wrong Direction',
  manual_sos:             'Manual SOS',
}

const ALERT_COLOR: Record<string, string> = {
  ppe_violation:          '#F59E0B',
  zone_intrusion:         '#EF4444',
  camera_offline:         '#6B7280',
  camera_stream_degraded: '#F59E0B',
  loitering:              '#EAB308',
  fire_smoke:             '#EF4444',
  crowd_density:          '#3B82F6',
  vehicle_detected:       '#6366F1',
  fall_detected:          '#EF4444',
  perimeter_breach:       '#A855F7',
  tailgating:             '#F97316',
  wrong_direction:        '#EF4444',
  manual_sos:             '#DC2626',
}

const SEV_STYLE: Record<string, { background: string; color: string }> = {
  Critical: { background: '#FEE2E2', color: '#DC2626' },
  High:     { background: '#FFEDD5', color: '#EA580C' },
  Medium:   { background: '#FEF3C7', color: '#D97706' },
  Low:      { background: '#DCFCE7', color: '#16A34A' },
}

const STATUS_STYLE: Record<string, { background: string; color: string }> = {
  active:       { background: '#FEE2E2', color: '#DC2626' },
  resolved:     { background: '#DCFCE7', color: '#16A34A' },
  acknowledged: { background: '#EFF6FF', color: '#2563EB' },
}

// ─── Gallery alert type ───────────────────────────────────────────────────────

interface GalleryAlert {
  id: string
  type: string
  severity: string
  status: string
  timestamp: Date
  bbox: { x: number; y: number; w: number; h: number }
}

function buildCamAlerts(cameraId: string, count = 24): GalleryAlert[] {
  const seed = hashId(cameraId)
  const now  = Date.now()
  return Array.from({ length: count }, (_, i) => {
    const rng = lcg(seed + i * 137)
    const r1 = rng(); const r2 = rng(); const r3 = rng(); const r4 = rng()
    const r5 = rng(); const r6 = rng(); const r7 = rng(); const r8 = rng()
    const bw = 20 + Math.floor(r5 * 35)
    const bh = 20 + Math.floor(r6 * 30)
    return {
      id:        `cg-${cameraId}-${i}`,
      type:      ALERT_TYPE_POOL[Math.floor(r1 * ALERT_TYPE_POOL.length)],
      severity:  SEV_POOL[Math.floor(r2 * SEV_POOL.length)],
      status:    r3 < 0.3 ? 'active' : r3 < 0.7 ? 'resolved' : 'acknowledged',
      timestamp: new Date(now - Math.floor(r4 * 7 * 24 * 3600 * 1000)),
      bbox: {
        x: 5  + Math.floor(r7 * (85 - bw)),
        y: 8  + Math.floor(r8 * (75 - bh)),
        w: bw,
        h: bh,
      },
    }
  })
}

// ─── CCTV thumbnail ───────────────────────────────────────────────────────────

function GalleryThumb({ alert, cameraId }: { alert: GalleryAlert; cameraId: string }) {
  const color = ALERT_COLOR[alert.type] ?? '#6B7280'
  const label = (ALERT_LABEL[alert.type] ?? alert.type).toUpperCase()
  const { x, y, w, h } = alert.bbox
  const ts = alert.timestamp.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  const corners: React.CSSProperties[] = [
    { top: -1, left: -1, borderTop: `2px solid ${color}`, borderLeft: `2px solid ${color}` },
    { top: -1, right: -1, borderTop: `2px solid ${color}`, borderRight: `2px solid ${color}` },
    { bottom: -1, left: -1, borderBottom: `2px solid ${color}`, borderLeft: `2px solid ${color}` },
    { bottom: -1, right: -1, borderBottom: `2px solid ${color}`, borderRight: `2px solid ${color}` },
  ]
  return (
    <div className="relative aspect-video overflow-hidden bg-[#07080c] select-none">
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{ backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,.15) 2px,rgba(0,0,0,.15) 3px)' }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: `radial-gradient(ellipse 60% 50% at ${x + w / 2}% ${y + h / 2}%, ${color}30 0%, transparent 70%)` }}
      />
      <div
        className="absolute pointer-events-none"
        style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, border: `1.5px dashed ${color}bb` }}
      >
        {corners.map((s, i) => <div key={i} className="absolute w-2 h-2" style={{ position: 'absolute', ...s }} />)}
        <div
          className="absolute -top-4 left-0 px-1 text-[8px] font-mono font-bold whitespace-nowrap leading-4"
          style={{ background: color, color: '#fff' }}
        >
          {label}
        </div>
      </div>
      <div className="absolute top-1.5 left-1.5 flex items-center gap-1 z-20">
        <span className={`h-1.5 w-1.5 rounded-full ${alert.status === 'active' ? 'bg-red-500 animate-pulse' : 'bg-gray-500'}`} />
        <span className="text-[8px] font-mono font-bold text-white/70 tracking-wider">
          {alert.status === 'active' ? 'LIVE' : 'REC'}
        </span>
      </div>
      <div className="absolute bottom-1 left-1.5 z-20 font-mono text-[7px] text-white/35">
        {cameraId.slice(-6).toUpperCase()}
      </div>
      <div className="absolute bottom-1 right-1.5 z-20 font-mono text-[7px] text-white/35">{ts}</div>
    </div>
  )
}

// ─── Gallery card ─────────────────────────────────────────────────────────────

function GalleryCard({ alert, cameraId }: { alert: GalleryAlert; cameraId: string }) {
  const sev   = SEV_STYLE[alert.severity]   ?? SEV_STYLE.Medium
  const sta   = STATUS_STYLE[alert.status]  ?? STATUS_STYLE.active
  const color = ALERT_COLOR[alert.type]     ?? '#6B7280'
  return (
    <div
      className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 cursor-pointer hover:shadow-md transition-shadow"
      style={{ borderLeftColor: color, borderLeftWidth: 2 }}
    >
      <GalleryThumb alert={alert} cameraId={cameraId} />
      <div className="px-2.5 py-2">
        <div className="text-xs font-semibold text-gray-800 dark:text-gray-100 truncate mb-1.5">
          {ALERT_LABEL[alert.type] ?? alert.type}
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          <span style={{ ...sev, fontSize: 8, padding: '2px 5px', borderRadius: 10, fontWeight: 700 }}>
            {alert.severity.toUpperCase()}
          </span>
          <span style={{ ...sta, fontSize: 8, padding: '2px 5px', borderRadius: 10, fontWeight: 700 }}>
            {alert.status.toUpperCase()}
          </span>
          <span className="text-[9px] text-gray-400 font-mono ml-auto">
            {formatRelative(alert.timestamp)}
          </span>
        </div>
      </div>
    </div>
  )
}

// ─── Live feed widget (sidebar) ───────────────────────────────────────────────

function LiveFeedWidget({ camera }: { camera: Camera }) {
  const seed = hashId(camera.id) + 777
  const boxes = useMemo(() => {
    const rng   = lcg(seed)
    const count = 1 + Math.floor(rng() * 3)
    return Array.from({ length: count }, (_, i) => {
      const r = lcg(seed + i * 53)
      const type = ALERT_TYPE_POOL[Math.floor(r() * ALERT_TYPE_POOL.length)]
      const bw = 15 + Math.floor(r() * 25)
      const bh = 20 + Math.floor(r() * 25)
      return { type, color: ALERT_COLOR[type] ?? '#6B7280', x: 10 + Math.floor(r() * (80 - bw)), y: 10 + Math.floor(r() * (75 - bh)), w: bw, h: bh }
    })
  }, [seed])

  return (
    <Card>
      <div className="relative aspect-video overflow-hidden rounded-t-xl bg-gradient-to-br from-gray-900 to-gray-950">
        <div
          className="absolute inset-0 pointer-events-none z-10"
          style={{ backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(0,0,0,.06) 3px,rgba(0,0,0,.06) 4px)' }}
        />
        <div className="absolute inset-0 flex items-center justify-center text-white/20">
          <Video size={36} />
        </div>
        {camera.status !== 'offline' && boxes.map((b, i) => {
          const cs: React.CSSProperties[] = [
            { top: -1, left: -1, borderTop: `2px solid ${b.color}`, borderLeft: `2px solid ${b.color}` },
            { top: -1, right: -1, borderTop: `2px solid ${b.color}`, borderRight: `2px solid ${b.color}` },
            { bottom: -1, left: -1, borderBottom: `2px solid ${b.color}`, borderLeft: `2px solid ${b.color}` },
            { bottom: -1, right: -1, borderBottom: `2px solid ${b.color}`, borderRight: `2px solid ${b.color}` },
          ]
          return (
            <div key={i} className="absolute" style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%`, border: `1.5px solid ${b.color}99` }}>
              {cs.map((s, j) => <div key={j} className="absolute w-2 h-2" style={s} />)}
            </div>
          )
        })}
        <div className="absolute top-1.5 left-1.5 flex items-center gap-1.5 z-20">
          <Badge tone={camera.status === 'online' ? 'success' : camera.status === 'degraded' ? 'warning' : 'neutral'}>
            <StatusDot status={camera.status} />
            {camera.status}
          </Badge>
          {camera.status !== 'offline' && (
            <span className="flex items-center gap-1 rounded-full bg-red-600/90 px-1.5 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider">
              <span className="h-1 w-1 rounded-full bg-white animate-pulse" />
              Live
            </span>
          )}
        </div>
        <div className="absolute inset-x-0 bottom-0 px-2 py-1 bg-gradient-to-t from-black/60 to-transparent z-20">
          <span className="font-mono text-[8px] text-white/40">{camera.resolution} · {camera.fps}fps</span>
        </div>
        {camera.status === 'offline' && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70 z-20">
            <div className="text-center">
              <p className="text-xs font-semibold text-white">Offline</p>
              <p className="text-[10px] text-gray-400">Last seen {formatRelative(camera.lastSeen)}</p>
            </div>
          </div>
        )}
      </div>
    </Card>
  )
}

// ─── MAC metadata card ────────────────────────────────────────────────────────

function MacMetaCard({ mac, camera }: { mac: { id: string; displayName: string } | undefined; camera: Camera }) {
  const rng            = lcg(hashId(mac?.id ?? camera.id) + 42)
  const storageTotalGb = ([256, 512, 512, 1024] as const)[Math.floor(rng() * 4)]
  const storageUsedPct = 40 + Math.floor(rng() * 45)
  const cpuPct         = 15 + Math.floor(rng() * 65)
  const memPct         = 30 + Math.floor(rng() * 50)
  const cameraCount    = 2 + Math.floor(rng() * 6)
  const bar = (p: number) => p > 80 ? '#EF4444' : p > 60 ? '#F59E0B' : '#22C55E'

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <MonitorSmartphone size={14} className="mr-1.5 inline text-brand-500" />
          MAC Unit
        </CardTitle>
        {mac && (
          <Link to={`/app/macs/${mac.id}`}>
            <Button size="sm" variant="secondary">Open</Button>
          </Link>
        )}
      </CardHeader>
      <CardBody>
        <div className="mb-3 text-sm font-semibold text-gray-800 dark:text-gray-100">{mac?.displayName ?? '—'}</div>
        <div className="space-y-3">
          {[
            { icon: <HardDrive size={11} />, label: 'Storage', pct: storageUsedPct, sub: `${Math.round(storageTotalGb * storageUsedPct / 100)} / ${storageTotalGb} GB` },
            { icon: <Cpu size={11} />,       label: 'CPU',     pct: cpuPct,         sub: `${cpuPct}%` },
            { icon: <Activity size={11} />,  label: 'Memory',  pct: memPct,         sub: `${memPct}%` },
          ].map(({ icon, label, pct, sub }) => (
            <div key={label}>
              <div className="flex items-center justify-between mb-1">
                <span className="flex items-center gap-1 text-xs text-gray-500">{icon} {label}</span>
                <span className="text-xs font-mono" style={{ color: bar(pct) }}>{sub}</span>
              </div>
              <div className="h-1.5 rounded-full bg-gray-100 dark:bg-gray-800">
                <div className="h-1.5 rounded-full" style={{ width: `${pct}%`, background: bar(pct) }} />
              </div>
            </div>
          ))}
          <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800">
            <span className="text-xs text-gray-500">Cameras on unit</span>
            <span className="text-xs font-mono text-gray-700 dark:text-gray-300">{cameraCount}</span>
          </div>
        </div>
      </CardBody>
    </Card>
  )
}

// ─── Camera health card ───────────────────────────────────────────────────────

function CameraHealthCard({ camera, alertCount }: { camera: Camera; alertCount: number }) {
  const rng           = lcg(hashId(camera.id) + 999)
  const uptimePct     = parseFloat((95 + rng() * 4.9).toFixed(1))
  const degradeEvents = Math.floor(rng() * 8)
  const streamColor   =
    camera.status === 'online'   ? '#22C55E' :
    camera.status === 'degraded' ? '#F59E0B' : '#EF4444'
  const streamLabel   =
    camera.status === 'online' ? 'Good' : camera.status === 'degraded' ? 'Degraded' : 'Offline'

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <Activity size={14} className="mr-1.5 inline text-brand-500" />
          Camera Health
        </CardTitle>
      </CardHeader>
      <CardBody>
        <dl className="divide-y divide-gray-100 dark:divide-gray-800">
          <HRow label="Stream">
            <span className="flex items-center gap-1.5" style={{ color: streamColor }}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: streamColor }} />
              {streamLabel}
            </span>
          </HRow>
          <HRow label="FPS">
            <span className={camera.fps < 15 ? 'text-amber-500 font-medium' : ''}>
              {camera.fps}{camera.fps < 15 && ' ⚠'}
            </span>
          </HRow>
          <HRow label="Resolution"><span className="font-mono">{camera.resolution}</span></HRow>
          <HRow label="Uptime">
            <span className={uptimePct < 97 ? 'text-amber-500' : 'text-green-500'}>{uptimePct}%</span>
          </HRow>
          <HRow label="Degradation events">
            <span className={degradeEvents > 3 ? 'text-amber-500 font-semibold' : ''}>{degradeEvents}</span>
          </HRow>
          <HRow label="Alerts (7d)">
            <span className={alertCount > 10 ? 'text-red-500 font-semibold' : ''}>{alertCount}</span>
          </HRow>
          <HRow label="Last seen">
            <span className="font-mono text-gray-500">{formatRelative(camera.lastSeen)}</span>
          </HRow>
        </dl>
      </CardBody>
    </Card>
  )
}

const HRow = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-center justify-between gap-3 py-1.5">
    <dt className="text-xs text-gray-500 shrink-0">{label}</dt>
    <dd className="text-xs text-right">{children}</dd>
  </div>
)

// ─── Helpers ──────────────────────────────────────────────────────────────────

const sourceLabel: Record<Camera['sourceType'], string> = {
  rtsp: 'RTSP', nvr: 'NVR / DVR', scan: 'Network Scan',
}
const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const
const angleToCompass = (deg: number) => COMPASS[Math.round(((deg % 360) + 360) % 360 / 45) % 8]

// ─── Main page ────────────────────────────────────────────────────────────────

export const CameraDetailPage = () => {
  const { cameraId }   = useParams<{ cameraId: string }>()
  const navigate       = useNavigate()

  const camera            = useCamerasStore(s => s.cameras.find(c => c.id === cameraId))
  const allZones          = useCamerasStore(s => s.zones)
  const removeCamera      = useCamerasStore(s => s.removeCamera)
  const mac               = useHierarchyStore(s => camera ? s.macs.find(m => m.id === camera.macId) : undefined)
  const updateMac         = useHierarchyStore(s => s.updateMac)
  const user              = useAuthStore(s => s.user)
  const allCamPipelines   = usePipelinesStore(s => s.cameraPipelines)
  const getPipelines      = usePipelinesStore(s => s.getCameraPipelines)

  const [pipelinesOpen, setPipelinesOpen] = useState(false)

  const zones           = useMemo(() => allZones.filter(z => z.cameraId === cameraId), [allZones, cameraId])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const cameraPipelines = useMemo(() => getPipelines(cameraId ?? ''), [allCamPipelines, cameraId])
  const galleryAlerts   = useMemo(() => buildCamAlerts(cameraId ?? '', 24), [cameraId])

  if (!camera) {
    return (
      <div className="p-6">
        <EmptyState
          icon={Video}
          title="Camera not found"
          description="It may have been removed."
          action={<Link to="/app/devices"><Button variant="secondary">Back to cameras</Button></Link>}
        />
      </div>
    )
  }

  const canManage = can(user?.role, 'manage_cameras')

  const handleRemove = () => {
    if (!confirm(`Remove "${camera.name}"? Zones attached to this camera will also be removed.`)) return
    removeCamera(camera.id)
    if (mac) updateMac(mac.id, { cameraCount: Math.max(0, mac.cameraCount - 1) })
    toast.success(`Removed ${camera.name}`)
    navigate('/app/devices', { replace: true })
  }

  return (
    <div>
      {/* ── Header ── */}
      <div className="flex items-center gap-3 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-3 md:px-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="cursor-pointer flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700 transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 font-mono text-xs text-gray-600 dark:text-gray-300">
              CH {String(camera.channelNumber).padStart(2, '0')}
            </span>
            {canManage
              ? <CameraNameEditor camera={camera} size="md" />
              : <h1 className="truncate text-lg font-semibold text-gray-900 dark:text-gray-50">{camera.name}</h1>
            }
            <Badge tone={camera.status === 'online' ? 'success' : camera.status === 'degraded' ? 'warning' : 'neutral'}>
              <StatusDot status={camera.status} />
              {camera.status}
            </Badge>
          </div>
          <HierarchyBreadcrumb
            regionId={camera.regionId}
            branchId={camera.branchId}
            macId={camera.macId}
            trail={[{ label: camera.name }]}
            className="mt-1"
          />
        </div>
        {canManage && (
          <Button
            variant="ghost"
            leftIcon={<Trash2 size={16} />}
            onClick={handleRemove}
            className="text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
          >
            Remove
          </Button>
        )}
      </div>

      {/* ── Main layout ── */}
      <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-3 md:gap-6 md:p-6">

        {/* ── Left: detection grid ── */}
        <div className="md:col-span-2">
          {/* Stats bar */}
          <div className="mb-4 grid grid-cols-3 gap-3">
            {[
              { label: 'Detections (7d)', value: galleryAlerts.length },
              { label: 'Active', value: galleryAlerts.filter(a => a.status === 'active').length },
              { label: 'Critical', value: galleryAlerts.filter(a => a.severity === 'Critical').length },
            ].map(({ label, value }) => (
              <div key={label} className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-3">
                <div className="text-2xl font-bold text-gray-900 dark:text-gray-50">{value}</div>
                <div className="text-xs text-gray-500 mt-0.5">{label}</div>
              </div>
            ))}
          </div>

          {/* Detection thumbnail grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {galleryAlerts.map(a => (
              <GalleryCard key={a.id} alert={a} cameraId={cameraId ?? ''} />
            ))}
          </div>
        </div>

        {/* ── Right: live feed + metadata ── */}
        <div className="flex flex-col gap-4">
          {/* Live feed widget */}
          <LiveFeedWidget camera={camera} />

          {/* MAC metadata */}
          <MacMetaCard mac={mac} camera={camera} />

          {/* Camera health */}
          <CameraHealthCard camera={camera} alertCount={galleryAlerts.length} />

          {/* Details */}
          <Card>
            <CardHeader><CardTitle>Details</CardTitle></CardHeader>
            <CardBody>
              <dl className="divide-y divide-gray-100 dark:divide-gray-800">
                <Row label="Source"     value={sourceLabel[camera.sourceType]} />
                <Row label="Channel"    value={`CH ${String(camera.channelNumber).padStart(2, '00')}`} />
                <Row label="Resolution" value={camera.resolution} />
                <Row label="FPS"        value={<span className={camera.fps < 10 ? 'text-amber-600' : ''}>{camera.fps}</span>} />
                <Row label="Last seen"  value={formatDateTime(camera.lastSeen)} />
                <Row label="Stream URL" value={<span className="break-all font-mono text-xs">{camera.streamUrl}</span>} />
              </dl>
            </CardBody>
          </Card>
        </div>

        {/* ── Full-width bottom row ── */}
        <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4">

          {/* Physical Setup */}
          <Card>
            <CardHeader><CardTitle>Physical Setup</CardTitle></CardHeader>
            <CardBody>
              <dl className="divide-y divide-gray-100 dark:divide-gray-800 text-sm">
                <Row label="Floor"
                  value={camera.floor
                    ? <span className="flex items-center gap-1"><MapPin size={11} className="text-gray-400" />{camera.floor}</span>
                    : <span className="text-gray-400">—</span>}
                />
                <Row label="Camera tag"
                  value={camera.cameraTag
                    ? <span className="font-mono text-xs">{camera.cameraTag}</span>
                    : <span className="text-gray-400">—</span>}
                />
                <Row label="Mount angle"
                  value={camera.mountAngle !== undefined
                    ? <span className="flex items-center gap-1.5">
                        <Navigation size={12} className="text-brand-500" style={{ transform: `rotate(${camera.mountAngle}deg)` }} />
                        <span className="font-mono text-xs">{camera.mountAngle}°</span>
                        <span className="text-gray-400">({angleToCompass(camera.mountAngle)})</span>
                      </span>
                    : <span className="text-gray-400">—</span>}
                />
                <Row label="View angle"
                  value={camera.viewAngle !== undefined
                    ? <span className="flex items-center gap-1.5"><Maximize2 size={11} className="text-gray-400" /><span className="font-mono text-xs">{camera.viewAngle}°</span></span>
                    : <span className="text-gray-400">—</span>}
                />
                <Row label="Coverage"
                  value={camera.coverageArea
                    ? <span className="text-xs leading-relaxed">{camera.coverageArea}</span>
                    : <span className="text-gray-400">—</span>}
                />
              </dl>
            </CardBody>
          </Card>

          {/* Zones */}
          <Card>
            <CardHeader>
              <CardTitle>Zones</CardTitle>
              {canManage && (
                <Link to={`/app/cameras/${camera.id}/zones`}>
                  <Button size="sm" variant="secondary" leftIcon={<Pencil size={14} />}>Edit</Button>
                </Link>
              )}
            </CardHeader>
            <CardBody>
              {zones.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-4 text-center">
                  <Layers size={18} className="text-gray-400" />
                  <p className="text-xs text-gray-500">No zones defined.</p>
                  {canManage && (
                    <Link to={`/app/cameras/${camera.id}/zones`}>
                      <Button size="sm">Define zones</Button>
                    </Link>
                  )}
                </div>
              ) : (
                <ul className="flex flex-wrap gap-2">
                  {zones.map(z => (
                    <li
                      key={z.id}
                      className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs dark:border-gray-800 dark:bg-gray-950"
                    >
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: z.color }} />
                      {z.name}
                      <span className="text-gray-400">({z.rules.sensitivity})</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>

          {/* Active Pipelines */}
          <Card>
            <CardHeader>
              <CardTitle>
                <GitBranch size={14} className="mr-1.5 inline text-brand-500" />
                Pipelines
              </CardTitle>
              {canManage && (
                <Button size="sm" variant="secondary" onClick={() => setPipelinesOpen(true)}>Configure</Button>
              )}
            </CardHeader>
            <CardBody>
              {cameraPipelines.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-4 text-center">
                  <GitBranch size={18} className="text-gray-400" />
                  <p className="text-xs text-gray-500">No pipelines configured.</p>
                  {canManage && <Button size="sm" onClick={() => setPipelinesOpen(true)}>Assign</Button>}
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {cameraPipelines.map(pipeline => {
                    const ICON_MAP: Record<string, LucideIcon> = {
                      HardHat, ShieldAlert, Flame, Users, Timer, ScanLine, Car,
                      PersonStanding, UserCheck, ArrowLeftRight, Hash, EyeOff,
                    }
                    const Icon = ICON_MAP[pipeline.iconName] ?? GitBranch
                    return (
                      <div
                        key={pipeline.id}
                        className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs dark:border-brand-800 dark:bg-brand-500/10"
                      >
                        <Icon size={12} className="text-brand-600 dark:text-brand-400" />
                        <span className="font-medium text-brand-700 dark:text-brand-300">{pipeline.name}</span>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardBody>
          </Card>

        </div>
      </div>

      <ConfigurePipelinesDialog
        open={pipelinesOpen}
        onClose={() => setPipelinesOpen(false)}
        camera={camera}
      />
    </div>
  )
}

const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="flex items-start justify-between gap-3 py-2">
    <dt className="text-xs text-gray-500 shrink-0">{label}</dt>
    <dd className="text-right text-sm text-gray-900 dark:text-gray-50">{value}</dd>
  </div>
)
