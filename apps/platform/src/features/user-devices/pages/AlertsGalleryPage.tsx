import { useState, useMemo } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { Filter, Camera, MapPin, Building2, RotateCcw, ArrowLeft, RefreshCw } from 'lucide-react'
import { useCamerasStore } from '@/stores/cameras.store'
import { useHierarchyStore } from '@/stores/hierarchy.store'
import { useRoleScope } from '@/hooks/useRoleScope'
import { formatRelative } from '@/lib/formatters'
import type { AlertType } from '@/types'

// ── Display metadata ─────────────────────────────────────────────────────────

const ALERT_DISPLAY: Record<string, { label: string; color: string; short: string }> = {
  ppe_violation:          { label: 'PPE Violation',       color: '#F59E0B', short: 'PPE VIOLATION'     },
  zone_intrusion:         { label: 'Zone Intrusion',      color: '#EF4444', short: 'ZONE INTRUSION'    },
  camera_offline:         { label: 'Camera Offline',      color: '#6B7280', short: 'CAM OFFLINE'       },
  camera_stream_degraded: { label: 'Stream Degraded',     color: '#F59E0B', short: 'STREAM DEGRADED'   },
  loitering:              { label: 'Loitering',           color: '#EAB308', short: 'LOITERING'         },
  fire_smoke:             { label: 'Fire / Smoke',        color: '#EF4444', short: 'FIRE / SMOKE'      },
  crowd_density:          { label: 'Crowd Density',       color: '#3B82F6', short: 'CROWD DENSITY'     },
  vehicle_detected:       { label: 'Vehicle Detected',    color: '#6366F1', short: 'VEHICLE'           },
  fall_detected:          { label: 'Fall Detected',       color: '#EF4444', short: 'FALL DETECTED'     },
  perimeter_breach:       { label: 'Perimeter Breach',    color: '#A855F7', short: 'PERIMETER BREACH'  },
  tailgating:             { label: 'Tailgating',          color: '#F97316', short: 'TAILGATING'        },
  wrong_direction:        { label: 'Wrong Direction',     color: '#EF4444', short: 'WRONG DIRECTION'   },
  manual_sos:             { label: 'Manual SOS',          color: '#DC2626', short: 'MANUAL SOS'        },
}

const SEVERITY_STYLE: Record<string, { bg: string; color: string }> = {
  Critical: { bg: '#FEE2E2', color: '#DC2626' },
  High:     { bg: '#FFEDD5', color: '#EA580C' },
  Medium:   { bg: '#FEF3C7', color: '#D97706' },
  Low:      { bg: '#DCFCE7', color: '#16A34A' },
}

const STATUS_STYLE: Record<string, { bg: string; color: string; label: string }> = {
  active:       { bg: '#FEE2E2', color: '#DC2626', label: 'ACTIVE'       },
  resolved:     { bg: '#DCFCE7', color: '#16A34A', label: 'RESOLVED'     },
  acknowledged: { bg: '#FEF3C7', color: '#D97706', label: 'ACKNOWLEDGED' },
}

// Weighted alert type pool (more PPE/zone violations than rare events)
const ALERT_TYPE_POOL: AlertType[] = [
  'ppe_violation', 'ppe_violation', 'ppe_violation', 'ppe_violation',
  'zone_intrusion', 'zone_intrusion', 'zone_intrusion',
  'loitering', 'loitering',
  'perimeter_breach', 'perimeter_breach',
  'fire_smoke',
  'fall_detected',
  'crowd_density',
  'camera_stream_degraded',
  'tailgating',
  'wrong_direction',
  'manual_sos',
]

const SEVERITIES = ['Critical', 'High', 'High', 'Medium', 'Medium', 'Medium', 'Low'] as const

function lcg(seed: number) {
  let s = seed & 0x7fffffff
  return () => {
    s = (s * 1664525 + 1013904223) & 0x7fffffff
    return s / 0x7fffffff
  }
}

