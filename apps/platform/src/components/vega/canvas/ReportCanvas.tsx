import { CheckCircle2, AlertTriangle, XCircle, Download, FileText } from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/cn'
import type { ReportOutput, ReportSection } from '@/types/vega'

const SECTION_STYLES = {
  ok:       { border: 'border-l-emerald-400', bg: 'bg-white dark:bg-gray-900',     icon: CheckCircle2, iconColor: 'text-emerald-500', badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400' },
  warning:  { border: 'border-l-amber-400',   bg: 'bg-white dark:bg-gray-900',     icon: AlertTriangle, iconColor: 'text-amber-500',  badge: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400'       },
  critical: { border: 'border-l-red-400',     bg: 'bg-white dark:bg-gray-900',     icon: XCircle,       iconColor: 'text-red-500',    badge: 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400'              },
}

const STATUS_LABELS = { ok: 'OK', warning: 'Warning', critical: 'Critical' }

function scoreColor(s: number) { return s >= 7.5 ? '#10b981' : s >= 5 ? '#f59e0b' : '#ef4444' }
function scoreLabel(s: number) { return s >= 7.5 ? 'Good'    : s >= 5 ? 'Needs work' : 'Critical' }

function ScoreCard({ score }: { score: number }) {
  const color = scoreColor(score)
  const label = scoreLabel(score)
  const r      = 28
  const circ   = 2 * Math.PI * r
  const offset = circ - (score / 10) * circ

  return (
    <div
      className="flex shrink-0 items-center gap-3 rounded-xl border px-4 py-3"
      style={{ borderColor: `${color}30`, background: `${color}08` }}
    >
      {/* mini ring */}
      <svg width="64" height="64" viewBox="0 0 64 64" className="shrink-0">
        <circle cx="32" cy="32" r={r} stroke="#e5e7eb" strokeWidth="5" fill="none" />
        <circle
          cx="32" cy="32" r={r}
          stroke={color} strokeWidth="5" fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circ}`}
          strokeDashoffset={`${offset}`}
          transform="rotate(-90 32 32)"
          style={{ transition: 'stroke-dashoffset 0.8s ease' }}
        />
        <text x="32" y="36" textAnchor="middle" fontSize="15" fontWeight="700" fill={color}>
          {score.toFixed(1)}
        </text>
      </svg>
      <div>
        <p className="text-xs font-semibold" style={{ color }}>{label}</p>
        <p className="text-[11px] text-gray-400">Safety Score</p>
        <p className="mt-0.5 text-[11px] font-medium text-gray-500">/ 10</p>
      </div>
    </div>
  )
}

function SectionCard({ section }: { section: ReportSection }) {
  const styles = SECTION_STYLES[section.status]
  const Icon   = styles.icon

  return (
    <div className={cn(
      'flex items-start gap-3 rounded-xl border border-gray-200 border-l-4 p-3.5',
      styles.border, styles.bg,
    )}>
      <Icon size={14} className={cn('mt-0.5 shrink-0', styles.iconColor)} />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">{section.title}</p>
          <span className={cn('shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold', styles.badge)}>
            {STATUS_LABELS[section.status]}
          </span>
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-gray-500 dark:text-gray-400">{section.content}</p>
      </div>
    </div>
  )
}

interface Props { output: ReportOutput }

export const ReportCanvas = ({ output }: Props) => {
  const download = () => {
    const lines = [
      output.title, output.subtitle ?? '',
      `Safety Score: ${output.score}/10`, `Generated: ${output.generatedAt}`, '',
      ...output.sections.flatMap(s => [`[${s.status.toUpperCase()}] ${s.title}`, s.content, '']),
      'ACTION ITEMS', ...output.actions.map((a, i) => `${i + 1}. ${a}`),
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url; a.download = `vega-report-${Date.now()}.txt`; a.click()
    URL.revokeObjectURL(url)
    toast.success('Report downloaded')
  }

  return (
    <div className="flex h-full flex-col gap-0 overflow-y-auto">
      {/* ── Header card ─────────────────────────────────────── */}
      <div className="border-b border-gray-200 bg-white px-6 py-4 dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-start justify-between gap-4">
          {/* Title block */}
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-100 dark:bg-violet-500/10">
              <FileText size={16} className="text-violet-600 dark:text-violet-400" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-50">{output.title}</p>
              {output.subtitle && (
                <p className="text-xs text-gray-500 dark:text-gray-400">{output.subtitle}</p>
              )}
              <p className="mt-0.5 text-[11px] text-gray-400">Generated {output.generatedAt}</p>
            </div>
          </div>
          {/* Score card */}
          <ScoreCard score={output.score} />
        </div>
      </div>

      {/* ── Sections ────────────────────────────────────────── */}
      <div className="flex flex-col gap-2.5 px-6 py-5">
        {output.sections.map((s, i) => <SectionCard key={i} section={s} />)}
      </div>

      {/* ── Actions ─────────────────────────────────────────── */}
      {output.actions.length > 0 && (
        <div className="mx-6 mb-5 rounded-xl border border-violet-200 bg-violet-50 p-4 dark:border-violet-800/50 dark:bg-violet-950/20">
          <p className="mb-3 text-xs font-semibold text-violet-700 dark:text-violet-300">
            Recommended Actions
          </p>
          <ol className="flex flex-col gap-2">
            {output.actions.map((a, i) => (
              <li key={i} className="flex items-start gap-2.5 text-xs text-gray-700 dark:text-gray-300">
                <span className="mt-px flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-violet-200 text-[10px] font-bold text-violet-700 dark:bg-violet-500/30 dark:text-violet-300">
                  {i + 1}
                </span>
                {a}
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* ── Toolbar ─────────────────────────────────────────── */}
      <div className="border-t border-gray-200 bg-white px-6 py-3 dark:border-gray-800 dark:bg-gray-900">
        <button
          type="button"
          onClick={download}
          className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
        >
          <Download size={12} />
          Download report
        </button>
      </div>
    </div>
  )
}
