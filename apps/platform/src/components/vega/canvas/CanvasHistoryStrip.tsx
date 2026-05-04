import { BarChart2, Activity, Shield, FileText } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { CanvasOutput } from '@/types/vega'

const TYPE_META = {
  chart:   { icon: BarChart2, label: 'Chart',   dot: 'bg-indigo-400',  ring: 'ring-indigo-200 dark:ring-indigo-800', activeTab: 'bg-indigo-50 dark:bg-indigo-950/40'  },
  metrics: { icon: Activity,  label: 'Metrics', dot: 'bg-violet-400',  ring: 'ring-violet-200 dark:ring-violet-800', activeTab: 'bg-violet-50 dark:bg-violet-950/40'  },
  risk:    { icon: Shield,    label: 'Risk',    dot: 'bg-amber-400',   ring: 'ring-amber-200 dark:ring-amber-800',   activeTab: 'bg-amber-50 dark:bg-amber-950/40'    },
  report:  { icon: FileText,  label: 'Report',  dot: 'bg-emerald-400', ring: 'ring-emerald-200 dark:ring-emerald-800', activeTab: 'bg-emerald-50 dark:bg-emerald-950/40' },
}

interface Props {
  outputs: CanvasOutput[]
  activeIndex: number | null
  onSelect: (index: number) => void
}

export const CanvasHistoryStrip = ({ outputs, activeIndex, onSelect }: Props) => {
  if (outputs.length === 0) return null

  return (
    <div className="border-t border-gray-200 bg-gray-50/80 px-4 py-3 dark:border-gray-800 dark:bg-gray-900/60">
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
        Canvas history · {outputs.length}
      </p>
      <div className="flex gap-2 overflow-x-auto pb-0.5">
        {outputs.map((output, i) => {
          const meta    = TYPE_META[output.type]
          const Icon    = meta.icon
          const isActive = i === activeIndex

          return (
            <button
              key={i}
              type="button"
              onClick={() => onSelect(i)}
              className={cn(
                'group flex shrink-0 cursor-pointer items-start gap-2 rounded-xl border p-2.5 text-left transition-all',
                'w-[130px]',
                isActive
                  ? cn('border-transparent shadow-sm ring-1', meta.ring, meta.activeTab)
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm dark:border-gray-700 dark:bg-gray-800/60',
              )}
            >
              <div className={cn(
                'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md',
                isActive ? 'bg-white/70 dark:bg-black/20' : 'bg-gray-100 dark:bg-gray-700',
              )}>
                <Icon size={11} className={isActive ? 'text-gray-700 dark:text-gray-200' : 'text-gray-400'} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', meta.dot)} />
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                    {meta.label}
                  </p>
                </div>
                <p className={cn(
                  'mt-0.5 line-clamp-2 text-[11px] leading-tight',
                  isActive ? 'font-medium text-gray-800 dark:text-gray-100' : 'text-gray-600 dark:text-gray-400',
                )}>
                  {output.title}
                </p>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
