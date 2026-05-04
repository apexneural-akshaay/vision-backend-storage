import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Maximize2, Camera as CameraIcon, WifiOff } from 'lucide-react'
import { cn } from '@/lib/cn'
import { StatusDot } from '@/components/user-shared'
import { useLiveFeedSimulation } from '@/hooks/useLiveFeedSimulation'
import type { Camera, Zone } from '@/types'
import { formatRelative } from '@/lib/formatters'

interface LiveTileProps {
  camera: Camera
  zones: Zone[]
  onExpand?: () => void
  /** Makes text smaller for 16-grid cells */
  dense?: boolean
}

const bboxColor = (violating: boolean) => (violating ? '#ef4444' : '#facc15')

const pointsToPath = (pts: { x: number; y: number }[], w: number, h: number) =>
  pts.length === 0
    ? ''
    : 'M ' +
      pts.map(p => `${(p.x * w).toFixed(1)},${(p.y * h).toFixed(1)}`).join(' L ') +
      ' Z'

export const LiveTile = ({ camera, zones, onExpand, dense = false }: LiveTileProps) => {
  const boxes = useLiveFeedSimulation(camera)
  const [, setHovered] = useState(false)

  const W = 100
  const H = 100

  return (
    <div
      className={cn(
        'group relative aspect-video overflow-hidden rounded-lg border border-gray-800 bg-gradient-to-br from-gray-800 to-gray-950',
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="absolute inset-0 flex items-center justify-center">
        {camera.status === 'offline' ? (
          <WifiOff size={dense ? 20 : 32} className="text-white/20" />
        ) : (
          <CameraIcon size={dense ? 20 : 32} className="text-white/15" />
        )}
      </div>

      {camera.status !== 'offline' && (
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {zones.map(zone => (
            <g key={zone.id}>
              <path
                d={pointsToPath(zone.points, W, H)}
                fill={zone.color}
                fillOpacity={0.18}
                stroke={zone.color}
                strokeWidth={0.4}
              />
            </g>
          ))}
          {boxes.map(b => (
            <g key={b.id} className="animate-bboxPulse">
              <rect
                x={(b.x * W).toFixed(1)}
                y={(b.y * H).toFixed(1)}
                width={(b.w * W).toFixed(1)}
                height={(b.h * H).toFixed(1)}
                fill="transparent"
                stroke={bboxColor(b.violating)}
                strokeWidth={0.6}
              />
            </g>
          ))}
        </svg>
      )}

      {camera.status === 'offline' && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70 text-white">
          <div className="text-center">
            <p className={cn('font-semibold', dense ? 'text-xs' : 'text-sm')}>Offline</p>
            {!dense && (
              <p className="mt-0.5 text-[10px] text-gray-300">
                {formatRelative(camera.lastSeen)}
              </p>
            )}
          </div>
        </div>
      )}

      <div
        className={cn(
          'absolute left-1.5 top-1.5 rounded bg-black/60 px-1 py-0.5 font-mono text-white',
          dense ? 'text-[9px]' : 'text-[10px]',
        )}
      >
        CH {String(camera.channelNumber).padStart(2, '0')}
      </div>

      {camera.status !== 'offline' && !dense && (
        <div className="absolute right-1.5 top-1.5 inline-flex items-center gap-1 rounded bg-red-500 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
          Live
        </div>
      )}

      <div
        className={cn(
          'absolute inset-x-0 bottom-0 flex items-center justify-between gap-1.5 bg-gradient-to-t from-black/80 to-transparent text-white',
          dense ? 'px-1.5 py-1' : 'px-2 py-1.5',
        )}
      >
        <div className="flex min-w-0 items-center gap-1.5">
          <StatusDot status={camera.status} pulse={camera.status === 'online' && !dense} />
          <Link
            to={`/app/devices/${camera.id}`}
            className={cn(
              'block truncate font-semibold hover:underline',
              dense ? 'text-[10px]' : 'text-xs',
            )}
            onClick={e => e.stopPropagation()}
          >
            {camera.name}
          </Link>
        </div>
        {!dense && (
          <span className="shrink-0 text-[10px] text-gray-300">{camera.fps} fps</span>
        )}
        {onExpand && !dense && (
          <button
            type="button"
            onClick={onExpand}
            aria-label="Expand"
            className="cursor-pointer rounded bg-white/10 p-1 text-white transition-opacity hover:bg-white/20"
          >
            <Maximize2 size={12} />
          </button>
        )}
      </div>
    </div>
  )
}
