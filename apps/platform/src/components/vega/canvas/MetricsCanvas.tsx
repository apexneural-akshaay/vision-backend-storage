import { TrendingUp, TrendingDown, Minus, Copy, Activity } from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/cn'
import type { MetricsOutput, MetricItem } from '@/types/vega'

const STATUS_STYLES: Record<NonNullable<MetricItem['status']>, { card: string; value: string; trend: string }> = {
  good:     { card: 'border-emerald-100 bg-emerald-50/60 dark:border-emerald-800/40 dark:bg-emerald-950/20', value: 'text-emerald-700 dark:text-emerald-300', trend: 'text-emerald-600 dark:text-emerald-400' },
  warning:  { card: 'border-amber-100 bg-amber-50/60 dark:border-amber-800/40 dark:bg-amber-950/20',         value: 'text-amber-700 dark:text-amber-300',     trend: 'text-amber-600 dark:text-amber-400'     },
  critical: { card: 'border-red-100 bg-red-50/60 dark:border-red-800/40 dark:bg-red-950/20',                 value: 'text-red-700 dark:text-red-300',         trend: 'text-red-600 dark:text-red-400'         },
}

const STATUS_DOT: Record<NonNullable<MetricItem['status']>, string> = {
  good: 'bg-emerald-400', warning: 'bg-amber-400', critical: 'bg-red-400',
}

function MetricCard({ metric }: { metric: MetricItem }) {
  const status = metric.status ?? 'good'
  const s = STATUS_STYLES[status]
  const hasTrend = metric.trend !== undefined && metric.trend !== 0

  return (
    <div className={cn('rounded-xl border p-3.5', s.card)}>
      <div className="flex items-start justify-between gap-1">
        <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400 leading-tight">{metric.label}</p>
        <span className={cn('mt-0.5 h-2 w-2 shrink-0 rounded-full', STATUS_DOT[status])} />
      </div>
      <p className={cn('mt-2 text-2xl font-bold leading-none tracking-tight', s.value)}>
        {metric.value}
        {metric.unit && <span className="ml-1 text-sm font-normal text-gray-400">{metric.unit}</span>}
      </p>
      {hasTrend && (
        <div className={cn('mt-2 flex items-center gap-1 text-[11px] font-medium', s.trend)}>
          {metric.trend! > 0 ? <TrendingUp size={11} /> : metric.trend! < 0 ? <TrendingDown size={11} /> : <Minus size={11} />}
          {metric.trend! > 0 ? '+' : ''}{metric.trend}% vs last week
        </div>
      )}
    </div>
  )
}

interface Props { output: MetricsOutput }

export const MetricsCanvas = ({ output }: Props) => {
  const copy = () => { navigator.clipboard.writeText(output.summary); toast.success('Summary copied') }

  return (
    <div className="flex h-full flex-col gap-0 overflow-y-auto">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white px-6 py-4 dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-100 dark:bg-violet-500/10">
            <Activity size={16} className="text-violet-600 dark:text-violet-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-50">{output.title}</p>
            {output.subtitle && <p className="text-xs text-gray-500 dark:text-gray-400">{output.subtitle}</p>}
            <p className="mt-0.5 text-[11px] text-gray-400">Generated {output.generatedAt}</p>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 gap-3 px-6 pt-5 pb-4 lg:grid-cols-4">
        {output.metrics.map((m, i) => <MetricCard key={i} metric={m} />)}
      </div>

      {/* Summary */}
      <div className="mx-6 mb-5 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
        <p className="mb-1.5 text-xs font-semibold text-gray-700 dark:text-gray-300">Vega Analysis</p>
        <p className="text-xs leading-relaxed text-gray-600 dark:text-gray-400">{output.summary}</p>
      </div>

      {/* Toolbar */}
      <div className="flex gap-2 border-t border-gray-200 bg-white px-6 py-3 dark:border-gray-800 dark:bg-gray-900">
        <button type="button" onClick={copy}
          className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700">
          <Copy size={12} /> Copy summary
        </button>
      </div>
    </div>
  )
}
