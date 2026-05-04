import { BarChart2, FileText, Activity, Shield } from 'lucide-react'

const CAPABILITIES = [
  { icon: BarChart2, label: 'Trend Charts',      desc: 'Compliance trends, alert volumes, response times over time' },
  { icon: Activity,  label: 'Metrics Dashboard', desc: 'KPI cards with live values, trends, and status indicators'  },
  { icon: Shield,    label: 'Risk Analysis',      desc: 'Zone risk scores, heatmaps, and calibration insights'       },
  { icon: FileText,  label: 'Reports',            desc: 'Safety briefings, incident summaries, audit-ready docs'     },
]

export const CanvasEmpty = () => (
  <div className="flex h-full flex-col items-center justify-center gap-8 p-8">
    {/* Illustration */}
    <div className="flex flex-col items-center gap-3 text-center">
      <div
        className="flex h-16 w-16 items-center justify-center rounded-2xl shadow-lg"
        style={{ background: 'linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)' }}
      >
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
          <path d="M16 4L19.5 12.5L28 16L19.5 19.5L16 28L12.5 19.5L4 16L12.5 12.5L16 4Z"
            fill="white" fillOpacity="0.9" />
          <circle cx="24" cy="8" r="2.5" fill="white" fillOpacity="0.5" />
          <circle cx="8" cy="24" r="1.5" fill="white" fillOpacity="0.4" />
        </svg>
      </div>
      <div>
        <p className="text-base font-semibold text-gray-800 dark:text-gray-100">AI Canvas</p>
        <p className="mt-1 max-w-xs text-sm text-gray-500 dark:text-gray-400">
          Ask Vega a question in the chat — charts, metrics, risk maps, and reports will appear here.
        </p>
      </div>
    </div>

    {/* Capability grid */}
    <div className="grid w-full max-w-xl grid-cols-2 gap-3">
      {CAPABILITIES.map(({ icon: Icon, label, desc }) => (
        <div
          key={label}
          className="rounded-xl border border-gray-200 bg-white p-3.5 dark:border-gray-700 dark:bg-gray-900/60"
        >
          <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 dark:bg-violet-500/10">
            <Icon size={15} className="text-violet-600 dark:text-violet-400" />
          </div>
          <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">{label}</p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-gray-500 dark:text-gray-400">{desc}</p>
        </div>
      ))}
    </div>

    <p className="text-[11px] text-gray-400">
      Try: "Summarise this week's performance" or "Compare Hyderabad vs Mumbai"
    </p>
  </div>
)
