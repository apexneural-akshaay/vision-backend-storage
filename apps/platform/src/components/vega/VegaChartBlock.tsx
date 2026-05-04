import {
  ResponsiveContainer,
  BarChart, Bar,
  LineChart, Line,
  AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts'
import type { VegaChart } from '@/data/mock/vega-responses.mock'

interface VegaChartBlockProps {
  chart: VegaChart
}

export const VegaChartBlock = ({ chart }: VegaChartBlockProps) => {
  const axisStyle = { fontSize: 10, fill: '#9ca3af' }
  const grid = <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:stroke-gray-700" />
  const xAxis = <XAxis dataKey={chart.xKey} tick={axisStyle} tickLine={false} axisLine={false} />
  const yAxis = <YAxis tick={axisStyle} tickLine={false} axisLine={false} width={28} />
  const tooltip = <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e5e7eb' }} />
  const legend = chart.yKeys.length > 1 ? <Legend wrapperStyle={{ fontSize: 11 }} /> : null

  return (
    <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-900/50">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-gray-500">{chart.title}</p>
      <div className="h-44 w-full">
        <ResponsiveContainer>
          {chart.type === 'line' ? (
            <LineChart data={chart.data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              {grid}{xAxis}{yAxis}{tooltip}{legend}
              {chart.yKeys.map(y => (
                <Line key={y.key} type="monotone" dataKey={y.key} name={y.label} stroke={y.color} strokeWidth={2} dot={false} />
              ))}
            </LineChart>
          ) : chart.type === 'area' ? (
            <AreaChart data={chart.data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              {grid}{xAxis}{yAxis}{tooltip}{legend}
              {chart.yKeys.map(y => (
                <Area key={y.key} type="monotone" dataKey={y.key} name={y.label} stroke={y.color} fill={y.color} fillOpacity={0.2} strokeWidth={2} />
              ))}
            </AreaChart>
          ) : (
            <BarChart data={chart.data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              {grid}{xAxis}{yAxis}{tooltip}{legend}
              {chart.yKeys.map(y => (
                <Bar key={y.key} dataKey={y.key} name={y.label} fill={y.color} radius={[3, 3, 0, 0]} maxBarSize={36} />
              ))}
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  )
}
