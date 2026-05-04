import { TrendingUp, TrendingDown, Minus, Shield } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { RiskOutput, ZoneRisk } from '@/types/vega'

function riskColor(r: number) { return r >= 75 ? '#ef4444' : r >= 50 ? '#f59e0b' : r >= 25 ? '#6366f1' : '#10b981' }
function riskLabel(r: number) { return r >= 75 ? 'Critical' : r >= 50 ? 'High' : r >= 25 ? 'Medium' : 'Low' }
function riskBg(r: number) {
  if (r >= 75) return 'border-red-100 bg-red-50/60 dark:border-red-800/40 dark:bg-red-950/20'
  if (r >= 50) return 'border-amber-100 bg-amber-50/60 dark:border-amber-800/40 dark:bg-amber-950/20'
  if (r >= 25) return 'border-indigo-100 bg-indigo-50/60 dark:border-indigo-800/40 dark:bg-indigo-950/20'
  return 'border-emerald-100 bg-emerald-50/60 dark:border-emerald-800/40 dark:bg-emerald-950/20'
}

function ArcGauge({ value, size = 56 }: { value: number; size?: number }) {
  const r     = (size - 8) / 2
  const cx    = size / 2
  const cy    = size / 2
  const circ  = Math.PI * r
  const pct   = Math.min(100, Math.max(0, value)) / 100
  const color = riskColor(value)

  return (
    <svg width={size} height={size / 2 + 6} viewBox={`0 0 ${size} ${size / 2 + 6}`} fill="none">
      <path d={`M4,${cy} a${r},${r} 0 0,1 ${size - 8},0`} stroke="#e5e7eb" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={`M4,${cy} a${r},${r} 0 0,1 ${size - 8},0`} stroke={color} strokeWidth={5} fill="none" strokeLinecap="round"
        strokeDasharray={`${circ}`} strokeDashoffset={`${circ - pct * circ}`}
        style={{ transition: 'stroke-dashoffset 0.6s ease' }} />
    </svg>
  )
}

function ZoneCard({ zone }: { zone: ZoneRisk }) {
  return (
    <div className={cn('rounded-xl border p-3.5', riskBg(zone.risk))}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-gray-800 dark:text-gray-200">{zone.name}</p>
          <div className="mt-1 flex items-center gap-1.5">
            <span className="inline-block rounded-full px-1.5 py-0.5 text-[10px] font-semibold text-white"
              style={{ background: riskColor(zone.risk) }}>
              {riskLabel(zone.risk)}
            </span>
            {zone.trend === 'up'   && <TrendingUp   size={10} className="text-red-500"     />}
            {zone.trend === 'down' && <TrendingDown  size={10} className="text-emerald-500" />}
            {zone.trend === 'flat' && <Minus         size={10} className="text-gray-400"    />}
          </div>
          <p className="mt-1.5 text-[11px] text-gray-500">{zone.alerts} alert{zone.alerts !== 1 ? 's' : ''} / 7d</p>
        </div>
        <div className="flex flex-col items-center shrink-0">
          <ArcGauge value={zone.risk} size={56} />
          <p className="text-sm font-bold leading-none" style={{ color: riskColor(zone.risk) }}>{zone.risk}</p>
        </div>
      </div>
    </div>
  )
}

function OverallGauge({ value }: { value: number }) {
  const r     = 32
  const circ  = 2 * Math.PI * r
  const color = riskColor(value)
  return (
    <div className="flex shrink-0 items-center gap-3 rounded-xl border px-4 py-3"
      style={{ borderColor: `${color}30`, background: `${color}08` }}>
      <svg width="72" height="72" viewBox="0 0 72 72">
        <circle cx="36" cy="36" r={r} stroke="#e5e7eb" strokeWidth="6" fill="none" />
        <circle cx="36" cy="36" r={r} stroke={color} strokeWidth="6" fill="none" strokeLinecap="round"
          strokeDasharray={`${circ}`} strokeDashoffset={`${circ - (value / 100) * circ}`}
          transform="rotate(-90 36 36)" style={{ transition: 'stroke-dashoffset 0.8s ease' }} />
        <text x="36" y="40" textAnchor="middle" fontSize="18" fontWeight="700" fill={color}>{value}</text>
      </svg>
      <div>
        <p className="text-xs font-semibold" style={{ color }}>{riskLabel(value)}</p>
        <p className="text-[11px] text-gray-400">Overall Risk</p>
      </div>
    </div>
  )
}

interface Props { output: RiskOutput }

export const RiskCanvas = ({ output }: Props) => (
  <div className="flex h-full flex-col gap-0 overflow-y-auto">
    {/* Header */}
    <div className="border-b border-gray-200 bg-white px-6 py-4 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-500/10">
            <Shield size={16} className="text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-50">{output.title}</p>
            <p className="mt-0.5 text-[11px] text-gray-400">Generated {output.generatedAt}</p>
          </div>
        </div>
        <OverallGauge value={output.overallRisk} />
      </div>
    </div>

    {/* Zone grid */}
    <div className="grid grid-cols-2 gap-3 px-6 pt-5 pb-4 lg:grid-cols-3">
      {output.zones.map(z => <ZoneCard key={z.name} zone={z} />)}
    </div>

    {/* Narrative */}
    <div className="mx-6 mb-5 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
      <p className="mb-1.5 text-xs font-semibold text-gray-700 dark:text-gray-300">Vega Analysis</p>
      <p className="text-xs leading-relaxed text-gray-600 dark:text-gray-400">{output.narrative}</p>
    </div>
  </div>
)
