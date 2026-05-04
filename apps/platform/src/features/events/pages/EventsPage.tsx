import { useState, useRef, useMemo, useCallback, useEffect } from 'react'
import {
  Camera as CameraIcon, ShieldAlert, AlertTriangle, User, Car,
  ChevronDown, ChevronRight, X, ClipboardList, CheckCircle2,
  Radio, Activity, type LucideIcon,
} from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { cn } from '@/lib/cn'
import { useEventsStore } from '@/stores/events.store'
import { useCamerasStore } from '@/stores/cameras.store'
import { useRoleScope } from '@/hooks/useRoleScope'
import { formatRelative } from '@/lib/formatters'
import type { VisionEvent, EventType, Camera } from '@/types'

// ─── constants ────────────────────────────────────────────────────────────────

const TYPE_META: Record<EventType, { label: string; Icon: LucideIcon }> = {
  ppe_violation:    { label: 'PPE Violation',    Icon: ShieldAlert },
  zone_intrusion:   { label: 'Zone Intrusion',   Icon: AlertTriangle },
  person_detected:  { label: 'Person Detected',  Icon: User },
  vehicle_detected: { label: 'Vehicle Detected', Icon: Car },
}

const SEV_TEXT: Record<string, string> = {
  critical: 'text-red-500 dark:text-red-400',
  warning:  'text-amber-500 dark:text-amber-400',
  info:     'text-blue-500 dark:text-blue-400',
}

const SEV_BG: Record<string, string> = {
  critical: 'bg-red-50 dark:bg-red-500/20',
  warning:  'bg-amber-50 dark:bg-amber-400/20',
  info:     'bg-blue-50 dark:bg-blue-400/20',
}

const WEEKLY_ACCURACY = [
  { day: 'M', val: 97.8 },
  { day: 'T', val: 98.2 },
  { day: 'W', val: 99.0 },
  { day: 'T', val: 98.7 },
  { day: 'F', val: 99.4 },
  { day: 'S', val: 99.1 },
  { day: 'S', val: 99.2 },
]

// ─── Mock detection overlay ───────────────────────────────────────────────────

interface MockDetection {
  id: string; label: string; conf: string
  x: number; y: number; w: number; h: number
  color: string; pulse: boolean
}

const SLOT_POSITIONS: [number, number, number, number][] = [
  [510,  220, 165, 400],
  [770,  195, 185, 435],
  [1090, 445, 375, 255],
  [260,  260, 150, 360],
]

const buildDetections = (events: VisionEvent[]): MockDetection[] => {
  const dets: MockDetection[] = [
    { id: 'bg-1', label: 'OPERATOR', conf: '99.1', x: 280, y: 270, w: 145, h: 350, color: '#22C55E', pulse: false },
  ]
  events.slice(0, 3).forEach((evt, i) => {
    const [x, y, w, h] = SLOT_POSITIONS[i + 1] ?? SLOT_POSITIONS[0]
    const isAlert = evt.severity !== 'info'
    const label =
      evt.type === 'ppe_violation'
        ? (evt.missingPPE?.[0]?.replace('_', ' ').toUpperCase() ?? 'NO PPE')
        : evt.type === 'zone_intrusion'   ? 'INTRUDER'
        : evt.type === 'vehicle_detected' ? 'VEHICLE'
        : 'PERSON'
    dets.push({
      id: evt.id, label,
      conf: (evt.confidence * 100).toFixed(1),
      x, y, w, h,
      color: isAlert ? '#EF4444' : evt.type === 'vehicle_detected' ? '#F59E0B' : '#22C55E',
      pulse: isAlert,
    })
  })
  if (events.length === 0) {
    dets.push({ id: 'bg-v', label: 'FORKLIFT #12', conf: '96.2', x: 1090, y: 445, w: 375, h: 255, color: '#F59E0B', pulse: false })
  }
  return dets
}

// ─── Mock camera feed (always dark — it's a camera simulation) ────────────────