function getZoneName(name: string): string {
  const n = name.toLowerCase()
  if (n.includes('entrance') || n.includes('exit gate') || n.includes('rear exit')) return 'Entry / Exit Zone'
  if (n.includes('loading')) return 'Loading Dock'
  if (n.includes('parking')) return 'Parking Zone'
  if (n.includes('stock room') || n.includes('storage')) return 'Storage Zone'
  if (n.includes('generator')) return 'Generator Room'
  if (n.includes('server')) return 'Server Room'
  if (n.includes('stairwell') || n.includes('elevator')) return 'Vertical Access'
  if (n.includes('counter') || n.includes('billing')) return 'Operations Counter'
  if (n.includes('rooftop')) return 'Rooftop Zone'
  if (n.includes('canteen')) return 'Canteen'
  if (n.includes('reception') || n.includes('lobby')) return 'Reception Lobby'
  if (n.includes('fire exit') || n.includes('emergency')) return 'Emergency Exit'
  if (n.includes('staff')) return 'Staff Area'
  if (n.includes('security')) return 'Security Post'
  if (n.includes('atm')) return 'ATM Zone'
  if (n.includes('side entrance') || n.includes('exit')) return 'Perimeter Access'
  return 'Operations Zone'
}

// ── Mock alert generation ────────────────────────────────────────────────────

interface GalleryAlert {
  id: string
  cameraId: string
  cameraTag: string
  cameraName: string
  branchId: string
  branchName: string
  floor: string
  alertType: AlertType
  severity: string
  status: 'active' | 'resolved'
  timestamp: Date
  zone: string
}

function buildGalleryAlerts(
  cameras: ReturnType<typeof useCamerasStore.getState>['cameras'],
  branchMap: Map<string, string>,
): GalleryAlert[] {
  const now = Date.now()
  const out: GalleryAlert[] = []

  cameras.forEach((cam) => {
    const seed = cam.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
    const rng = lcg(seed)
    const count = 1 + Math.floor(rng() * 3)

    for (let i = 0; i < count; i++) {
      const r1 = rng()
      const r2 = rng()
      const r3 = rng()
      const r4 = rng()

      const hoursAgo = Math.floor(r1 * 168)   // last 7 days
      const minsAgo  = Math.floor(r2 * 60)

      out.push({
        id:          `${cam.id}-${i}`,
        cameraId:    cam.id,
        cameraTag:   cam.cameraTag ?? cam.id,
        cameraName:  cam.name,
        branchId:    cam.branchId,
        branchName:  branchMap.get(cam.branchId) ?? '',
        floor:       cam.floor ?? '',
        alertType:   ALERT_TYPE_POOL[Math.floor(r3 * ALERT_TYPE_POOL.length)],
        severity:    SEVERITIES[Math.floor(r4 * SEVERITIES.length)],
        status:      r1 > 0.45 ? 'active' : 'resolved',
        timestamp:   new Date(now - (hoursAgo * 3600 + minsAgo * 60) * 1000),
        zone:        getZoneName(cam.name),
      })
    }
  })

  return out.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
}

// ── Sub-components ───────────────────────────────────────────────────────────

