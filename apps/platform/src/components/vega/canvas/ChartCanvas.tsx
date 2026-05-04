import { Download, Copy, BarChart2 } from 'lucide-react'
import toast from 'react-hot-toast'
import {
  ResponsiveContainer,
  BarChart, Bar,
  LineChart, Line,
  AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts'
import type { ChartOutput } from '@/types/vega'

interface Props { output: ChartOutput }

export const ChartCanvas = ({ output }: Props) => {
  const axisStyle = { fontSize: 11, fill: '#9ca3af' }
  const grid    = <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" className="dark:stroke-gray-800" />
  const xAxis   = <XAxis dataKey={output.xKey} tick={axisStyle} tickLine={false} axisLine={false} />
  const yAxis   = <YAxis tick={axisStyle} tickLine={false} axisLine={false} width={32} />
  const tooltip = <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
  const legend  = output.yKeys.length > 1 ? <Legend wrapperStyle={{ fontSize: 11 }} /> : null

  const downloadCsv = () => {
    const headers = [output.xKey, ...output.yKeys.map(y => y.label)]
    const rows    = output.data.map(row => [row[output.xKey], ...output.yKeys.map(y => row[y.key] ?? '')])
    const csv     = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob    = new Blob([csv], { type: 'text/csv' })
    const url     = URL.createObjectURL(blob)
    const a       = document.createElement('a')
    a.href = url; a.download = `vega-${output.title.toLowerCase().replace(/\s+/g, '-')}.csv`; a.click()
    URL.revokeObjectURL(url)
    toast.success('CSV downloaded')
  }

  const copy = () => { navigator.clipboard.writeText(output.narrative); toast.success('Insight copied') }

  return (
    <div className="flex h-full flex-col gap-0">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white px-6 py-4 dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/10">
            <BarChart2 size={16} className="text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-50">{output.title}</p>
            {output.subtitle && <p className="text-xs text-gray-500 dark:text-gray-400">{output.subtitle}</p>}
            <p className="mt-0.5 text-[11px] text-gray-400">Generated {output.generatedAt}</p>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="flex-1 min-h-0 px-6 pt-5 pb-2">
        <div className="h-full rounded-xl border border-gray-100 bg-gray-50/60 p-4 dark:border-gray-800 dark:bg-gray-900/40">
          <ResponsiveContainer width="100%" height="100%">
            {output.chartType === 'line' ? (
              <LineChart data={output.data} margin={{ top: 6, right: 16, left: 0, bottom: 0 }}>
                {grid}{xAxis}{yAxis}{tooltip}{legend}
                {output.yKeys.map(y => (
                  <Line key={y.key} type="monotone" dataKey={y.key} name={y.label}
                    stroke={y.color} strokeWidth={2.5} dot={false} />
                ))}
              </LineChart>
            ) : output.chartType === 'area' ? (
              <AreaChart data={output.data} margin={{ top: 6, right: 16, left: 0, bottom: 0 }}>
                {grid}{xAxis}{yAxis}{tooltip}{legend}
                {output.yKeys.map(y => (
                  <Area key={y.key} type="monotone" dataKey={y.key} name={y.label}
                    stroke={y.color} fill={y.color} fillOpacity={0.12} strokeWidth={2.5} />
                ))}
              </AreaChart>
            ) : (
              <BarChart data={output.data} margin={{ top: 6, right: 16, left: 0, bottom: 0 }}>
                {grid}{xAxis}{yAxis}{tooltip}{legend}
                {output.yKeys.map(y => (
                  <Bar key={y.key} dataKey={y.key} name={y.label}
                    fill={y.color} radius={[4, 4, 0, 0]} maxBarSize={48} />
                ))}
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Narrative */}
      <div className="px-6 py-4">
        <p className="text-xs leading-relaxed text-gray-600 dark:text-gray-300">{output.narrative}</p>
      </div>

      {/* Toolbar */}
      <div className="flex gap-2 border-t border-gray-200 bg-white px-6 py-3 dark:border-gray-800 dark:bg-gray-900">
        <button type="button" onClick={downloadCsv}
          className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700">
          <Download size={12} /> Download CSV
        </button>
        <button type="button" onClick={copy}
          className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700">
          <Copy size={12} /> Copy insight
        </button>
      </div>
    </div>
  )
}