const MockCameraFeed = ({ camera, detections }: { camera: Camera; detections: MockDetection[] }) => {
  const [fpsDisplay, setFpsDisplay] = useState(59.2)
  useEffect(() => {
    const t = setInterval(() => setFpsDisplay(58.0 + Math.random() * 2.5), 1200)
    return () => clearInterval(t)
  }, [])

  const camTag = camera.cameraTag ?? camera.name.slice(0, 10).toUpperCase().replace(/ /g, '_')
  const bitrate = (3.8 + (camera.id.charCodeAt(0) % 4) * 0.3).toFixed(1)

  return (
    <div className="relative w-full overflow-hidden rounded-xl bg-black" style={{ aspectRatio: '16/9' }}>
      <div className="absolute inset-0 bg-gradient-to-b from-gray-900 via-gray-950 to-gray-900" />
      <div
        className="absolute inset-0 opacity-[0.055]"
        style={{
          backgroundImage: 'linear-gradient(to right,#6366f1 1px,transparent 1px),linear-gradient(to bottom,#6366f1 1px,transparent 1px)',
          backgroundSize: '80px 80px',
        }}
      />
      <div className="absolute left-0 top-0 h-full w-28 bg-gradient-to-r from-gray-800/60 to-transparent" />
      <div className="absolute right-0 top-0 h-full w-36 bg-gradient-to-l from-gray-800/70 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-black/80 to-transparent" />
      {[0, 1, 2, 3, 4].map(i => (
        <div key={i} className="absolute left-0 h-px w-28 bg-gray-600/25" style={{ top: `${14 + i * 16}%` }} />
      ))}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.025]"
        style={{ backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.8) 2px,rgba(0,0,0,0.8) 4px)' }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")` }}
      />

      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1600 900" preserveAspectRatio="none">
        {detections.map(d => (
          <g key={d.id} className={d.pulse ? 'animate-pulse' : undefined}>
            <rect x={d.x} y={d.y} width={d.w} height={d.h} fill="none" stroke={d.color} strokeWidth="2" strokeDasharray={d.pulse ? '8 4' : undefined} />
            <path d={`M${d.x} ${d.y+22}L${d.x} ${d.y}L${d.x+22} ${d.y}`} stroke={d.color} strokeWidth="5" fill="none" />
            <path d={`M${d.x+d.w-22} ${d.y}L${d.x+d.w} ${d.y}L${d.x+d.w} ${d.y+22}`} stroke={d.color} strokeWidth="5" fill="none" />
            <path d={`M${d.x} ${d.y+d.h-22}L${d.x} ${d.y+d.h}L${d.x+22} ${d.y+d.h}`} stroke={d.color} strokeWidth="5" fill="none" />
            <path d={`M${d.x+d.w-22} ${d.y+d.h}L${d.x+d.w} ${d.y+d.h}L${d.x+d.w} ${d.y+d.h-22}`} stroke={d.color} strokeWidth="5" fill="none" />
            <rect x={d.x} y={d.y-34} width={d.label.length * 9.5 + d.conf.length * 8 + 28} height={30} fill={d.color} opacity="0.88" rx="3" />
            <text x={d.x+8} y={d.y-13} fontSize="15" fill="white" fontFamily="'Courier New',monospace" fontWeight="bold">
              {d.label}  {d.conf}%
            </text>
          </g>
        ))}
      </svg>

      <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded bg-red-600/90 px-2.5 py-1 backdrop-blur-sm">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
        <span className="text-[9px] font-extrabold tracking-widest text-white">REC 4K</span>
      </div>
      <div className="absolute left-3 top-3">
        <p className="font-mono text-[10px] text-white/50">{format(new Date(), 'HH:mm:ss')} UTC</p>
      </div>
      <div className="absolute bottom-0 left-0 right-0 flex items-center gap-3 bg-black/75 px-4 py-2.5 backdrop-blur-sm">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-white">LIVE DATA</span>
        </div>
        <span className="text-white/30">|</span>
        <span className="flex items-center gap-1 font-mono text-[10px] text-white/60"><CameraIcon size={9} />{camTag}</span>
        <span className="text-white/30">|</span>
        <span className="font-mono text-[10px] text-white/50">FPS: {fpsDisplay.toFixed(1)}</span>
        <span className="text-white/30">|</span>
        <span className="font-mono text-[10px] text-white/50">BITRATE: {bitrate}MB/S</span>
        <span className="ml-auto font-mono text-[10px] text-white/30">{camera.resolution} · {camera.sourceType.toUpperCase()}</span>
      </div>
    </div>
  )
}