function AlertThumbnail({ alert }: { alert: GalleryAlert }) {
  const meta    = ALERT_DISPLAY[alert.alertType] ?? ALERT_DISPLAY.ppe_violation
  const isActive = alert.status === 'active'
  const timeStr = alert.timestamp.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  const dateStr = alert.timestamp.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' })

  return (
    <div className="relative overflow-hidden" style={{ paddingBottom: '62%', background: 'linear-gradient(135deg, #111827 0%, #1f2937 50%, #0f172a 100%)' }}>
      {/* Scanlines */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: 'repeating-linear-gradient(0deg, transparent 0px, transparent 3px, rgba(255,255,255,0.012) 3px, rgba(255,255,255,0.012) 4px)',
      }} />

      {/* Alert type ambient glow */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: `radial-gradient(ellipse 60% 50% at 48% 52%, ${meta.color}18 0%, transparent 65%)`,
      }} />

      {/* Detection bounding box */}
      <div className="absolute" style={{
        top: '16%', left: '18%', right: '18%', bottom: '20%',
        border: `1.5px solid ${meta.color}`,
        boxShadow: `0 0 8px ${meta.color}40, inset 0 0 8px ${meta.color}08`,
      }}>
        {/* Corner marks */}
        {[
          { top: -1, left: -1,   borderTop: true,    borderLeft: true  },
          { top: -1, right: -1,  borderTop: true,    borderRight: true },
          { bottom: -1, left: -1, borderBottom: true, borderLeft: true  },
          { bottom: -1, right: -1, borderBottom: true, borderRight: true },
        ].map(({ borderTop, borderLeft, borderRight, borderBottom, ...pos }, i) => (
          <div key={i} style={{
            position: 'absolute',
            width: 8, height: 8,
            ...pos,
            borderTopWidth:    borderTop    ? 2 : 0,
            borderLeftWidth:   borderLeft   ? 2 : 0,
            borderRightWidth:  borderRight  ? 2 : 0,
            borderBottomWidth: borderBottom ? 2 : 0,
            borderStyle: 'solid',
            borderColor: meta.color,
          }} />
        ))}

        {/* Label above box */}
        <div style={{
          position: 'absolute', top: -17, left: '50%', transform: 'translateX(-50%)',
          background: meta.color, color: '#fff',
          fontSize: 7, padding: '1px 5px', borderRadius: 2,
          fontFamily: 'monospace', fontWeight: 700, letterSpacing: '0.06em', whiteSpace: 'nowrap',
        }}>
          {meta.short}
        </div>
      </div>

      {/* Live indicator */}
      {isActive && (
        <div className="absolute top-1.5 right-2 flex items-center gap-1">
          <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
          <span style={{ fontSize: 8, color: '#FCA5A5', fontFamily: 'monospace', fontWeight: 700 }}>LIVE</span>
        </div>
      )}

      {/* Camera tag (bottom-left) */}
      <div className="absolute bottom-1.5 left-2" style={{ fontSize: 8, color: 'rgba(255,255,255,0.38)', fontFamily: 'monospace' }}>
        {alert.cameraTag}
      </div>

      {/* Timestamp (bottom-right) */}
      <div className="absolute bottom-1.5 right-2" style={{ fontSize: 8, color: 'rgba(255,255,255,0.38)', fontFamily: 'monospace' }}>
        {dateStr} {timeStr}
      </div>

      {/* Resolved overlay */}
      {!isActive && (
        <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
          <span style={{
            background: 'rgba(22,163,74,0.2)', border: '0.5px solid rgba(22,163,74,0.4)',
            color: '#4ade80', fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 3, letterSpacing: '0.08em',
          }}>
            RESOLVED
          </span>
        </div>
      )}
    </div>
  )
}

function AlertCard({ alert, onClick }: { alert: GalleryAlert; onClick: () => void }) {
  const meta = ALERT_DISPLAY[alert.alertType] ?? ALERT_DISPLAY.ppe_violation
  const sev  = SEVERITY_STYLE[alert.severity] ?? SEVERITY_STYLE.Medium
  const stat = STATUS_STYLE[alert.status]   ?? STATUS_STYLE.active

  return (
    <div
      onClick={onClick}
      className="rounded-lg overflow-hidden border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 cursor-pointer hover:border-gray-400 dark:hover:border-gray-600 hover:shadow-md transition-all duration-150"
    >
      <AlertThumbnail alert={alert} />

      <div className="p-2.5 space-y-1">
        {/* Alert type + status */}
        <div className="flex items-start justify-between gap-1 min-h-[2.5rem]">
          <span className="text-[11px] font-bold text-gray-900 dark:text-gray-50 uppercase leading-tight tracking-wide">
            {meta.label}
          </span>
          <span style={{ background: stat.bg, color: stat.color, fontSize: 8, padding: '2px 6px', borderRadius: 10, fontWeight: 700, whiteSpace: 'nowrap', flexShrink: 0 }}>
            {stat.label}
          </span>
        </div>

        {/* Camera ID */}
        <div className="flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400">
          <Camera size={9} className="shrink-0" />
          <span className="font-mono truncate">{alert.cameraTag}</span>
        </div>

        {/* Zone */}
        <div className="flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400">
          <MapPin size={9} className="shrink-0" />
          <span className="truncate">{alert.zone}</span>
        </div>

        {/* Branch */}
        <div className="flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400">
          <Building2 size={9} className="shrink-0" />
          <span className="truncate">{alert.branchName}</span>
        </div>

        {/* Time + severity */}
        <div className="flex items-center justify-between pt-0.5 border-t border-gray-100 dark:border-gray-800 mt-1">
          <span className="font-mono text-[10px] text-gray-400 dark:text-gray-500">
            {formatRelative(alert.timestamp)}
          </span>
          <span style={{ background: sev.bg, color: sev.color, fontSize: 8, padding: '2px 6px', borderRadius: 10, fontWeight: 700 }}>
            {alert.severity.toUpperCase()}
          </span>
        </div>
      </div>
    </div>
  )
}

