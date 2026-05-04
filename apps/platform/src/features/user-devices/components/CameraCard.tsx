import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Camera as CameraIcon, MapPin, Wifi, WifiOff, AlertTriangle, Activity } from 'lucide-react'
import { differenceInMinutes, differenceInHours } from 'date-fns'
import { useHierarchyStore } from '@/stores/hierarchy.store'
import { formatRelative } from '@/lib/formatters'
import type { Alert, Camera } from '@/types'
import { cn } from '@/lib/cn'

// ─── Alert label map ──────────────────────────────────────────────────────────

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

const ALERT_SEV_COLOR: Record<string, { bg: string; text: string; dot: string }> = {
  critical: { bg: 'bg-red-500/10 dark:bg-red-500/20',    text: 'text-red-600 dark:text-red-400',    dot: 'bg-red-500' },
  warning:  { bg: 'bg-amber-500/10 dark:bg-amber-500/20', text: 'text-amber-600 dark:text-amber-400', dot: 'bg-amber-400' },
  info:     { bg: 'bg-blue-500/10 dark:bg-blue-500/20',   text: 'text-blue-600 dark:text-blue-400',   dot: 'bg-blue-500' },
}

// ─── Status visual config ─────────────────────────────────────────────────────

const STATUS_BG: Record<Camera['status'], string> = {
  online:   'from-slate-700 via-slate-800 to-slate-900',
  degraded: 'from-amber-900/60 via-slate-800 to-slate-900',
  offline:  'from-gray-800 via-gray-900 to-gray-950',
}

const STATUS_ACCENT: Record<Camera['status'], string> = {
  online:   '#22C55E',
  degraded: '#F59E0B',
  offline:  '#6B7280',
}

const STATUS_RING: Record<Camera['status'], string> = {
  online:   'ring-green-500/30',
  degraded: 'ring-amber-500/30',
  offline:  'ring-gray-500/20',
}

// ─── Live duration ────────────────────────────────────────────────────────────

const liveDuration = (ts: Date): string => {
  const mins = differenceInMinutes(new Date(), ts)
  if (mins < 1)  return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = differenceInHours(new Date(), ts)
  const rem = mins - hrs * 60
  return rem > 0 ? `${hrs}h ${rem}m ago` : `${hrs}h ago`
}

const LiveDuration = ({ timestamp, className }: { timestamp: Date; className?: string }) => {
  const [label, setLabel] = useState(() => liveDuration(timestamp))
  useEffect(() => {
    setLabel(liveDuration(timestamp))
    const id = window.setInterval(() => setLabel(liveDuration(timestamp)), 30_000)
    return () => window.clearInterval(id)
  }, [timestamp])
  return <span className={className}>{label}</span>
}

// ─── Camera tile ──────────────────────────────────────────────────────────────

interface CameraCardProps {
  camera: Camera
  latestAlert?: Alert
}

export const CameraCard = ({ camera, latestAlert }: CameraCardProps) => {
  const branch      = useHierarchyStore(s => s.branches.find(b => b.id === camera.branchId))
  const accent      = STATUS_ACCENT[camera.status]
  const alertSev    = latestAlert ? ALERT_SEV_COLOR[latestAlert.severity] : null
  const alertTs     = latestAlert
    ? (latestAlert.timestamp instanceof Date ? latestAlert.timestamp : new Date(latestAlert.timestamp))
    : null

  return (
    <Link
      to={`/app/devices/${camera.id}`}
      className={cn(
        'block cursor-pointer overflow-hidden rounded-xl ring-2 bg-white dark:bg-gray-900',
        'border border-gray-200 dark:border-gray-800',
        'hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200',
        STATUS_RING[camera.status],
      )}
    >
      {/* ── Tile visual ── */}
      <div className={cn('relative aspect-video bg-gradient-to-br', STATUS_BG[camera.status])}>

        {/* subtle grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        {/* center icon */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-full"
            style={{ background: `${accent}18`, border: `1.5px solid ${accent}40` }}
          >
            <CameraIcon size={20} style={{ color: accent }} />
          </div>
        </div>

        {/* CH badge — top left */}
        <div className="absolute top-2 left-2 rounded-md bg-black/50 px-1.5 py-0.5 font-mono text-[9px] font-bold text-white/80 backdrop-blur-sm">
          CH {String(camera.channelNumber).padStart(2, '0')}
        </div>

        {/* Status pill — top right */}
        <div className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-black/50 px-2 py-0.5 backdrop-blur-sm">
          <span
            className={cn('h-1.5 w-1.5 rounded-full', camera.status === 'online' ? 'animate-pulse' : '')}
            style={{ background: accent }}
          />
          <span className="text-[9px] font-semibold text-white/80 capitalize">{camera.status}</span>
        </div>

        {/* FPS + resolution — bottom right */}
        {camera.status !== 'offline' && (
          <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded bg-black/40 px-1.5 py-0.5 backdrop-blur-sm">
            <Activity size={8} className="text-white/50" />
            <span className="font-mono text-[8px] text-white/50">{camera.fps}fps</span>
          </div>
        )}

        {/* Offline overlay */}
        {camera.status === 'offline' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50">
            <WifiOff size={14} className="text-gray-400 mb-1" />
            <p className="text-[9px] text-gray-400 font-medium">Offline</p>
            <p className="text-[8px] text-gray-500 font-mono">{formatRelative(camera.lastSeen)}</p>
          </div>
        )}

        {/* Status bar at bottom */}
        <div
          className="absolute bottom-0 left-0 right-0 h-0.5"
          style={{ background: `linear-gradient(90deg, ${accent}00, ${accent}cc, ${accent}00)` }}
        />
      </div>

      {/* ── Card body ── */}
      <div className="px-3 pt-2.5 pb-2">
        <div className="flex items-start justify-between gap-1.5 mb-1">
          <p className="truncate text-xs font-semibold text-gray-900 dark:text-gray-50 leading-tight">
            {camera.name}
          </p>
          <span className="shrink-0 font-mono text-[9px] text-gray-400">{camera.resolution}</span>
        </div>

        <p className="flex items-center gap-1 text-[10px] text-gray-500 truncate mb-2">
          <MapPin size={9} className="shrink-0 text-gray-400" />
          {branch?.name ?? '—'}
        </p>

        {/* Latest alert strip */}
        {latestAlert && alertSev && alertTs ? (
          <div className={cn('flex items-start gap-1.5 rounded-lg px-2 py-1.5', alertSev.bg)}>
            <AlertTriangle size={9} className={cn('shrink-0 mt-0.5', alertSev.text)} />
            <div className="min-w-0 flex-1">
              <p className={cn('text-[9px] font-semibold leading-tight truncate', alertSev.text)}>
                {ALERT_LABEL[latestAlert.type] ?? latestAlert.message}
              </p>
              <LiveDuration timestamp={alertTs} className="text-[8px] text-gray-400 font-mono" />
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 rounded-lg bg-gray-50 dark:bg-gray-800/60 px-2 py-1.5">
            <Wifi size={9} className="text-green-500 shrink-0" />
            <span className="text-[9px] text-gray-400">No active alerts</span>
          </div>
        )}
      </div>
    </Link>
  )
}
