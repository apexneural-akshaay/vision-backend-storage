import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  BarChart3, Video, Bell, FileText,
  MonitorSmartphone, Camera as CameraIcon, Globe,
  ShieldAlert, CheckCircle2, AlertTriangle, Zap,
  Activity, CalendarCheck,
} from 'lucide-react'
import { format, startOfDay, isAfter, getHours } from 'date-fns'
import { cn } from '@/lib/cn'
import { useAuthStore } from '@/stores/user-auth.store'
import { useRoleScope } from '@/hooks/useRoleScope'
import { useCamerasStore } from '@/stores/cameras.store'
import { useEventsStore } from '@/stores/events.store'
import { useAlertsStore } from '@/stores/alerts.store'
import type { Alert } from '@/types'

const greeting = () => {
  const h = getHours(new Date())
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

// ─── KPI card ─────────────────────────────────────────────────────────────────

const KPICard = ({
  badge, badgeColor, icon: Icon, iconColor, value, label, emergency,
}: {
  badge: string
  badgeColor: string
  icon: typeof Activity
  iconColor: string
  value: string | number
  label: string
  emergency?: boolean
}) => (
  <div className={cn(
    'relative overflow-hidden rounded-2xl border bg-white p-5 transition-shadow dark:bg-[#13151c]',
    emergency
      ? 'border-red-400/60 shadow-red-500/10 shadow-lg dark:border-red-500/50'
      : 'border-gray-200 dark:border-[#1e2130]',
  )}>
    <div className="flex items-start justify-between">
      <Icon size={22} className={iconColor} />
      <span className={cn('rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider', badgeColor)}>
        {badge}
      </span>
    </div>
    <p className={cn(
      'mt-3 text-4xl font-black tabular-nums leading-none',
      emergency ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white',
    )}>
      {value}
    </p>
    <p className="mt-1.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-gray-400 dark:text-gray-500">
      {label}
    </p>
  </div>
)

// ─── Camera alert card ────────────────────────────────────────────────────────

const CameraAlertCard = ({ alert }: { alert: Alert }) => {
  const severityBadge =
    alert.severity === 'critical' ? 'bg-red-600 text-white' :
    alert.severity === 'warning'  ? 'bg-amber-500 text-white' :
                                    'bg-gray-600 text-white'
  const ts = format(alert.timestamp, 'HH:mm:ss') + ' UTC'
  const loc = [alert.zoneName, alert.cameraName].filter(Boolean).join(' | ')

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-[#1e2130] dark:bg-[#0d0f14]">
      {/* Simulated camera feed */}
      <div className="relative" style={{ aspectRatio: '16/9' }}>
        <div className="absolute inset-0 bg-gradient-to-b from-gray-800 to-gray-950">
          {/* Scan lines */}
          {Array.from({ length: 20 }, (_, i) => (
            <div key={i} className="absolute w-full" style={{ top: `${i * 5}%`, height: 1, background: 'rgba(0,0,0,0.18)' }} />
          ))}
          {/* Grid */}
          <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.02) 1px,transparent 1px)', backgroundSize: '40px 40px' }} />
          {/* Corner brackets */}
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M4 4 L4 14 M4 4 L14 4" stroke="#10b981" strokeWidth="1.5" fill="none" vectorEffect="non-scaling-stroke"/>
            <path d="M96 4 L96 14 M96 4 L86 4" stroke="#10b981" strokeWidth="1.5" fill="none" vectorEffect="non-scaling-stroke"/>
            <path d="M4 96 L4 86 M4 96 L14 96" stroke="#10b981" strokeWidth="1.5" fill="none" vectorEffect="non-scaling-stroke"/>
            <path d="M96 96 L96 86 M96 96 L86 96" stroke="#10b981" strokeWidth="1.5" fill="none" vectorEffect="non-scaling-stroke"/>
          </svg>
          {/* Silhouette person */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 opacity-30">
            <div className="mx-auto h-5 w-4 rounded-full bg-white" />
            <div className="mt-0.5 h-10 w-6 mx-auto rounded bg-white" />
          </div>
        </div>
        {/* Camera label */}
        <div className="absolute left-2 top-2 flex items-center gap-1 rounded bg-black/70 px-1.5 py-0.5">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />
          <span className="font-mono text-[8px] text-white">
            {alert.cameraName ?? 'CAMERA FEED'}
          </span>
        </div>
        {/* Severity badge */}
        <span className={cn('absolute bottom-2 right-2 rounded px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide', severityBadge)}>
          {alert.title.length > 18 ? alert.title.slice(0, 18) + '…' : alert.title}
        </span>
      </div>
      {/* Footer */}
      <div className="flex items-center justify-between gap-2 bg-gray-50 px-3 py-2.5 dark:bg-[#0a0c10]">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-gray-900 dark:text-white">{alert.title}</p>
          <p className="text-[9px] font-mono text-gray-400">{ts}{loc ? ` · ${loc}` : ''}</p>
        </div>
        <Link
          to="/app/alerts"
          className="shrink-0 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-[10px] font-semibold text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700"
        >
          View Alert
        </Link>
      </div>
    </div>
  )
}