// ─── Swipe popup (modal overlay — dark card is intentional) ───────────────────

interface SwipePopupProps {
  event: VisionEvent; onClose: () => void
  onReportIncident: () => void; onIgnore: () => void
}

const SWIPE_THRESHOLD = 88

const EventSwipePopup = ({ event, onClose, onReportIncident, onIgnore }: SwipePopupProps) => {
  const [dragX, setDragX]       = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [flyDir, setFlyDir]     = useState<'left' | 'right' | null>(null)
  const startX = useRef(0)
  const { Icon } = TYPE_META[event.type]

  const progress     = Math.min(Math.abs(dragX) / SWIPE_THRESHOLD, 1)
  const isGoingLeft  = dragX < -8
  const isGoingRight = dragX > 8

  const commit = useCallback((dir: 'left' | 'right') => {
    setFlyDir(dir)
    setTimeout(() => { if (dir === 'left') onReportIncident(); else onIgnore(); onClose() }, 300)
  }, [onReportIncident, onIgnore, onClose])

  const onPointerDown = (e: React.PointerEvent) => {
    if (flyDir) return
    setIsDragging(true); startX.current = e.clientX
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return; setDragX(e.clientX - startX.current)
  }
  const onPointerUp = () => {
    if (!isDragging) return; setIsDragging(false)
    if      (dragX <= -SWIPE_THRESHOLD) commit('left')
    else if (dragX >=  SWIPE_THRESHOLD) commit('right')
    else setDragX(0)
  }

  const cardX = flyDir === 'left' ? -640 : flyDir === 'right' ? 640 : dragX
  const cardTx = isDragging || flyDir
    ? 'none'
    : flyDir ? 'transform 0.3s cubic-bezier(0.55,0,1,0.45)' : 'transform 0.42s cubic-bezier(0.34,1.56,0.64,1)'

  const eventDesc =
    event.type === 'ppe_violation'   ? `Worker missing required PPE: ${event.missingPPE?.map(p => p.replace('_', ' ')).join(', ') ?? 'safety gear'}`
    : event.type === 'zone_intrusion'  ? `Unauthorized access detected${event.zoneName ? ` in ${event.zoneName}` : ''}`
    : event.type === 'vehicle_detected'? 'Vehicle movement detected in monitored area'
    : 'Person detected in camera field of view'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="relative w-full max-w-sm select-none">
        {/* Left reveal */}
        <div
          className="absolute inset-y-6 left-1 flex items-center gap-2 rounded-2xl px-5"
          style={{ background: '#DC2626', opacity: isGoingLeft ? progress : 0, transform: `scale(${0.88 + progress * 0.12})`, transition: isDragging ? 'none' : 'all 0.2s ease' }}
        >
          <ClipboardList size={18} className="shrink-0 text-white" />
          <span className="text-sm font-extrabold uppercase tracking-wider text-white">Report Incident</span>
        </div>
        {/* Right reveal */}
        <div
          className="absolute inset-y-6 right-1 flex items-center justify-end gap-2 rounded-2xl px-5"
          style={{ background: '#16A34A', opacity: isGoingRight ? progress : 0, transform: `scale(${0.88 + progress * 0.12})`, transition: isDragging ? 'none' : 'all 0.2s ease' }}
        >
          <span className="text-sm font-extrabold uppercase tracking-wider text-white">Ignore</span>
          <CheckCircle2 size={18} className="shrink-0 text-white" />
        </div>

        {/* Card */}
        <div
          className="relative touch-none overflow-hidden rounded-2xl border border-gray-700/60 bg-gray-900 shadow-2xl"
          style={{ transform: `translateX(${cardX}px) rotate(${cardX * 0.018}deg)`, transition: cardTx, cursor: isDragging ? 'grabbing' : 'grab' }}
          onPointerDown={onPointerDown} onPointerMove={onPointerMove}
          onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
        >
          <div className={cn('h-1 w-full', event.severity === 'critical' ? 'bg-red-500' : event.severity === 'warning' ? 'bg-amber-400' : 'bg-blue-400')} />
          <div className="flex items-start justify-between px-4 pt-4 pb-0">
            <div className="flex items-center gap-2.5">
              <div className={cn('flex h-9 w-9 items-center justify-center rounded-lg', SEV_BG[event.severity])}>
                <Icon size={16} className={SEV_TEXT[event.severity]} />
              </div>
              <div>
                <p className={cn('text-sm font-bold', SEV_TEXT[event.severity])}>{TYPE_META[event.type].label}</p>
                <p className="font-mono text-[10px] text-gray-600">#{event.id.slice(-6).toUpperCase()}</p>
              </div>
            </div>
            <button onClick={onClose} className="cursor-pointer rounded p-0.5 text-gray-600 transition-colors hover:text-gray-300">
              <X size={15} />
            </button>
          </div>

          <div className="mx-4 mt-3 overflow-hidden rounded-lg bg-gray-950" style={{ aspectRatio: '16/9' }}>
            <div className="relative h-full w-full bg-gradient-to-br from-gray-900 to-gray-950">
              <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'linear-gradient(to right,#6366f1 1px,transparent 1px),linear-gradient(to bottom,#6366f1 1px,transparent 1px)', backgroundSize: '40px 40px' }} />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5">
                <div className={cn('flex h-10 w-10 items-center justify-center rounded-full', SEV_BG[event.severity])}>
                  <Icon size={18} className={SEV_TEXT[event.severity]} />
                </div>
                <p className="font-mono text-[9px] uppercase tracking-widest text-gray-600">{event.cameraName}</p>
              </div>
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 16 9">
                <rect x="5.2" y="1.4" width="5" height="6" fill="none" stroke={event.severity === 'critical' ? '#EF4444' : '#F59E0B'} strokeWidth="0.09" className="animate-pulse" />
              </svg>
              <div className="absolute right-2 top-2 flex items-center gap-1 rounded bg-red-600/80 px-1.5 py-0.5">
                <span className="h-1 w-1 animate-pulse rounded-full bg-white" />
                <span className="text-[7px] font-bold text-white">REC</span>
              </div>
            </div>
          </div>

          <div className="px-4 pt-3 pb-0">
            <p className="text-xs leading-relaxed text-gray-300">{eventDesc}</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[
                { label: 'AI Conf', value: `${(event.confidence * 100).toFixed(0)}%`, accent: true },
                { label: 'Camera',  value: event.cameraName, accent: false },
                { label: 'When',    value: formatRelative(event.timestamp), accent: false },
              ].map(cell => (
                <div key={cell.label} className="rounded-lg bg-gray-800 px-2 py-2">
                  <p className="text-[9px] font-bold uppercase tracking-wide text-gray-500">{cell.label}</p>
                  <p className={cn('mt-0.5 truncate text-[10px] font-bold', cell.accent ? 'text-emerald-400' : 'text-gray-200')}>{cell.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mx-4 mt-3 flex items-center justify-between rounded-lg bg-gray-800/60 px-3 py-2">
            <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-red-400">← Report</span>
            <span className="font-mono text-[9px] text-gray-600">drag to act</span>
            <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-emerald-400">Ignore →</span>
          </div>

          <div className="flex gap-2 border-t border-gray-800 p-3">
            <button onClick={onReportIncident} className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-red-600/40 bg-red-600/15 py-2.5 text-[10px] font-extrabold uppercase tracking-widest text-red-400 transition-colors hover:bg-red-600/25">
              <ClipboardList size={12} /> Report Incident
            </button>
            <button onClick={onIgnore} className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-emerald-600/40 bg-emerald-600/15 py-2.5 text-[10px] font-extrabold uppercase tracking-widest text-emerald-400 transition-colors hover:bg-emerald-600/25">
              <CheckCircle2 size={12} /> Ignore
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Camera sidebar item ──────────────────────────────────────────────────────

const CameraSidebarItem = ({ camera, isSelected, eventCount, onClick }: {
  camera: Camera; isSelected: boolean; eventCount: number; onClick: () => void
}) => (
  <button
    onClick={onClick}
    className={cn(
      'flex w-full cursor-pointer items-center gap-2.5 border-l-2 px-4 py-2 text-left transition-colors',
      isSelected
        ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/15'
        : 'border-transparent hover:bg-gray-50 dark:hover:bg-gray-800/40',
    )}
  >
    <span className={cn(
      'mt-px h-2 w-2 shrink-0 rounded-full',
      camera.status === 'online'   ? 'bg-emerald-500'
      : camera.status === 'degraded' ? 'animate-pulse bg-amber-400'
      : 'bg-red-500',
    )} />
    <span className={cn(
      'flex-1 truncate text-[11px]',
      isSelected
        ? 'font-semibold text-brand-700 dark:text-brand-300'
        : 'text-gray-600 dark:text-gray-400',
    )}>
      {camera.name}
    </span>
    {eventCount > 0 && (
      <span className="shrink-0 rounded-full bg-red-500 px-1.5 py-0.5 text-[9px] font-bold text-white">
        {eventCount}
      </span>
    )}
  </button>
)

// ─── Event list item ──────────────────────────────────────────────────────────

const STATUS_CFG = {
  pending:  { label: 'PENDING',  cls: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400' },
  reported: { label: 'REPORTED', cls: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400' },
  ignored:  { label: 'IGNORED',  cls: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-500' },
}

const EventListItem = ({ event, onClick }: { event: VisionEvent; onClick: () => void }) => {
  const { Icon } = TYPE_META[event.type]
  const status = !event.feedback ? 'pending' : event.feedback === 'correct' ? 'reported' : 'ignored'
  const sCfg   = STATUS_CFG[status]

  const isToday = event.timestamp.toDateString() === new Date().toDateString()
  const timeLabel = isToday
    ? format(event.timestamp, 'HH:mm:ss')
    : format(event.timestamp, 'dd MMM · HH:mm')

  return (
    <button
      onClick={onClick}
      className="w-full cursor-pointer border-b border-gray-100 px-4 py-3 text-left transition-colors hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800/40"
    >
      {/* Timestamp row */}
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-semibold text-gray-400 dark:text-gray-500">
          {timeLabel}
        </span>
        <span className={cn('rounded px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-widest', sCfg.cls)}>
          {sCfg.label}
        </span>
      </div>

      {/* Event type + icon */}
      <div className="flex items-center gap-2">
        <div className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-md', SEV_BG[event.severity])}>
          <Icon size={13} className={SEV_TEXT[event.severity]} />
        </div>
        <div className="min-w-0">
          <p className={cn('text-xs font-semibold leading-tight', SEV_TEXT[event.severity])}>
            {TYPE_META[event.type].label}
          </p>
          <p className="truncate text-[10px] text-gray-500">
            {event.cameraName}{event.zoneName ? ` · ${event.zoneName}` : ''}
          </p>
        </div>
        <span className="ml-auto shrink-0 font-mono text-[9px] text-gray-400 dark:text-gray-600">
          {(event.confidence * 100).toFixed(0)}%
        </span>
      </div>
    </button>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

type MobileTab = 'cameras' | 'feed' | 'events'

export const EventsPage = () => {
  const allCameras  = useCamerasStore(s => s.cameras)
  const allEvents   = useEventsStore(s => s.events)
  const setFeedback = useEventsStore(s => s.setFeedback)
  const { filterCameras, filterEvents, branches } = useRoleScope()

  const cameras = useMemo(() => filterCameras(allCameras), [allCameras, filterCameras])
  const events  = useMemo(() => filterEvents(allEvents),   [allEvents,  filterEvents])

  const [selectedCameraId, setSelectedCameraId] = useState<string | null>(null)
  const [selectedEventId,  setSelectedEventId]  = useState<string | null>(null)
  const [openBranches, setOpenBranches] = useState<Set<string>>(
    () => new Set(branches.map(b => b.id)),
  )
  const [mobileTab, setMobileTab] = useState<MobileTab>('events')

  useEffect(() => {
    if (branches.length > 0) setOpenBranches(new Set(branches.map(b => b.id)))
  }, [branches.length])  // eslint-disable-line

  const selectedCamera = useMemo(
    () => selectedCameraId
      ? cameras.find(c => c.id === selectedCameraId)
      : cameras.find(c => c.status === 'online') ?? cameras[0] ?? null,
    [cameras, selectedCameraId],
  )
  const selectedEvent = useMemo(
    () => events.find(e => e.id === selectedEventId) ?? null,
    [events, selectedEventId],
  )

  const eventCountByCam = useMemo(() => {
    const now = Date.now()
    const map: Record<string, number> = {}
    events.forEach(e => {
      if (now - e.timestamp.getTime() < 86_400_000) map[e.cameraId] = (map[e.cameraId] ?? 0) + 1
    })
    return map
  }, [events])

  const feedEvents = useMemo(
    () => selectedCamera ? events.filter(e => e.cameraId === selectedCamera.id).slice(0, 3) : [],
    [events, selectedCamera],
  )
  const detections   = useMemo(() => buildDetections(feedEvents), [feedEvents])
  const recentEvents = useMemo(() => events.slice(0, 40), [events])

  const stats = useMemo(() => ({
    online:     cameras.filter(c => c.status === 'online').length,
    critical:   events.filter(e => e.severity === 'critical' && !e.feedback).length,
    unreviewed: events.filter(e => !e.feedback).length,
  }), [cameras, events])

  const toggleBranch = useCallback((id: string) => {
    setOpenBranches(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n })
  }, [])

  const handleReportIncident = useCallback(() => {
    if (!selectedEvent) return
    setFeedback(selectedEvent.id, 'correct')
    toast.success('Incident reported — check Incidents page')
    setSelectedEventId(null)
  }, [selectedEvent, setFeedback])

  const handleIgnore = useCallback(() => {
    if (!selectedEvent) return
    setFeedback(selectedEvent.id, 'wrong', 'Dismissed by operator')
    toast('Event dismissed', { icon: '✓' })
    setSelectedEventId(null)
  }, [selectedEvent, setFeedback])

  // ── Sidebar ──────────────────────────────────────────────────────────────
  const Sidebar = (
    <div className="flex h-full w-full flex-col overflow-y-auto bg-white dark:bg-gray-950 md:w-48">
      <div className="shrink-0 px-4 py-3.5">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-gray-400 dark:text-gray-500">Observatory</p>
        <p className="mt-0.5 text-[9px] uppercase tracking-widest text-gray-300 dark:text-gray-700">Camera Streams</p>
      </div>
      {branches.map(branch => {
        const branchCams = cameras.filter(c => c.branchId === branch.id)
        if (branchCams.length === 0) return null
        const isOpen = openBranches.has(branch.id)
        return (
          <div key={branch.id} className="shrink-0">
            <button
              onClick={() => toggleBranch(branch.id)}
              className="flex w-full cursor-pointer items-center gap-1.5 px-4 py-2 text-left transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/30"
            >
              {isOpen
                ? <ChevronDown  size={10} className="shrink-0 text-gray-400 dark:text-gray-600" />
                : <ChevronRight size={10} className="shrink-0 text-gray-400 dark:text-gray-600" />
              }
              <span className="flex-1 truncate text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                {branch.name}
              </span>
              <span className="shrink-0 text-[9px] text-emerald-500 dark:text-emerald-600">
                {branchCams.filter(c => c.status === 'online').length}
              </span>
            </button>
            {isOpen && branchCams.map(cam => (
              <CameraSidebarItem
                key={cam.id} camera={cam}
                isSelected={selectedCamera?.id === cam.id}
                eventCount={eventCountByCam[cam.id] ?? 0}
                onClick={() => { setSelectedCameraId(cam.id); setMobileTab('feed') }}
              />
            ))}
          </div>
        )
      })}
    </div>
  )

  // ── Center feed ───────────────────────────────────────────────────────────
  const FeedPanel = (
    <div className="flex flex-1 flex-col overflow-hidden bg-gray-50 dark:bg-gray-950">
      {selectedCamera ? (
        <>
          <div className="shrink-0 flex items-center justify-between border-b border-gray-200 bg-white px-5 py-3 dark:border-gray-800 dark:bg-gray-900">
            <div>
              <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">{selectedCamera.name}</h2>
              <p className="text-[10px] text-gray-500">
                Live AI Analysis Stream · {selectedCamera.floor ?? 'Primary Perspective'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className={cn(
                'rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest',
                selectedCamera.status === 'online'   ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
                : selectedCamera.status === 'degraded' ? 'bg-amber-100 text-amber-700 dark:bg-amber-400/20 dark:text-amber-400'
                : 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400',
              )}>
                {selectedCamera.status}
              </span>
              <button className="cursor-pointer rounded-lg border border-brand-300 bg-brand-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-brand-600 transition-colors hover:bg-brand-100 dark:border-brand-500/50 dark:bg-brand-600/15 dark:text-brand-400 dark:hover:bg-brand-600/25">
                Full Screen
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto p-4">
            <MockCameraFeed camera={selectedCamera} detections={detections} />

            {feedEvents.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[0.13em] text-gray-400 dark:text-gray-600">
                  Recent detections — {selectedCamera.name}
                </p>
                <div className="space-y-1.5">
                  {feedEvents.map(evt => {
                    const { Icon, label } = TYPE_META[evt.type]
                    return (
                      <button
                        key={evt.id}
                        onClick={() => setSelectedEventId(evt.id)}
                        className="flex w-full cursor-pointer items-center gap-3 rounded-lg border border-gray-200 bg-white px-3 py-2 text-left transition-colors hover:border-gray-300 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-gray-700"
                      >
                        <Icon size={13} className={SEV_TEXT[evt.severity]} />
                        <span className="flex-1 text-xs text-gray-700 dark:text-gray-300">{label}</span>
                        <span className={cn(
                          'rounded px-1.5 py-0.5 text-[9px] font-bold uppercase',
                          evt.severity === 'critical' ? 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400'
                          : evt.severity === 'warning'  ? 'bg-amber-100 text-amber-600 dark:bg-amber-400/20 dark:text-amber-400'
                          : 'bg-blue-100 text-blue-600 dark:bg-blue-400/20 dark:text-blue-400',
                        )}>
                          {evt.severity}
                        </span>
                        <span className="font-mono text-[9px] text-gray-400">{formatRelative(evt.timestamp)}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {feedEvents.length === 0 && (
              <div className="mt-4 flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3 dark:border-gray-800 dark:bg-gray-900/50">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <p className="text-xs text-gray-500">No recent events on this camera stream.</p>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
            <CameraIcon size={22} className="text-gray-400" />
          </div>
          <p className="text-sm text-gray-400">Select a camera stream</p>
        </div>
      )}
    </div>
  )

  // ── Right events panel ────────────────────────────────────────────────────
  const EventsPanel = (
    <div className="flex w-full flex-col overflow-hidden bg-white dark:bg-gray-900 lg:w-80 lg:shrink-0">
      <div className="shrink-0 border-b border-gray-100 px-4 py-3.5 dark:border-gray-800">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-gray-500 dark:text-gray-400">
            Live Detection Feed
          </p>
          <span className="font-mono text-[10px] text-gray-400 dark:text-gray-600">{recentEvents.length} events</span>
        </div>
        <div className="mt-1.5 flex items-center gap-3 text-[9px]">
          <span className="flex items-center gap-1 text-amber-500 dark:text-amber-400">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            {stats.unreviewed} pending
          </span>
          <span className="flex items-center gap-1 text-red-500 dark:text-red-400">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
            {recentEvents.filter(e => e.feedback === 'correct').length} reported
          </span>
          <span className="flex items-center gap-1 text-gray-400">
            <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
            {recentEvents.filter(e => e.feedback === 'wrong').length} ignored
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {recentEvents.map(evt => (
          <EventListItem key={evt.id} event={evt} onClick={() => setSelectedEventId(evt.id)} />
        ))}
      </div>

      {/* Mini accuracy chart */}
      <div className="shrink-0 border-t border-gray-100 p-4 dark:border-gray-800">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-gray-400 dark:text-gray-500">
            Detection Accuracy
          </p>
          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
            {WEEKLY_ACCURACY[WEEKLY_ACCURACY.length - 1].val}% AVG
          </span>
        </div>
        <div className="mt-3 flex h-12 items-end gap-1.5">
          {WEEKLY_ACCURACY.map((d, i) => {
            const pct = ((d.val - 95) / 5) * 100
            const isToday = i === WEEKLY_ACCURACY.length - 1
            return (
              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                <div
                  className={cn('w-full rounded-sm', isToday ? 'bg-brand-500' : 'bg-gray-200 dark:bg-gray-700')}
                  style={{ height: `${Math.max(18, pct)}%` }}
                />
                <span className="text-[8px] text-gray-400 dark:text-gray-600">{d.day}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="shrink-0 border-b border-gray-200 bg-white px-5 py-3 dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-sm font-extrabold uppercase tracking-[0.12em] text-gray-900 dark:text-gray-100">
              Events Observatory
            </h1>
            <p className="mt-0.5 text-[10px] text-gray-500">Real-time AI vision event feed</p>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {stats.online} live
            </span>
            {stats.critical > 0 && (
              <span className="flex items-center gap-1.5 text-red-500 dark:text-red-400">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />
                {stats.critical} critical
              </span>
            )}
            {stats.unreviewed > 0 && (
              <span className="text-amber-500 dark:text-amber-400">{stats.unreviewed} unreviewed</span>
            )}
          </div>
        </div>
      </div>

      {/* ── Desktop: 3-column layout ─────────────────────────────────── */}
      <div className="hidden min-h-0 flex-1 md:flex">
        <div className="w-48 shrink-0 overflow-y-auto border-r border-gray-200 dark:border-gray-800">
          {Sidebar}
        </div>
        {FeedPanel}
        <div className="hidden border-l border-gray-200 dark:border-gray-800 lg:flex">
          {EventsPanel}
        </div>
      </div>

      {/* ── Mobile: tab panels ───────────────────────────────────────── */}
      <div className="flex min-h-0 flex-1 flex-col md:hidden">
        <div className="min-h-0 flex-1 overflow-hidden">
          {mobileTab === 'cameras' && <div className="h-full overflow-y-auto">{Sidebar}</div>}
          {mobileTab === 'feed'    && FeedPanel}
          {mobileTab === 'events'  && <div className="flex h-full flex-col overflow-hidden">{EventsPanel}</div>}
        </div>
        <div className="shrink-0 flex border-t border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
          {([
            { id: 'cameras', label: 'Cameras', Icon: CameraIcon },
            { id: 'feed',    label: 'Feed',    Icon: Radio },
            { id: 'events',  label: 'Events',  Icon: Activity },
          ] as { id: MobileTab; label: string; Icon: LucideIcon }[]).map(tab => (
            <button
              key={tab.id}
              onClick={() => setMobileTab(tab.id)}
              className={cn(
                'flex flex-1 cursor-pointer flex-col items-center justify-center gap-1 py-3 text-[9px] font-bold uppercase tracking-widest transition-colors',
                mobileTab === tab.id
                  ? 'text-brand-600 dark:text-brand-400'
                  : 'text-gray-400 dark:text-gray-600',
              )}
            >
              <tab.Icon size={17} />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Swipe popup ──────────────────────────────────────────────── */}
      {selectedEvent && (
        <EventSwipePopup
          event={selectedEvent}
          onClose={() => setSelectedEventId(null)}
          onReportIncident={handleReportIncident}
          onIgnore={handleIgnore}
        />
      )}
    </div>
  )
}
