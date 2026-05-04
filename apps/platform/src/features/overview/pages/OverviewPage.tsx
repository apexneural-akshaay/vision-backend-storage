import { Link } from 'react-router-dom'
import {
  ChevronRight,
  Camera as CameraIcon,
  MonitorSmartphone,
  ShieldAlert,
  Zap,
} from 'lucide-react'
import { startOfDay, isAfter } from 'date-fns'
import { cn } from '@/lib/cn'
import {
  PageHeader,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
} from '@/components/user-shared'
import { ALERT_ICONS, SEVERITY_META, alertCta } from '@/lib/alerts.helpers'
import { useAuthStore } from '@/stores/user-auth.store'
import { useRoleScope } from '@/hooks/useRoleScope'
import { useCamerasStore } from '@/stores/cameras.store'
import { useEventsStore } from '@/stores/events.store'
import { useAlertsStore } from '@/stores/alerts.store'
import { formatRelative } from '@/lib/formatters'
import type { Region, Branch } from '@/types'

const Metric = ({
  label,
  value,
  hint,
  tone,
}: {
  label: string
  value: string | number
  hint?: string
  tone?: 'good' | 'warn' | 'bad'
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

const complianceFor = (events: ReturnType<typeof useEventsStore.getState>['events']) => {
  const people = events.filter(
    e => e.type === 'person_detected' || e.type === 'ppe_violation',
  ).length
  const violations = events.filter(e => e.type === 'ppe_violation').length
  if (people === 0) return 100
  return Math.max(0, Math.round(((people - violations) / people) * 100))
}

export const OverviewPage = () => {
  const user = useAuthStore(s => s.user)
  const { regions, branches, macs, filterAlerts, filterEvents } = useRoleScope()
  const cameras = useCamerasStore(s => s.cameras)
  const events = useEventsStore(s => s.events)
  const alerts = useAlertsStore(s => s.alerts)

  if (!user) return null

  const scopedAlerts = filterAlerts(alerts)
  const scopedEvents = filterEvents(events)

  // Today events
  const todayStart = startOfDay(new Date())
  const todayEvents = scopedEvents.filter(e => isAfter(e.timestamp, todayStart))

  const scopedCameras = cameras.filter(c => {
    if (user.role === 'Owner') return true
    if (user.role === 'RegionManager') return c.regionId === user.regionId
    return c.branchId === user.branchId
  })

  const onlineMacs = macs.filter(m => m.status === 'online').length
  const offlineMacs = macs.filter(m => m.status === 'offline').length
  const activeAlerts = scopedAlerts.filter(a => a.status === 'active').length
  const compliance = complianceFor(scopedEvents)

  const regionSummary = regions.map(r => {
    const regionBranches = branches.filter(b => b.regionId === r.id)
    const regionMacs = macs.filter(m => m.regionId === r.id)
    const regionOnline = regionMacs.filter(m => m.status === 'online').length
    const regionAlerts = scopedAlerts.filter(
      a => a.regionId === r.id && a.status === 'active',
    ).length
    const regionEvents = scopedEvents.filter(e => e.regionId === r.id)
    const regionCompliance = complianceFor(regionEvents)
    return {
      region: r,
      branches: regionBranches.length,
      macs: regionMacs.length,
      onlineMacs: regionOnline,
      activeAlerts: regionAlerts,
      compliance: regionCompliance,
    }
  })

  const branchSummary = branches.map(b => {
    const branchMacs = macs.filter(m => m.branchId === b.id)
    const branchOnline = branchMacs.filter(m => m.status === 'online').length
    const branchCameras = cameras.filter(c => c.branchId === b.id)
    const branchAlerts = scopedAlerts.filter(
      a => a.branchId === b.id && a.status === 'active',
    ).length
    const branchEvents = scopedEvents.filter(e => e.branchId === b.id)
    const branchCompliance = complianceFor(branchEvents)
    return {
      branch: b,
      macs: branchMacs.length,
      onlineMacs: branchOnline,
      cameras: branchCameras.length,
      activeAlerts: branchAlerts,
      compliance: branchCompliance,
    }
  })

  const recentAlerts = scopedAlerts
    .filter(a => a.severity !== 'info')
    .slice(0, 5)

  return (
    <div>
      <PageHeader back
        title="Overview"
        description={
          user.role === 'Owner'
            ? 'Organization-wide safety monitoring'
            : 'Region-wide safety monitoring'
        }
      />

      <div className="flex flex-col gap-4 p-4 md:gap-6 md:p-6">
        {/* Metric cards */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Metric
            label="Mac units"
            value={`${onlineMacs}/${macs.length}`}
            hint={`${offlineMacs} offline`}
            tone={offlineMacs > 0 ? 'warn' : 'good'}
          />
          <Metric
            label="Cameras"
            value={scopedCameras.length}
            hint={`${scopedCameras.filter(c => c.status !== 'online').length} need attention`}
          />
          <Metric
            label="Events today"
            value={todayEvents.length}
            hint={`${scopedEvents.length} last 30 days`}
          />
          <Metric
            label="Active alerts"
            value={activeAlerts}
            tone={activeAlerts === 0 ? 'good' : activeAlerts > 5 ? 'bad' : 'warn'}
          />
          <div className="md:col-span-2">
            <Metric
              label="PPE compliance"
              value={`${compliance}%`}
              tone={compliance >= 90 ? 'good' : compliance >= 70 ? 'warn' : 'bad'}
            />
          </div>
        </div>

        {/* Region/branch table */}
        {user.role === 'Owner' ? (
          <RegionTable data={regionSummary} />
        ) : (
          <BranchTable data={branchSummary} />
        )}

        {/* Mac health heatmap */}
        <Card>
          <CardHeader><CardTitle>Mac health heatmap</CardTitle></CardHeader>
          <CardBody>
            <div className="flex flex-col gap-3">
              {branches.map(branch => {
                const bMacs = macs.filter(m => m.branchId === branch.id)
                if (bMacs.length === 0) return null
                return (
                  <div key={branch.id}>
                    <p className="mb-1.5 text-xs font-medium text-gray-500">
                      {branch.name}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {bMacs.map(mac => {
                        const color =
                          mac.status === 'offline'
                            ? 'bg-gray-300 dark:bg-gray-700'
                            : mac.cpuUsage >= 85
                              ? 'bg-red-500'
                              : mac.cpuUsage >= 70
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                        return (
                          <Link
                            key={mac.id}
                            to={`/app/macs/${mac.id}`}
                            title={`${mac.displayName} · CPU ${mac.cpuUsage}%`}
                            className={cn(
                              'inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium cursor-pointer transition-opacity hover:opacity-80 text-white',
                              color,
                            )}
                          >
                            <span className="truncate max-w-[140px]">{mac.displayName}</span>
                            <span>· {mac.status === 'offline' ? 'off' : `${mac.cpuUsage}%`}</span>
                          </Link>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="mt-4 flex flex-wrap gap-3 border-t border-gray-100 dark:border-gray-800 pt-3 text-[11px] text-gray-500">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> Healthy (&lt;70%)
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-amber-500" /> Warm (70-84%)
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-red-500" /> Hot (≥85%)
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-gray-400" /> Offline
              </span>
            </div>
          </CardBody>
        </Card>

        {/* Recent alerts */}
        <Card>
          <CardHeader>
            <CardTitle>Recent critical & warning alerts</CardTitle>
            <Link
              to="/app/alerts"
              className="text-xs font-medium text-brand-600 hover:text-brand-700"
            >
              View all →
            </Link>
          </CardHeader>
          <CardBody className="!p-0">
            {recentAlerts.length === 0 ? (
              <p className="px-5 py-6 text-center text-sm text-gray-500">
                No recent alerts. All clear.
              </p>
            ) : (
              <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                {recentAlerts.map(a => {
                  const Icon = ALERT_ICONS[a.type]
                  const meta = SEVERITY_META[a.severity]
                  const cta = alertCta(a)
                  return (
                    <li key={a.id}>
                      <Link
                        to={cta.path}
                        className="flex items-start gap-3 px-5 py-3 text-sm hover:bg-gray-50 dark:hover:bg-gray-800"
                      >
                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${meta.bgClass}`}>
                          <Icon size={16} className={meta.iconClass} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium text-gray-900 dark:text-gray-50">
                            {a.title}
                          </p>
                          <p className="truncate text-xs text-gray-500">
                            {[a.cameraName, a.zoneName, formatRelative(a.timestamp)]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        </div>
                        <ChevronRight size={14} className="mt-1 text-gray-300" />
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  )
}

interface RegionRow {
  region: Region
  branches: number
  macs: number
  onlineMacs: number
  activeAlerts: number
  compliance: number
}

const RegionTable = ({ data }: { data: RegionRow[] }) => (
  <Card>
    <CardHeader><CardTitle>Regions</CardTitle></CardHeader>
    <CardBody className="!p-0">
      <div className="hidden grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr_auto] gap-3 px-5 py-2 text-[11px] font-semibold uppercase tracking-wider text-gray-500 md:grid">
        <span>Region</span>
        <span>Branches</span>
        <span>Macs</span>
        <span>Online</span>
        <span>Alerts</span>
        <span>Compliance</span>
        <span />
      </div>
      <ul className="divide-y divide-gray-100 dark:divide-gray-800">
        {data.map(r => (
          <li key={r.region.id}>
            <Link
              to="/app/macs"
              className="grid grid-cols-2 items-center gap-3 px-5 py-3 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 md:grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr_auto]"
            >
              <div className="col-span-2 font-medium text-gray-900 dark:text-gray-50 md:col-span-1">
                {r.region.name}
              </div>
              <div className="text-gray-700 dark:text-gray-300">{r.branches}</div>
              <div className="text-gray-700 dark:text-gray-300">{r.macs}</div>
              <div>
                <span
                  className={cn(
                    'font-medium',
                    r.onlineMacs === r.macs ? 'text-emerald-600' : 'text-amber-600',
                  )}
                >
                  {r.onlineMacs}/{r.macs}
                </span>
              </div>
              <div>
                <span
                  className={cn(
                    'font-medium',
                    r.activeAlerts === 0 ? 'text-emerald-600' : 'text-red-600',
                  )}
                >
                  {r.activeAlerts}
                </span>
              </div>
              <div
                className={cn(
                  'font-medium',
                  r.compliance >= 90 ? 'text-emerald-600' : r.compliance >= 70 ? 'text-amber-600' : 'text-red-600',
                )}
              >
                {r.compliance}%
              </div>
              <ChevronRight size={14} className="hidden text-gray-300 md:block" />
            </Link>
          </li>
        ))}
      </ul>
    </CardBody>
  </Card>
)

interface BranchRow {
  branch: Branch
  macs: number
  onlineMacs: number
  cameras: number
  activeAlerts: number
  compliance: number
}

const BranchTable = ({ data }: { data: BranchRow[] }) => (
  <Card>
    <CardHeader><CardTitle>Branches</CardTitle></CardHeader>
    <CardBody className="!p-0">
      <div className="hidden grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr_auto] gap-3 px-5 py-2 text-[11px] font-semibold uppercase tracking-wider text-gray-500 md:grid">
        <span>Branch</span>
        <span>Macs</span>
        <span>Online</span>
        <span>Cameras</span>
        <span>Alerts</span>
        <span>Compliance</span>
        <span />
      </div>
      <ul className="divide-y divide-gray-100 dark:divide-gray-800">
        {data.map(r => (
          <li key={r.branch.id}>
            <Link
              to="/app/macs"
              className="grid grid-cols-2 items-center gap-3 px-5 py-3 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 md:grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr_auto]"
            >
              <div className="col-span-2 font-medium text-gray-900 dark:text-gray-50 md:col-span-1">
                {r.branch.name}
              </div>
              <div className="text-gray-700 dark:text-gray-300">{r.macs}</div>
              <div>
                <span
                  className={cn(
                    'font-medium',
                    r.onlineMacs === r.macs ? 'text-emerald-600' : 'text-amber-600',
                  )}
                >
                  {r.onlineMacs}/{r.macs}
                </span>
              </div>
              <div className="text-gray-700 dark:text-gray-300">{r.cameras}</div>
              <div>
                <span
                  className={cn(
                    'font-medium',
                    r.activeAlerts === 0 ? 'text-emerald-600' : 'text-red-600',
                  )}
                >
                  {r.activeAlerts}
                </span>
              </div>
              <div
                className={cn(
                  'font-medium',
                  r.compliance >= 90 ? 'text-emerald-600' : r.compliance >= 70 ? 'text-amber-600' : 'text-red-600',
                )}
              >
                {r.compliance}%
              </div>
              <ChevronRight size={14} className="hidden text-gray-300 md:block" />
            </Link>
          </li>
        ))}
      </ul>
    </CardBody>
  </Card>
)