// ─── Quick access card ────────────────────────────────────────────────────────

const QuickAccessCard = ({ label, icon: Icon, path }: { label: string; icon: typeof BarChart3; path: string }) => (
  <Link
    to={path}
    className="flex h-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white transition-all hover:border-brand-400 hover:shadow-sm dark:border-[#1e2130] dark:bg-[#13151c] dark:hover:border-brand-600"
  >
    <Icon size={22} className="text-gray-400 dark:text-gray-500" />
    <span className="text-[9px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">{label}</span>
  </Link>
)

// ─── MAC health card ──────────────────────────────────────────────────────────

const MacHealthCard = ({ mac }: { mac: { id: string; displayName: string; cpuUsage: number; uptime: number } }) => {
  const load = mac.cpuUsage
  const isLoad     = load >= 70 && load < 85
  const isCritical = load >= 85

  const borderColor = isCritical ? 'border-l-red-500' : isLoad ? 'border-l-blue-500' : 'border-l-emerald-500'
  const barColor    = isCritical ? 'bg-red-500' : isLoad ? 'bg-blue-500' : 'bg-emerald-500'
  const pctColor    = isCritical ? 'text-red-500' : isLoad ? 'text-blue-400' : 'text-white dark:text-white'

  const d = Math.floor(mac.uptime / 86400)
  const h = Math.floor((mac.uptime % 86400) / 3600)
  const uptimeStr = `${String(d).padStart(3, '0')} DAYS ${String(h).padStart(2, '0')}H`

  return (
    <div className={cn(
      'rounded-xl border border-l-4 border-gray-200 bg-white p-4 dark:border-[#1e2130] dark:bg-[#0d0f14]',
      borderColor,
    )}>
      <div className="flex items-start justify-between">
        <div>
          <p className="font-bold text-gray-900 dark:text-white">{mac.displayName}</p>
          <p className="font-mono text-[9px] text-gray-400">ID: {mac.id.toUpperCase().slice(0, 10)}</p>
        </div>
        <div className="text-right">
          <span className={cn('text-3xl font-black tabular-nums leading-none', pctColor)}>
            {load}
          </span>
          <span className="text-sm font-semibold text-gray-400">%</span>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between text-[9px]">
        <span className="font-semibold uppercase tracking-wider text-gray-400">Uptime</span>
        <span className={cn('font-mono font-semibold', isCritical ? 'text-red-400' : 'text-brand-400')}>
          {uptimeStr}
        </span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
        <div className={cn('h-full rounded-full transition-all', barColor)} style={{ width: `${load}%` }} />
      </div>
    </div>
  )
}

// ─── Telemetry log ────────────────────────────────────────────────────────────

