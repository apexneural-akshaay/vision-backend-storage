import { AlertOctagon, AlertTriangle, Info, CheckCheck } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useVegaStore } from '@/stores/vega.store'
import type { Insight, InsightSeverity } from '@/types/vega'

const SEV_META: Record<InsightSeverity, { icon: typeof AlertOctagon; color: string; bg: string }> = {
  critical: { icon: AlertOctagon,  color: 'text-red-600 dark:text-red-400',    bg: 'bg-red-100 dark:bg-red-950/40'    },
  warning:  { icon: AlertTriangle, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-100 dark:bg-amber-950/40' },
  info:     { icon: Info,          color: 'text-blue-600 dark:text-blue-400',   bg: 'bg-blue-100 dark:bg-blue-950/40'  },
}

interface InsightCardProps {
  insight: Insight
}

const InsightCard = ({ insight }: InsightCardProps) => {
  const markInsightRead = useVegaStore(s => s.markInsightRead)
  const sendMessage     = useVegaStore(s => s.sendMessage)
  const setDrawerTab    = useVegaStore(s => s.setDrawerTab)
  const openPanel       = useVegaStore(s => s.openPanel)

  const { icon: Icon, color, bg } = SEV_META[insight.severity]

  const handleAction = () => {
    if (!insight.actionQuery) return
    markInsightRead(insight.id)
    openPanel()
    setDrawerTab('chat')
    sendMessage(insight.actionQuery)
  }

  return (
    <div
      className={cn(
        'rounded-xl border p-3.5 transition-colors',
        insight.read
          ? 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900'
          : 'border-gray-200 bg-white shadow-sm ring-1 ring-gray-100 dark:border-gray-600 dark:bg-gray-800 dark:ring-gray-700',
      )}
      onClick={() => markInsightRead(insight.id)}
    >
      <div className="flex items-start gap-2.5">
        <div className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-lg', bg)}>
          <Icon size={13} className={color} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className={cn('text-xs font-semibold', insight.read ? 'text-gray-700 dark:text-gray-300' : 'text-gray-900 dark:text-gray-50')}>
              {insight.title}
            </p>
            {!insight.read && (
              <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-violet-500" />
            )}
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-gray-500 dark:text-gray-400">{insight.body}</p>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[10px] text-gray-400">{insight.timestamp}</span>
            {insight.actionLabel && (
              <button
                type="button"
                onClick={e => { e.stopPropagation(); handleAction() }}
                className="cursor-pointer rounded-lg bg-violet-50 px-2 py-0.5 text-[11px] font-medium text-violet-700 transition-colors hover:bg-violet-100 dark:bg-violet-500/10 dark:text-violet-400 dark:hover:bg-violet-500/20"
              >
                {insight.actionLabel} →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export const VegaDrawerInsights = () => {
  const insights          = useVegaStore(s => s.insights)
  const markAllInsightsRead = useVegaStore(s => s.markAllInsightsRead)
  const unread            = insights.filter(i => !i.read).length

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-2.5 dark:border-gray-800">
        <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
          {unread > 0 ? `${unread} unread insight${unread !== 1 ? 's' : ''}` : 'All caught up'}
        </p>
        {unread > 0 && (
          <button
            type="button"
            onClick={markAllInsightsRead}
            className="flex cursor-pointer items-center gap-1 text-[11px] text-violet-600 hover:text-violet-700 dark:text-violet-400"
          >
            <CheckCheck size={12} />
            Mark all read
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3">
        <div className="flex flex-col gap-2">
          {insights.map(i => <InsightCard key={i.id} insight={i} />)}
        </div>
      </div>
    </div>
  )
}
