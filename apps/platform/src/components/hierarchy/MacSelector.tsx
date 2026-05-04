import { cn } from '@/lib/cn'
import { StatusDot } from '@/components/user-shared'
import type { MacDevice } from '@/types'

interface MacSelectorProps {
  macs: MacDevice[]
  selectedMacId: string | null
  onSelect: (macId: string) => void
  variant?: 'tabs' | 'cards'
  className?: string
}

export const MacSelector = ({
  macs,
  selectedMacId,
  onSelect,
  variant = 'tabs',
  className,
}: MacSelectorProps) => {
  if (macs.length === 0) {
    return (
      <p className={cn('text-sm text-gray-500', className)}>
        No Mac units paired for this branch yet.
      </p>
    )
  }

  if (variant === 'cards') {
    return (
      <div
        className={cn(
          'grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3',
          className,
        )}
      >
        {macs.map(mac => {
          const active = mac.id === selectedMacId
          return (
            <button
              key={mac.id}
              type="button"
              onClick={() => onSelect(mac.id)}
              className={cn(
                'flex items-start justify-between rounded-xl border p-4 text-left cursor-pointer transition-all',
                active
                  ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10'
                  : 'border-gray-200 bg-white hover:border-brand-300 dark:border-gray-800 dark:bg-gray-900',
              )}
            >
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-50">
                  {mac.displayName}
                </p>
                <p className="mt-0.5 text-xs text-gray-500">
                  {mac.model} · {mac.cameraCount} cameras
                </p>
                <div className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                  <StatusDot status={mac.status} pulse={mac.status === 'online'} />
                  {mac.status}
                </div>
              </div>
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <div
      role="tablist"
      className={cn(
        'inline-flex rounded-lg bg-gray-100 p-1 dark:bg-gray-800',
        className,
      )}
    >
      {macs.map(mac => {
        const active = mac.id === selectedMacId
        return (
          <button
            key={mac.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(mac.id)}
            className={cn(
              'inline-flex items-center gap-1.5 cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
              active
                ? 'bg-white text-gray-900 shadow-sm dark:bg-gray-700 dark:text-gray-50'
                : 'text-gray-500 hover:text-gray-900 dark:text-gray-400',
            )}
          >
            <StatusDot status={mac.status} pulse={active && mac.status === 'online'} />
            <span className="max-w-[180px] truncate">{mac.displayName}</span>
          </button>
        )
      })}
    </div>
  )
}