const TAG_STYLES: Record<string, string> = {
  INFO:    'text-cyan-500 dark:text-cyan-400',
  DETECT:  'text-emerald-600 dark:text-emerald-400',
  WARN:    'text-amber-600 dark:text-amber-400',
  SYSTEM:  'text-gray-500',
  CRITICAL:'text-red-500',
}

interface LogEntry { ts: Date; tag: string; msg: string }

const TelemetryLog = ({ entries, className }: { entries: LogEntry[]; className?: string }) => (
  <div className={cn('flex flex-col rounded-2xl border border-gray-200 bg-white p-5 dark:border-[#1e2130] dark:bg-[#0d0f14]', className)}>
    <div className="mb-4 flex shrink-0 items-center justify-between">
      <h2 className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-gray-700 dark:text-gray-300">
        Telemetry Log Feed
      </h2>
      <span className="flex items-center gap-1.5 text-[9px] font-semibold text-emerald-600 dark:text-emerald-400">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
        Live Streaming
      </span>
    </div>
    <div className="min-h-0 flex-1 space-y-2 overflow-y-auto font-mono">
      {entries.map((e, i) => (
        <div key={i} className="flex gap-3 text-[11px]">
          <span className="shrink-0 tabular-nums text-gray-400">{format(e.ts, 'HH:mm:ss')}</span>
          <span className={cn('shrink-0 font-bold', TAG_STYLES[e.tag] ?? TAG_STYLES.SYSTEM)}>
            [{e.tag}]
          </span>
          <span className="truncate text-gray-600 dark:text-gray-400">{e.msg}</span>
        </div>
      ))}
    </div>
  </div>
)

// ─── Main page ─────────────────────────────────────────────────────────────────

