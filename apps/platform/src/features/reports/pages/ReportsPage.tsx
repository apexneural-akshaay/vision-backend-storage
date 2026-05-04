import { useState, useMemo } from 'react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { Download, FileText } from 'lucide-react'
import { subDays, startOfDay, format, eachDayOfInterval, isAfter } from 'date-fns'
import toast from 'react-hot-toast'
import {
  PageHeader,
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  Select,
} from '@/components/user-shared'
import { useEventsStore } from '@/stores/events.store'
import { useAlertsStore } from '@/stores/alerts.store'
import { useCamerasStore } from '@/stores/cameras.store'
import { useRoleScope } from '@/hooks/useRoleScope'
import { useAuthStore } from '@/stores/user-auth.store'
import { cn } from '@/lib/cn'

type Range = '7d' | '30d' | '90d'

const RANGE_DAYS: Record<Range, number> = { '7d': 7, '30d': 30, '90d': 90 }
const RANGES: { value: Range; label: string }[] = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
]

export const ReportsPage = () => {
  const user = useAuthStore(s => s.user)
  const { regions, branches, macs, filterEvents, filterAlerts, filterCameras } = useRoleScope()
  const [range, setRange] = useState<Range>('30d')
  const [regionId, setRegionId] = useState<string>('')
  const [branchId, setBranchId] = useState<string>('')
  const [macId, setMacId] = useState<string>('')
  const allEvents = useEventsStore(s => s.events)
  const allAlerts = useAlertsStore(s => s.alerts)
  const allCameras = useCamerasStore(s => s.cameras)
  const zones = useCamerasStore(s => s.zones)

  const events = filterEvents(allEvents)
  const alerts = filterAlerts(allAlerts)
  const cameras = filterCameras(allCameras)

  const threshold = subDays(new Date(), RANGE_DAYS[range])

  const scopedEvents = useMemo(() => {
    let r = events.filter(e => isAfter(e.timestamp, threshold))
    if (regionId) r = r.filter(e => e.regionId === regionId)
    if (branchId) r = r.filter(e => e.branchId === branchId)
    if (macId) r = r.filter(e => e.macId === macId)
    return r
  }, [events, threshold, regionId, branchId, macId])

  const totalEvents = scopedEvents.length
  const violations = scopedEvents.filter(e => e.type === 'ppe_violation').length
  const people = scopedEvents.filter(e => e.type === 'person_detected').length + violations
  const compliance =
    people > 0 ? Math.max(0, Math.round(((people - violations) / people) * 100)) : 100
  const onlineCameras = cameras.filter(c => c.status !== 'offline').length

  const activeAlertCount = alerts.filter(a => a.status === 'active').length
  const ackAlerts = alerts.filter(a => a.acknowledgedAt)
  const avgResponseMin =
    ackAlerts.length > 0
      ? Math.round(
          ackAlerts
            .map(a => (a.acknowledgedAt!.getTime() - a.timestamp.getTime()) / 60_000)
            .reduce((s, m) => s + m, 0) / ackAlerts.length,
        )
      : 0

  const eventsByDay = useMemo(() => {
    const days = eachDayOfInterval({ start: threshold, end: new Date() })
    return days.map(d => {
      const dayStart = startOfDay(d)
      const dayEnd = new Date(dayStart.getTime() + 86_400_000)
      const pt: Record<string, number | string> = {
        date: format(dayStart, 'MMM d'),
        critical: 0,
        warning: 0,
        info: 0,
      }
      for (const e of scopedEvents) {
        if (e.timestamp >= dayStart && e.timestamp < dayEnd) {
          pt[e.severity] = (pt[e.severity] as number) + 1
        }
      }
      return pt
    })
  }, [scopedEvents, threshold])

  const byType = useMemo(() => {
    const typeLabels: Record<string, string> = {
      ppe_violation: 'PPE violation',
      zone_intrusion: 'Zone intrusion',
      person_detected: 'Person detected',
      vehicle_detected: 'Vehicle detected',
    }
    const counts = new Map<string, number>()
    for (const e of scopedEvents) counts.set(e.type, (counts.get(e.type) ?? 0) + 1)
    return Array.from(counts.entries())
      .map(([type, count]) => ({ type: typeLabels[type] ?? type, count }))
      .sort((a, b) => b.count - a.count)
  }, [scopedEvents])

  const byZone = useMemo(() => {
    const zoneAgg = new Map<string, { total: number; violations: number }>()
    for (const e of scopedEvents) {
      if (!e.zoneId) continue
      const name = zones.find(z => z.id === e.zoneId)?.name ?? 'Unknown'
      const a = zoneAgg.get(name) ?? { total: 0, violations: 0 }
      a.total += 1
      if (e.type === 'ppe_violation') a.violations += 1
      zoneAgg.set(name, a)
    }
    return Array.from(zoneAgg.entries()).map(([zone, a]) => ({
      zone,
      compliance: a.total > 0 ? Math.round(((a.total - a.violations) / a.total) * 100) : 100,
    }))
  }, [scopedEvents, zones])

  const alertsByBranch = useMemo(() => {
    const agg = new Map<string, number>()
    for (const a of alerts) {
      if (!a.branchId) continue
      if (!isAfter(a.timestamp, threshold)) continue
      const name = branches.find(b => b.id === a.branchId)?.name ?? 'Unknown'
      agg.set(name, (agg.get(name) ?? 0) + 1)
    }
    return Array.from(agg.entries()).map(([branch, count]) => ({ branch, count }))
  }, [alerts, threshold, branches])

  const exportCsv = () => {
    const header = ['id', 'timestamp', 'type', 'severity', 'branch', 'mac', 'camera', 'zone', 'confidence', 'feedback']
    const rows = scopedEvents.map(e => [
      e.id,
      e.timestamp.toISOString(),
      e.type,
      e.severity,
      branches.find(b => b.id === e.branchId)?.name ?? '',
      macs.find(m => m.id === e.macId)?.displayName ?? '',
      e.cameraName,
      e.zoneName ?? '',
      e.confidence.toFixed(3),
      e.feedback ?? '',
    ])
    const csv = [header, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `vision-events-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Export started')
  }

  const exportPdf = () => {
    toast.success("PDF export queued — you'll get an email when it's ready")
  }

  const branchesInScope = regionId ? branches.filter(b => b.regionId === regionId) : branches
  const macsInScope = branchId
    ? macs.filter(m => m.branchId === branchId)
    : regionId
      ? macs.filter(m => m.regionId === regionId)
      : macs

  return (
    <div>
      <PageHeader title="Reports" description="Safety analytics and compliance trends" />

      <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-3 md:px-6">
        <div className="inline-flex rounded-lg bg-gray-100 dark:bg-gray-800 p-1">
          {RANGES.map(r => (
            <button
              key={r.value}
              onClick={() => setRange(r.value)}
              className={cn(
                'cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                range === r.value
                  ? 'bg-white text-gray-900 shadow-sm dark:bg-gray-700 dark:text-gray-50'
                  : 'text-gray-500 hover:text-gray-900 dark:text-gray-400',
              )}
            >
              {r.label}
            </button>
          ))}
        </div>

        {user?.role === 'Owner' && (
          <Select
            className="max-w-[180px]"
            value={regionId}
            onChange={e => {
              setRegionId(e.target.value)
              setBranchId('')
              setMacId('')
            }}
            options={[
              { value: '', label: 'All regions' },
              ...regions.map(r => ({ value: r.id, label: r.name })),
            ]}
          />
        )}
        {(user?.role === 'Owner' || user?.role === 'RegionManager') && (
          <Select
            className="max-w-[200px]"
            value={branchId}
            onChange={e => {
              setBranchId(e.target.value)
              setMacId('')
            }}
            options={[
              { value: '', label: 'All branches' },
              ...branchesInScope.map(b => ({ value: b.id, label: b.name })),
            ]}
          />
        )}
        <Select
          className="max-w-[200px]"
          value={macId}
          onChange={e => setMacId(e.target.value)}
          options={[
            { value: '', label: 'All Macs' },
            ...macsInScope.map(m => ({ value: m.id, label: m.displayName })),
          ]}
        />

        <div className="ml-auto flex gap-2">
          <Button variant="secondary" leftIcon={<Download size={14} />} size="sm" onClick={exportCsv}>
            Export CSV
          </Button>
          <Button variant="ghost" leftIcon={<FileText size={14} />} size="sm" onClick={exportPdf}>
            Export PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 p-4 md:grid-cols-4 md:gap-4 md:p-6">
        <Metric label="Total events" value={totalEvents.toString()} />
        <Metric
          label="PPE compliance"
          value={`${compliance}%`}
          tone={compliance >= 90 ? 'good' : compliance >= 70 ? 'warn' : 'bad'}
        />
        <Metric label="Cameras online" value={`${onlineCameras}/${cameras.length}`} />
        <Metric
          label="Avg response"
          value={avgResponseMin > 0 ? `${avgResponseMin}m` : '—'}
          hint={`${activeAlertCount} active alerts`}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 p-4 pt-0 md:grid-cols-2 md:gap-6 md:p-6 md:pt-0">
        <Card>
          <CardHeader><CardTitle>Events over time</CardTitle></CardHeader>
          <CardBody>
            <div className="h-64 w-full">
              <ResponsiveContainer>
                <AreaChart data={eventsByDay} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-800" />
                  <XAxis dataKey="date" className="text-xs" />
                  <YAxis className="text-xs" allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Area dataKey="critical" stackId="1" stroke="#ef4444" fill="#ef4444" fillOpacity={0.3} />
                  <Area dataKey="warning" stackId="1" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.3} />
                  <Area dataKey="info" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader><CardTitle>Events by type</CardTitle></CardHeader>
          <CardBody>
            <div className="h-64 w-full">
              <ResponsiveContainer>
                <BarChart data={byType} layout="vertical" margin={{ top: 10, right: 10, left: 40, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-800" />
                  <XAxis type="number" className="text-xs" />
                  <YAxis type="category" dataKey="type" width={110} className="text-xs" />
                  <Tooltip />
                  <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader><CardTitle>Compliance by zone</CardTitle></CardHeader>
          <CardBody>
            <div className="h-64 w-full">
              <ResponsiveContainer>
                <BarChart data={byZone} layout="vertical" margin={{ top: 10, right: 10, left: 40, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-800" />
                  <XAxis type="number" domain={[0, 100]} className="text-xs" />
                  <YAxis type="category" dataKey="zone" width={110} className="text-xs" />
                  <Tooltip formatter={(v) => `${v}%`} />
                  <Bar dataKey="compliance" fill="#10b981" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader><CardTitle>Alerts by branch</CardTitle></CardHeader>
          <CardBody>
            <div className="h-64 w-full">
              <ResponsiveContainer>
                <BarChart data={alertsByBranch} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-800" />
                  <XAxis dataKey="branch" className="text-xs" />
                  <YAxis className="text-xs" allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}

const Metric = ({
  label,
  value,
  tone,
  hint,
}: {
  label: string
  value: string
  tone?: 'good' | 'warn' | 'bad'
  hint?: string
}) => (
  <Card>
    <div className="px-4 py-3">
      <p className="text-xs text-gray-500">{label}</p>
      <p
        className={cn(
          'mt-1 text-2xl font-semibold',
          tone === 'good' && 'text-emerald-600 dark:text-emerald-400',
          tone === 'warn' && 'text-amber-600 dark:text-amber-400',
          tone === 'bad' && 'text-red-600 dark:text-red-400',
          !tone && 'text-gray-900 dark:text-gray-50',
        )}
      >
        {value}
      </p>
      {hint && <p className="mt-0.5 text-xs text-gray-400">{hint}</p>}
    </div>
  </Card>
)
