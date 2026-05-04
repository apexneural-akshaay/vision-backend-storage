import { useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import {
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/user-shared'
import { useHierarchyStore } from '@/stores/hierarchy.store'
import { useEventsStore } from '@/stores/events.store'
import { useCamerasStore } from '@/stores/cameras.store'
import { cn } from '@/lib/cn'

const EVENT_TYPES = ['ppe_violation', 'zone_intrusion', 'person_detected', 'vehicle_detected']
const PIE_COLORS  = ['#ef4444', '#f59e0b', '#6366f1', '#14b8a6']

const safetyColor = (score: number) =>
  score >= 8 ? 'text-green-600 dark:text-green-400'
  : score >= 6 ? 'text-amber-600 dark:text-amber-400'
  : 'text-red-600 dark:text-red-400'

export const SiteDetailAnalyticsPage = () => {
  const { branchId } = useParams<{ branchId: string }>()
  const navigate = useNavigate()

  const branches = useHierarchyStore(s => s.branches)
  const regions  = useHierarchyStore(s => s.regions)
  const macs     = useHierarchyStore(s => s.macs)
  const events   = useEventsStore(s => s.events)
  const cameras  = useCamerasStore(s => s.cameras)

  const branch  = branches.find(b => b.id === branchId)
  const region  = regions.find(r => r.id === branch?.regionId)
  const branchMacs    = macs.filter(m => m.branchId === branchId)
  const branchCameras = cameras.filter(c => c.branchId === branchId)
  const branchEvents  = events.filter(e => e.branchId === branchId)

  // Events by day — last 14 days
  const dailyData = useMemo(() => {
    return Array.from({ length: 14 }, (_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - (13 - i))
      const label = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
      const count = branchEvents.filter(e => {
        const ed = new Date(e.timestamp)
        return ed.toDateString() === d.toDateString()
      }).length
      return { date: label, events: count }
    })
  }, [branchEvents])

  // Event type breakdown for Pie
  const pieData = EVENT_TYPES.map(t => ({
    name: t.replace(/_/g, ' '),
    value: branchEvents.filter(e => e.type === t).length,
  })).filter(d => d.value > 0)

  // Safety score (0–10)
  const violations = branchEvents.filter(e => e.type === 'ppe_violation').length
  const safetyScore = branchEvents.length > 0
    ? Math.max(0, 10 - Math.round((violations / branchEvents.length) * 10))
    : 9

  // Camera uptime (mocked 85–100%)
  const cameraRows = branchCameras.map((c, i) => ({
    ...c,
    uptime: 85 + ((c.id.charCodeAt(c.id.length - 1) + i) % 16),
  }))

  if (!branch) {
    return (
      <div className="p-6">
        <button type="button" onClick={() => navigate('/app/analytics')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 cursor-pointer">
          <ArrowLeft size={14} /> Back to Analytics
        </button>
        <p className="mt-4 text-gray-500">Branch not found.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 p-4 md:p-6">
      {/* Header */}
      <div>
        <button
          type="button"
          onClick={() => navigate('/app/analytics')}
          className="mb-2 flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 cursor-pointer"
        >
          <ArrowLeft size={14} /> Analytics
        </button>
        <div className="flex flex-wrap items-baseline gap-2">
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-50">{branch.name}</h1>
          {region && (
            <span className="text-sm text-gray-400">{region.name}</span>
          )}
        </div>
      </div>

      {/* Safety score */}
      <Card>
        <CardBody>
          <div className="flex items-center gap-6">
            <div>
              <p className="text-xs text-gray-500 mb-1">Safety Score</p>
              <p className={cn('text-5xl font-black', safetyColor(safetyScore))}>
                {safetyScore}<span className="text-xl font-semibold text-gray-400">/10</span>
              </p>
            </div>
            <div className="text-sm text-gray-500">
              <p>{branchEvents.length} total events (all time)</p>
              <p>{violations} PPE violations</p>
              <p>{branchCameras.length} cameras · {branchMacs.length} Mac units</p>
            </div>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Events by day */}
        <Card>
          <CardHeader><CardTitle>Events by Day (14 days)</CardTitle></CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={dailyData}>
                <XAxis dataKey="date" tick={{ fontSize: 10 }} interval={1} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="events" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        {/* Event type breakdown */}
        <Card>
          <CardHeader><CardTitle>Event Type Breakdown</CardTitle></CardHeader>
          <CardBody>
            {pieData.length === 0 ? (
              <p className="text-sm text-gray-400 py-8 text-center">No events for this branch</p>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ percent }: { percent?: number }) => `${((percent ?? 0) * 100).toFixed(0)}%`}>
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardBody>
        </Card>
      </div>

      {/* Camera uptime */}
      <Card>
        <CardHeader><CardTitle>Camera Uptime</CardTitle></CardHeader>
        <CardBody>
          {cameraRows.length === 0 ? (
            <p className="text-sm text-gray-400">No cameras for this branch.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-left dark:border-gray-800">
                    <th className="pb-2 pr-4 font-medium text-gray-500">Camera</th>
                    <th className="pb-2 pr-4 font-medium text-gray-500">Status</th>
                    <th className="pb-2 font-medium text-gray-500">Uptime</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-gray-900">
                  {cameraRows.map(c => (
                    <tr key={c.id}>
                      <td className="py-2 pr-4 font-medium text-gray-800 dark:text-gray-200">{c.name}</td>
                      <td className="py-2 pr-4">
                        <span className={cn(
                          'rounded-full px-2 py-0.5 text-xs font-medium',
                          c.status === 'online'
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
                        )}>
                          {c.status}
                        </span>
                      </td>
                      <td className="py-2 text-gray-700 dark:text-gray-300">{c.uptime}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Mac performance */}
      <Card>
        <CardHeader><CardTitle>Mac Performance</CardTitle></CardHeader>
        <CardBody>
          {branchMacs.length === 0 ? (
            <p className="text-sm text-gray-400">No Mac units for this branch.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-left dark:border-gray-800">
                    <th className="pb-2 pr-4 font-medium text-gray-500">Mac Unit</th>
                    <th className="pb-2 pr-4 font-medium text-gray-500">Status</th>
                    <th className="pb-2 pr-4 font-medium text-gray-500">Avg CPU</th>
                    <th className="pb-2 font-medium text-gray-500">Memory</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-gray-900">
                  {branchMacs.map(m => (
                    <tr key={m.id}>
                      <td className="py-2 pr-4 font-medium text-gray-800 dark:text-gray-200">{m.displayName}</td>
                      <td className="py-2 pr-4">
                        <span className={cn(
                          'rounded-full px-2 py-0.5 text-xs font-medium',
                          m.status === 'online'
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                            : m.status === 'degraded'
                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                            : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
                        )}>
                          {m.status}
                        </span>
                      </td>
                      <td className="py-2 pr-4 text-gray-700 dark:text-gray-300">{m.cpuUsage}%</td>
                      <td className="py-2 text-gray-700 dark:text-gray-300">{m.memoryUsage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