export const HomePage = () => {
  const user    = useAuthStore(s => s.user)
  const org     = useAuthStore(s => s.org)
  const { macs, branches, regions, filterAlerts, filterEvents } = useRoleScope()
  const cameras = useCamerasStore(s => s.cameras)
  const events  = useEventsStore(s => s.events)
  const alerts  = useAlertsStore(s => s.alerts)

  if (!user) return null

  const scopedAlerts   = filterAlerts(alerts)
  const scopedEvents   = filterEvents(events)
  const activeAlerts   = scopedAlerts.filter(a => a.status === 'active')
  const criticalAlerts = activeAlerts.filter(a => a.severity === 'critical')

  const todayStart  = startOfDay(new Date())
  const todayEvents = scopedEvents.filter(e => isAfter(e.timestamp, todayStart))

  const scopedCameras = cameras.filter(c => {
    if (user.role === 'Owner') return true
    if (user.role === 'RegionManager') return c.regionId === user.regionId
    return c.branchId === user.branchId
  })

  const onlineMacs  = macs.filter(m => m.status === 'online').length
  const systemHealthy = criticalAlerts.length === 0 && macs.every(m => m.status === 'online')

  const isOwnerOrRM = user.role === 'Owner' || user.role === 'RegionManager'

  // Synthetic telemetry log from real data
  const logEntries = useMemo<LogEntry[]>(() => {
    const entries: LogEntry[] = []
    macs.slice(0, 2).forEach(mac => {
      entries.push({ ts: new Date(Date.now() - 7000), tag: 'INFO', msg: `${mac.id} reported packet handshake successful. Latency ${12 + (mac.cpuUsage % 8)}ms.` })
      if (mac.cpuUsage > 75) entries.push({ ts: new Date(Date.now() - 65000), tag: 'WARN', msg: `Thermal threshold exceeded on ${mac.id}. CPU ${mac.cpuUsage}%.` })
    })
    scopedEvents.slice(0, 2).forEach(e => {
      entries.push({ ts: e.timestamp, tag: 'DETECT', msg: `${e.type.replace(/_/g, ' ')} detected at ${e.cameraName}. Confidence ${Math.round(e.confidence * 100)}%.` })
    })
    entries.push({ ts: new Date(Date.now() - 230000), tag: 'INFO', msg: `Scheduled report "Weekly Safety Compliance" generated successfully.` })
    entries.push({ ts: new Date(Date.now() - 348000), tag: 'SYSTEM', msg: `Cloud sync complete. ${(1.2 + Math.random()).toFixed(1)}GB telemetry data archived.` })
    return entries.sort((a, b) => b.ts.getTime() - a.ts.getTime()).slice(0, 6)
  }, [macs, scopedEvents])

  const fourthKPI = isOwnerOrRM
    ? { value: user.role === 'Owner' ? regions.length : branches.length, label: user.role === 'Owner' ? 'Regions Monitored' : 'Branches Monitored', icon: Globe, badge: 'GLOBAL', badgeColor: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400' }
    : { value: scopedCameras.length, label: 'Cameras Active', icon: CameraIcon, badge: `${scopedCameras.filter(c => c.status === 'online').length} online`, badgeColor: 'bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-400' }

  const quickLinks = [
    { label: 'Analytics',    icon: BarChart3, path: '/app/analytics' },
    { label: 'Live Streams', icon: Video,     path: '/app/live' },
    { label: 'Alerts',       icon: Bell,      path: '/app/alerts' },
    { label: 'Reports',      icon: FileText,  path: '/app/analytics' },
  ]

  return (
    <div className="flex min-h-full flex-col bg-gray-50 pb-10 dark:bg-[#0d0f14]">

      {/* Page header */}
      <div className="px-5 pb-0 pt-6 md:px-8">
        <p className="text-[9px] font-extrabold uppercase tracking-[0.28em] text-gray-400 dark:text-gray-600">
          Operational Overview
        </p>

        <div className="mt-1 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-gray-900 dark:text-white">
              {greeting()},{' '}
              <span className="text-brand-500">{user.name.split(' ')[0]}</span>
            </h1>
            <p className="mt-0.5 text-[11px] text-gray-400">
              {org?.name ?? 'Vision Platform'} · {user.jobTitle ?? user.role}
            </p>
          </div>

          {/* System status badge */}
          <div className={cn(
            'flex items-center gap-3 rounded-xl border px-4 py-3',
            systemHealthy
              ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-700/50 dark:bg-emerald-900/20'
              : 'border-red-300 bg-red-50 dark:border-red-700/50 dark:bg-red-900/20',
          )}>
            {systemHealthy
              ? <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400" />
              : <AlertTriangle size={18} className="text-red-600 dark:text-red-400" />}
            <div>
              <p className="text-[8px] font-semibold uppercase tracking-widest text-gray-400">System Status</p>
              <p className={cn(
                'text-xs font-extrabold uppercase tracking-widest',
                systemHealthy ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400',
              )}>
                {systemHealthy ? 'System Healthy' : 'Needs Attention'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6 px-5 pt-5 md:px-8">

        {/* KPI cards */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <KPICard
            badge={criticalAlerts.length > 0 ? 'CRITICAL' : 'STABLE'}
            badgeColor={criticalAlerts.length > 0 ? 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-400' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'}
            icon={ShieldAlert}
            iconColor={criticalAlerts.length > 0 ? 'text-red-500' : 'text-gray-400 dark:text-gray-500'}
            value={String(activeAlerts.length).padStart(2, '0')}
            label="Active Alerts"
            emergency={criticalAlerts.length > 0}
          />
          <KPICard
            badge="STABLE"
            badgeColor="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
            icon={MonitorSmartphone}
            iconColor="text-gray-400 dark:text-gray-500"
            value={`${String(onlineMacs).padStart(2, '0')}/${String(macs.length).padStart(2, '0')}`}
            label="MAC Units Online"
          />
          <KPICard
            badge={todayEvents.length > 0 ? '+12% VS LW' : 'NO DATA'}
            badgeColor="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
            icon={CalendarCheck}
            iconColor="text-gray-400 dark:text-gray-500"
            value={todayEvents.length.toLocaleString()}
            label="Events Today"
          />
          <KPICard
            badge={fourthKPI.badge}
            badgeColor={fourthKPI.badgeColor}
            icon={fourthKPI.icon}
            iconColor="text-gray-400 dark:text-gray-500"
            value={fourthKPI.value}
            label={fourthKPI.label}
          />
        </div>

        {/* Critical alerts + Quick access */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 lg:items-stretch">
          {/* Critical Alerts & Events */}
          <div className="lg:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
                <h2 className="text-sm font-bold text-gray-800 dark:text-gray-200">Critical Alerts & Events</h2>
              </div>
              <Link to="/app/alerts" className="text-[10px] font-semibold uppercase tracking-widest text-brand-600 hover:text-brand-700 dark:text-brand-400">
                View All Archives
              </Link>
            </div>
            {activeAlerts.length === 0 ? (
              <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-6 dark:border-[#1e2130] dark:bg-[#13151c]">
                <CheckCircle2 size={20} className="shrink-0 text-emerald-500" />
                <div>
                  <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">No active alerts</p>
                  <p className="text-xs text-gray-400">All systems are operating normally</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {activeAlerts.slice(0, 4).map(a => (
                  <CameraAlertCard key={a.id} alert={a} />
                ))}
              </div>
            )}
          </div>

          {/* Quick Access + Telemetry Log */}
          <div className="flex h-full flex-col gap-4">
            {/* Quick Access — fills first camera-row height */}
            <div className="flex flex-1 flex-col">
              <h2 className="mb-3 shrink-0 text-sm font-bold text-gray-800 dark:text-gray-200">Quick Access</h2>
              <div className="grid flex-1 grid-cols-2 grid-rows-2 gap-3">
                {quickLinks.map(l => (
                  <QuickAccessCard key={l.path + l.label} {...l} />
                ))}
              </div>
            </div>
            {/* Telemetry Log — fills second camera-row height */}
            <TelemetryLog entries={logEntries} className="flex-1 min-h-0" />
          </div>
        </div>

        {/* MAC Unit Processing Health */}
        {macs.length > 0 && (
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold text-gray-800 dark:text-gray-200">MAC Unit Processing Health</h2>
              <div className="flex items-center gap-4 text-[9px] font-semibold uppercase tracking-widest">
                <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400"><span className="h-2 w-2 rounded-full bg-emerald-500" />Nominal</span>
                <span className="flex items-center gap-1 text-blue-500"><span className="h-2 w-2 rounded-full bg-blue-500" />Load</span>
                <span className="flex items-center gap-1 text-red-500"><span className="h-2 w-2 rounded-full bg-red-500" />Critical</span>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {macs.slice(0, 6).map(mac => (
                <MacHealthCard key={mac.id} mac={mac} />
              ))}
            </div>
          </div>
        )}

        {/* Recent events (Store/Monitor) */}
        {(user.role === 'StoreManager' || user.role === 'Monitor') && scopedEvents.length > 0 && (
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold text-gray-800 dark:text-gray-200">Recent Events</h2>
              <Link to="/app/events" className="text-[10px] font-semibold uppercase tracking-widest text-brand-600 dark:text-brand-400">
                View All
              </Link>
            </div>
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-[#1e2130] dark:bg-[#13151c]">
              <ul className="divide-y divide-gray-100 dark:divide-[#1e2130]">
                {scopedEvents.slice(0, 5).map(e => (
                  <li key={e.id}>
                    <Link to={`/app/events/${e.id}`} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-gray-50 dark:hover:bg-[#0d0f14]">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 dark:bg-brand-900/30">
                        <Zap size={13} className="text-brand-600 dark:text-brand-400" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold capitalize text-gray-900 dark:text-gray-100">
                          {e.type.replace(/_/g, ' ')}
                        </p>
                        <p className="truncate text-xs text-gray-400">
                          {[e.cameraName, e.zoneName].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-[9px] text-gray-400">
                        {format(e.timestamp, 'HH:mm')}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
