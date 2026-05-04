import { Link } from 'react-router-dom'
import { ShieldAlert, AlertTriangle, User, Car, Camera as CameraIcon, Check, X as XIcon } from 'lucide-react'
import { Badge } from '@/components/user-shared'
import { cn } from '@/lib/cn'
import { formatRelative, formatConfidence } from '@/lib/formatters'
import { PPE_LABELS } from '@/types'
import type { VisionEvent, EventType } from '@/types'

const TYPE_ICONS: Record<EventType, typeof ShieldAlert> = {
  ppe_violation:    ShieldAlert,
  zone_intrusion:   AlertTriangle,
  person_detected:  User,
  vehicle_detected: Car,
}

const TYPE_LABELS: Record<EventType, string> = {
  ppe_violation:    'PPE Violation',
  zone_intrusion:   'Zone Intrusion',
  person_detected:  'Person Detected',
  vehicle_detected: 'Vehicle Detected',
}

const SEVERITY_STRIP: Record<string, string> = {
  critical: 'bg-red-500',
  warning:  'bg-amber-500',
  info:     'bg-blue-500',
}

const SEVERITY_ICON: Record<string, string> = {
  critical: 'text-red-500',
  warning:  'text-amber-500',
  info:     'text-blue-500',
}

const getDescription = (event: VisionEvent): string => {
  if (event.type === 'ppe_violation') {
    if (event.missingPPE?.length) {
      const items = event.missingPPE.map(p => PPE_LABELS[p]).join(', ')
      return `Worker missing required PPE: ${items}`
    }
    return 'PPE compliance violation detected'
  }
  if (event.type === 'zone_intrusion') {
    return event.zoneName
      ? `Unauthorised person entered ${event.zoneName}`
      : 'Unauthorised zone access detected'
  }
  if (event.type === 'person_detected') return 'Person detected in camera field of view'
  if (event.type === 'vehicle_detected') return 'Vehicle detected on camera feed'
  return ''
}

interface EventRowProps {
  event: VisionEvent
  variant?: 'card' | 'row'
}

export const EventRow = ({ event, variant = 'card' }: EventRowProps) => {
  const Icon = TYPE_ICONS[event.type]
  const description = getDescription(event)

  // ── Table row variant (used in header-labeled desktop list) ─────────────
  if (variant === 'row') {
    return (
      <Link
        to={`/app/events/${event.id}`}
        className="grid cursor-pointer grid-cols-[56px_1fr_120px_120px_100px_60px] items-center gap-3 border-b border-gray-100 dark:border-gray-800 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800"
      >
        <div className="flex h-10 w-14 items-center justify-center overflow-hidden rounded bg-gray-900">
          {event.thumbnailUrl ? (
            <img src={event.thumbnailUrl} alt="" className="h-full w-full object-cover" onError={e => { e.currentTarget.style.display = 'none' }} />
          ) : (
            <Icon size={16} className="text-white/30" />
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate font-medium text-gray-900 dark:text-gray-50">
            {TYPE_LABELS[event.type]}
          </p>
          <p className="truncate text-xs text-gray-500">
            {event.cameraName}{event.zoneName ? ` · ${event.zoneName}` : ''}
          </p>
        </div>
        <span className="text-xs text-gray-500">{formatRelative(event.timestamp)}</span>
        <Badge tone={event.severity === 'critical' ? 'danger' : event.severity === 'warning' ? 'warning' : 'info'}>
          {event.severity}
        </Badge>
        <span className="text-xs font-mono font-medium text-gray-700 dark:text-gray-300">
          {formatConfidence(event.confidence)}
        </span>
        <span className="flex justify-end">
          {event.feedback === 'correct' && <Check size={14} className="text-emerald-500" />}
          {event.feedback === 'wrong'   && <XIcon  size={14} className="text-red-500" />}
        </span>
      </Link>
    )
  }

  // ── Camera feed card variant ─────────────────────────────────────────────
  return (
    <Link to={`/app/events/${event.id}`} className="group block cursor-pointer">
      <div className={cn(
        'overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900',
        'transition-all duration-150 hover:shadow-lg hover:border-gray-300 dark:hover:border-gray-700',
      )}>
        {/* Camera feed thumbnail */}
        <div className="relative aspect-video bg-gray-950 overflow-hidden">
          {event.thumbnailUrl ? (
            <img
              src={event.thumbnailUrl}
              alt={`${event.cameraName} — ${TYPE_LABELS[event.type]}`}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              onError={e => { e.currentTarget.style.display = 'none' }}
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-gray-900 to-gray-950">
              <Icon size={32} className="text-white/15" />
            </div>
          )}

          {/* Severity strip top */}
          <div className={cn('absolute left-0 top-0 h-1 w-full', SEVERITY_STRIP[event.severity])} />

          {/* Camera name — bottom left */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent px-2.5 pb-2 pt-5">
            <div className="flex items-center gap-1">
              <CameraIcon size={9} className="shrink-0 text-white/70" />
              <span className="truncate text-[10px] font-medium text-white/90">{event.cameraName}</span>
              {event.zoneName && (
                <span className="shrink-0 text-[10px] text-white/60">· {event.zoneName}</span>
              )}
            </div>
          </div>

          {/* Timestamp — top right */}
          <div className="absolute right-2 top-2.5">
            <span className="rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-mono text-white/80">
              {formatRelative(event.timestamp)}
            </span>
          </div>
        </div>

        {/* Card body */}
        <div className="p-3">
          {/* Title row */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <Icon size={14} className={cn('shrink-0', SEVERITY_ICON[event.severity])} />
              <span className="truncate text-sm font-semibold text-gray-900 dark:text-gray-50">
                {TYPE_LABELS[event.type]}
              </span>
            </div>
            <Badge
              size="sm"
              tone={event.severity === 'critical' ? 'danger' : event.severity === 'warning' ? 'warning' : 'info'}
            >
              {event.severity}
            </Badge>
          </div>

          {/* Description */}
          {description && (
            <p className="mt-1.5 text-xs leading-relaxed text-gray-600 dark:text-gray-400">
              {description}
            </p>
          )}

          {/* Footer */}
          <div className="mt-2.5 flex items-center justify-between border-t border-gray-100 pt-2 dark:border-gray-800 text-xs">
            <span className={cn(
              'font-mono font-medium',
              event.confidence >= 0.85 ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-500',
            )}>
              {formatConfidence(event.confidence)} conf.
            </span>
            {event.feedback === 'correct' && (
              <span className="flex items-center gap-0.5 text-emerald-500">
                <Check size={11} /> correct
              </span>
            )}
            {event.feedback === 'wrong' && (
              <span className="flex items-center gap-0.5 text-red-500">
                <XIcon size={11} /> wrong
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