// ── Filter bar ───────────────────────────────────────────────────────────────

const SELECT_CLS =
  'w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-2.5 py-1.5 text-xs text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-1 focus:ring-brand-500'

// ── Main page ────────────────────────────────────────────────────────────────

const PAGE_SIZE = 20

export function AlertsGalleryPage() {
  const navigate      = useNavigate()
  const [params]      = useSearchParams()
  const cameras       = useCamerasStore(s => s.cameras)
  const branches      = useHierarchyStore(s => s.branches)
  const { filterCameras } = useRoleScope()

  const scopedCameras = filterCameras(cameras)
  const branchMap     = useMemo(() => new Map(branches.map(b => [b.id, b.name])), [branches])

  const allAlerts = useMemo(() => buildGalleryAlerts(scopedCameras, branchMap), [scopedCameras, branchMap])

  // Filter state
  const [branchFilter,  setBranchFilter]  = useState(params.get('branchId')  ?? '')
  const [cameraFilter,  setCameraFilter]  = useState(params.get('cameraId')  ?? '')
  const [typeFilter,    setTypeFilter]    = useState(params.get('alertType') ?? '')
  const [severityFilter,setSeverityFilter]= useState('')
  const [statusFilter,  setStatusFilter]  = useState('')
  const [dateFrom,      setDateFrom]      = useState('')
  const [dateTo,        setDateTo]        = useState('')
  const [page,          setPage]          = useState(1)

  const uniqueZones   = useMemo(() => [...new Set(allAlerts.map(a => a.zone))].sort(), [allAlerts])
  const [zoneFilter,  setZoneFilter]      = useState('')

  const filtered = useMemo(() => {
    const fromTs = dateFrom ? new Date(dateFrom).getTime()              : 0
    const toTs   = dateTo   ? new Date(dateTo + 'T23:59:59').getTime() : Infinity

    return allAlerts.filter(a => {
      if (branchFilter   && a.branchId  !== branchFilter)         return false
      if (cameraFilter   && a.cameraId  !== cameraFilter)         return false
      if (typeFilter     && a.alertType !== typeFilter)            return false
      if (severityFilter && a.severity  !== severityFilter)        return false
      if (statusFilter   && a.status    !== statusFilter)          return false
      if (zoneFilter     && a.zone      !== zoneFilter)            return false
      const ts = a.timestamp.getTime()
      if (ts < fromTs || ts > toTs)                               return false
      return true
    })
  }, [allAlerts, branchFilter, cameraFilter, typeFilter, severityFilter, statusFilter, zoneFilter, dateFrom, dateTo])

  const shown = filtered.slice(0, page * PAGE_SIZE)

  const reset = () => {
    setBranchFilter('')
    setCameraFilter('')
    setTypeFilter('')
    setSeverityFilter('')
    setStatusFilter('')
    setZoneFilter('')
    setDateFrom('')
    setDateTo('')
    setPage(1)
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-3 md:px-6">
        <button
          onClick={() => navigate(-1)}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer"
        >
          <ArrowLeft size={16} />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-base font-semibold text-gray-900 dark:text-gray-50">
            Alerts&nbsp;<span className="text-brand-500">Gallery</span>
          </h1>
        </div>
        <button
          onClick={reset}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-300 dark:border-gray-700 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors cursor-pointer"
          title="Refresh"
        >
          <RefreshCw size={14} />
        </button>
        <Link
          to="/app/safetywatch"
          className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold px-3 py-1.5 transition-colors"
        >
          Alert Analysis
        </Link>
      </div>

      {/* Filter bar */}
      <div className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-3 md:px-6">
        <div className="flex items-center gap-1.5 mb-3">
          <Filter size={13} className="text-gray-400" />
          <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Filter Alerts</span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
          <div>
            <label className="block text-[10px] text-gray-400 uppercase tracking-wider mb-1">Site</label>
            <select className={SELECT_CLS} value={branchFilter} onChange={e => { setBranchFilter(e.target.value); setPage(1) }}>
              <option value="">All Sites</option>
              {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-gray-400 uppercase tracking-wider mb-1">Zone</label>
            <select className={SELECT_CLS} value={zoneFilter} onChange={e => { setZoneFilter(e.target.value); setPage(1) }}>
              <option value="">All Zones</option>
              {uniqueZones.map(z => <option key={z} value={z}>{z}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-gray-400 uppercase tracking-wider mb-1">Camera</label>
            <select className={SELECT_CLS} value={cameraFilter} onChange={e => { setCameraFilter(e.target.value); setPage(1) }}>
              <option value="">All Cameras</option>
              {scopedCameras.map(c => <option key={c.id} value={c.id}>{c.cameraTag ?? c.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-gray-400 uppercase tracking-wider mb-1">Alert Type</label>
            <select className={SELECT_CLS} value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPage(1) }}>
              <option value="">All Types</option>
              {Object.entries(ALERT_DISPLAY).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-gray-400 uppercase tracking-wider mb-1">Severity</label>
            <select className={SELECT_CLS} value={severityFilter} onChange={e => { setSeverityFilter(e.target.value); setPage(1) }}>
              <option value="">All Severities</option>
              {['Critical','High','Medium','Low'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-gray-400 uppercase tracking-wider mb-1">Status</label>
            <select className={SELECT_CLS} value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }}>
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-gray-400 uppercase tracking-wider mb-1">Start Date</label>
            <input type="date" className={SELECT_CLS} value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1) }} />
          </div>

          <div>
            <label className="block text-[10px] text-gray-400 uppercase tracking-wider mb-1">End Date</label>
            <input type="date" className={SELECT_CLS} value={dateTo} onChange={e => { setDateTo(e.target.value); setPage(1) }} />
          </div>
        </div>

        <div className="flex items-center gap-2 mt-3">
          <button
            onClick={reset}
            className="flex items-center justify-center h-8 w-8 rounded-full border border-gray-300 dark:border-gray-700 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer"
            title="Reset filters"
          >
            <RotateCcw size={13} />
          </button>
          <button
            onClick={() => setPage(1)}
            className="rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold px-4 py-1.5 transition-colors cursor-pointer"
          >
            Apply Filters
          </button>
        </div>
      </div>

      {/* Gallery header */}
      <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-2.5 md:px-6">
        <div className="flex items-center gap-2">
          <span className="block w-3 h-3 rounded-sm bg-brand-500" />
          <h2 className="text-sm font-bold text-gray-900 dark:text-gray-50">Alert Gallery</h2>
        </div>
        <span className="text-sm font-semibold text-brand-600 dark:text-brand-400 font-mono">
          {Math.min(shown.length, filtered.length)}/{filtered.length}
        </span>
      </div>

      {/* Gallery grid */}
      <div className="p-4 md:p-6">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-20 text-center">
            <Camera size={32} className="text-gray-300 dark:text-gray-600" />
            <p className="text-sm text-gray-500">No alerts match your filters.</p>
            <button onClick={reset} className="text-xs text-brand-600 hover:underline cursor-pointer">Clear filters</button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8">
              {shown.map(alert => (
                <AlertCard
                  key={alert.id}
                  alert={alert}
                  onClick={() => navigate(`/app/devices/${alert.cameraId}`)}
                />
              ))}
            </div>

            {shown.length < filtered.length && (
              <div className="flex justify-center mt-6">
                <button
                  onClick={() => setPage(p => p + 1)}
                  className="rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-5 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                >
                  Load more ({filtered.length - shown.length} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
