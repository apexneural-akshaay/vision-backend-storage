import { cn } from '@/lib/cn'

interface StatusDotProps {
  status: 'online' | 'offline' | 'degraded'
  size?: 'sm' | 'md'
  pulse?: boolean
}

const colors = {
  online:   'bg-emerald-500',
  offline:  'bg-gray-400',
  degraded: 'bg-amber-500',
}

export const StatusDot = ({ status, size = 'sm', pulse = true }: StatusDotProps) => (
  <span className="relative inline-flex">
    {pulse && status === 'online' && (
      <span
        className={cn(
          'absolute inline-flex rounded-full opacity-60 animate-ping',
          size === 'sm' ? 'h-2 w-2' : 'h-2.5 w-2.5',
          colors[status],
        )}
      />
    )}
    <span
      className={cn(
        'relative inline-block rounded-full',
        size === 'sm' ? 'h-2 w-2' : 'h-2.5 w-2.5',
        colors[status],
      )}
    />
  </span>
)
