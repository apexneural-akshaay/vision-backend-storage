import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { cn } from '@/lib/cn'
import { StatusDot } from '@/components/user-shared'
import type { Camera, MacDevice } from '@/types'

interface MacCameraGridProps {
  mac: MacDevice
  cameras: Camera[]
  onAddChannel?: (channel: number) => void
}

/**
 * Shows 16 slots. Each slot is a camera (channels 1-16) or an empty "Not configured" placeholder.
 * Used on MacDetailPage + MacConnectivityPage and can be reused when Mac is freshly paired.
 */
export const MacCameraGrid = ({ cameras, onAddChannel }: MacCameraGridProps) => {
  const byChannel = new Map<number, Camera>()
  cameras.forEach(c => byChannel.set(c.channelNumber, c))

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-4">
      {Array.from({ length: 16 }).map((_, i) => {
        const channel = i + 1
        const cam = byChannel.get(channel)
        const key = `slot-${channel}`

        if (!cam) {
          return (
            <button
              key={key}
              type="button"
              onClick={() => onAddChannel?.(channel)}
              className={cn(
                'flex aspect-video flex-col items-center justify-center gap-1 rounded-lg border border-dashed',
                'border-gray-200 bg-gray-50 text-xs text-gray-500 cursor-pointer hover:border-brand-300 hover:bg-brand-50 hover:text-brand-600 dark:border-gray-800 dark:bg-gray-950',
              )}
              aria-label={`Add camera on channel ${channel}`}
            >
              <Plus size={16} />
              <span className="font-mono text-[11px]">CH {String(channel).padStart(2, '0')}</span>
              <span className="text-[10px]">Not configured</span>
            </button>
          )
        }

        return (
          <Link
            key={key}
            to={`/app/devices/${cam.id}`}
            className={cn(
              'relative flex aspect-video flex-col overflow-hidden rounded-lg border',
              'border-gray-200 bg-gradient-to-br from-gray-800 to-gray-950 text-white dark:border-gray-800',
              'cursor-pointer transition-shadow hover:shadow-card-hover',
            )}
          >
            <div className="absolute left-1.5 top-1.5 rounded bg-black/60 px-1 py-0.5 font-mono text-[10px]">
              CH {String(channel).padStart(2, '0')}
            </div>
            <div className="absolute right-1.5 top-1.5">
              <StatusDot status={cam.status} pulse={cam.status === 'online'} />
            </div>
            <div className="mt-auto bg-gradient-to-t from-black/80 to-transparent px-2 py-1.5">
              <p className="truncate text-[11px] font-semibold">{cam.name}</p>
              <p className="text-[10px] text-gray-300">
                {cam.fps} fps · {cam.resolution}
              </p>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
