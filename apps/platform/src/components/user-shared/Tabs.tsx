import { cn } from '@/lib/cn'

export interface TabItem<T extends string = string> {
  value: T
  label: string
  count?: number
}

interface TabsProps<T extends string> {
  items: TabItem<T>[]
  value: T
  onChange: (v: T) => void
  variant?: 'underline' | 'pill'
  fullWidth?: boolean
  className?: string
}

export function Tabs<T extends string>({
  items,
  value,
  onChange,
  variant = 'underline',
  fullWidth = false,
  className,
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      className={cn(
        variant === 'underline'
          ? 'flex gap-1 border-b border-gray-200 dark:border-gray-800 overflow-x-auto'
          : 'inline-flex rounded-lg bg-gray-100 dark:bg-gray-800 p-1 gap-1',
        fullWidth && 'w-full',
        className,
      )}
    >
      {items.map(item => {
        const active = value === item.value
        if (variant === 'underline') {
          return (
            <button
              key={item.value}
              role="tab"
              aria-selected={active}
              onClick={() => onChange(item.value)}
              className={cn(
                'relative cursor-pointer px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors',
                'focus-visible:outline-none',
                active
                  ? 'text-brand-600 dark:text-brand-400'
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200',
                fullWidth && 'flex-1',
              )}
            >
              <span className="inline-flex items-center gap-1.5">
                {item.label}
                {item.count != null && (
                  <span
                    className={cn(
                      'rounded-full px-1.5 py-0.5 text-xs font-semibold',
                      active
                        ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300'
                        : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
                    )}
                  >
                    {item.count}
                  </span>
                )}
              </span>
              {active && (
                <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-brand-500" />
              )}
            </button>
          )
        }
        return (
          <button
            key={item.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={cn(
              'cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
              active
                ? 'bg-white text-gray-900 shadow-sm dark:bg-gray-700 dark:text-gray-50'
                : 'text-gray-600 hover:text-gray-900 dark:text-gray-300',
              fullWidth && 'flex-1',
            )}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
