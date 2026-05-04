import { Link } from 'react-router-dom'
import { ChevronRight, Cpu, HardDrive, MemoryStick, Camera as CameraIcon, Wifi } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useHierarchyStore } from '@/stores/hierarchy.store'
import { formatRelative } from '@/lib/formatters'
import type { MacDevice, MacStatus } from '@/types'

// ─── Mac Mini SVG illustration ────────────────────────────────────────────────

const MacMiniIllustration = ({ status }: { status: MacStatus }) => {
  const led = status === 'online' ? '#22C55E' : status === 'degraded' ? '#F59E0B' : '#6B7280'
  const ledGlow = status === 'online' ? '#86EFAC' : status === 'degraded' ? '#FCD34D' : 'transparent'
  return (
    <svg width="120" height="78" viewBox="0 0 120 78" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Drop shadow */}
      <ellipse cx="60" cy="74" rx="44" ry="4" fill="currentColor" className="text-gray-300 dark:text-gray-700" opacity="0.5" />

      {/* Main body */}
      <rect x="6" y="10" width="108" height="58" rx="10" className="fill-gray-200 dark:fill-gray-600" />

      {/* Body top-face bevel */}
      <rect x="9" y="12" width="102" height="8" rx="5" className="fill-gray-100 dark:fill-gray-500" opacity="0.8" />

      {/* Vent slots left side */}
      {[0, 1, 2, 3, 4].map(i => (
        <rect key={i} x={10} y={24 + i * 7} width={16} height={3} rx={1.5}
          className="fill-gray-400 dark:fill-gray-500" opacity="0.55" />
      ))}

      {/* Center logo disc */}
      <circle cx="60" cy="42" r="16" className="fill-gray-300 dark:fill-gray-500" />
      <circle cx="60" cy="42" r="12" className="fill-gray-400 dark:fill-gray-400" opacity="0.5" />
      <circle cx="60" cy="42" r="7"  className="fill-gray-200 dark:fill-gray-600" opacity="0.6" />

      {/* Right side ports */}
      <rect x="100" y="30" width="4"  height="10" rx="1.5" className="fill-gray-500 dark:fill-gray-400" opacity="0.7" />
      <rect x="106" y="32" width="4"  height="6"  rx="1.5" className="fill-gray-500 dark:fill-gray-400" opacity="0.7" />

      {/* Front face panel */}
      <rect x="6" y="58" width="108" height="10" rx="0"
        className="fill-gray-300 dark:fill-gray-500" opacity="0.4" />

      {/* Front USB slots */}
      <rect x="14" y="60" width="20" height="5" rx="2" className="fill-gray-500 dark:fill-gray-600" opacity="0.5" />
      <rect x="38" y="60" width="8"  height="5" rx="2" className="fill-gray-500 dark:fill-gray-600" opacity="0.5" />

      {/* Power LED */}
      <circle cx="103" cy="62" r="3.5" fill={ledGlow} opacity="0.4" />
      <circle cx="103" cy="62" r="2.2" fill={led} />
      <circle cx="102.3" cy="61.3" r="0.8" fill="white" opacity="0.45" />
    </svg>
  )
}

// ─── Health bar ───────────────────────────────────────────────────────────────

const HealthBar = ({ icon: Icon, label, value }: { icon: typeof Cpu; label: string; value: number }) => {
  const barColor =
    value >= 85 ? 'bg-red-500'
    : value >= 70 ? 'bg-amber-400'
    : 'bg-emerald-500'
  const textColor =
    value >= 85 ? 'text-red-600 dark:text-red-400'
    : value >= 70 ? 'text-amber-600 dark:text-amber-400'
    : 'text-gray-700 dark:text-gray-300'

  return (
    <div className="flex items-center gap-2">
      <Icon size={11} className="shrink-0 text-gray-400" />
      <span className="w-7 shrink-0 text-[10px] font-bold uppercase tracking-wider text-gray-400">{label}</span>
      <div className="flex-1 h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
        <div className={cn('h-full rounded-full transition-all', barColor)} style={{ width: `${value}%` }} />
      </div>
      <span className={cn('w-7 shrink-0 text-right text-[10px] font-bold tabular-nums', textColor)}>
        {value}%
      </span>
    </div>
  )
}

const formatUptime = (s: number) => {
  if (!s) return '—'
  const d = Math.floor(s / 86400)
  const h = Math.floor((s % 86400) / 3600)
  return d > 0 ? `${d}d ${h}h` : `${h}h`
}

// ─── Status colors ────────────────────────────────────────────────────────────

const STATUS_CFG: Record<MacStatus, { dot: string; text: string; badge: string }> = {
  online:   { dot: 'bg-emerald-500', text: 'text-emerald-700 dark:text-emerald-400', badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400' },
  degraded: { dot: 'animate-pulse bg-amber-400', text: 'text-amber-600 dark:text-amber-400', badge: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400' },
  offline:  { dot: 'bg-gray-400', text: 'text-gray-500', badge: 'bg-gray-100 text-gray-500 dark:bg-gray-800' },
}

// ─── Mac Card ─────────────────────────────────────────────────────────────────

interface MacCardProps {
  mac: MacDevice
  showLocation?: boolean
}

export const MacCard = ({ mac, showLocation = true }: MacCardProps) => {
  const branches = useHierarchyStore(s => s.branches)
  const regions  = useHierarchyStore(s => s.regions)
  const branch   = branches.find(b => b.id === mac.branchId)
  const region   = regions.find(r => r.id === mac.regionId)
  const sCfg     = STATUS_CFG[mac.status]

  return (
    <Link to={`/app/macs/${mac.id}`} className="group block cursor-pointer">
      <div className={cn(
        'overflow-hidden rounded-2xl border bg-white transition-all dark:bg-gray-900',
        'border-gray-200 dark:border-gray-800',
        'hover:border-brand-300 hover:shadow-md dark:hover:border-brand-600/50',
      )}>

        {/* ── Device image header ───────────────────────────────── */}
        <div className="relative bg-gradient-to-b from-gray-50 to-gray-100 px-5 pt-4 pb-2 dark:from-gray-800 dark:to-gray-800/60">
          {/* MAC ID — top left, most prominent */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className={cn('h-2 w-2 rounded-full shrink-0', sCfg.dot)} />
              <span className="font-mono text-xs font-extrabold uppercase tracking-widest text-gray-700 dark:text-gray-300">
                {mac.id.toUpperCase()}
              </span>
            </div>
            <span className={cn('rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-widest', sCfg.badge)}>
              {mac.status}
            </span>
          </div>

          {/* Mac Mini illustration */}
          <div className="flex justify-center py-1">
            <MacMiniIllustration status={mac.status} />
          </div>
        </div>

        {/* ── Card body ─────────────────────────────────────────── */}
        <div className="px-4 pt-3 pb-4 space-y-3">
          {/* Display name + model */}
          <div>
            <p className="font-bold text-gray-900 dark:text-gray-50 leading-tight">
              {mac.displayName}
            </p>
            <p className="mt-0.5 text-xs text-gray-500">{mac.model}</p>
            {showLocation && branch && (
              <p className="mt-0.5 text-xs text-gray-400">
                {branch.name}{region ? ` · ${region.name}` : ''}
              </p>
            )}
          </div>

          {/* Health bars */}
          <div className="space-y-1.5">
            <HealthBar icon={Cpu}         label="CPU"  value={mac.cpuUsage} />
            <HealthBar icon={MemoryStick} label="MEM"  value={mac.memoryUsage} />
            <HealthBar icon={HardDrive}   label="DISK" value={mac.diskUsage} />
          </div>

          {/* Metadata row */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-gray-100 pt-3 text-xs dark:border-gray-800">
            <div className="flex items-center gap-1.5 text-gray-500">
              <CameraIcon size={11} className="shrink-0 text-gray-400" />
              <span>{mac.cameraCount}<span className="text-gray-400">/16</span> cameras</span>
            </div>
            <div className="text-gray-500">
              <span className="text-gray-400">Agent </span>
              <span className="font-medium text-gray-700 dark:text-gray-300">v{mac.version}</span>
            </div>
            <div className="text-gray-500">
              <span className="text-gray-400">Up </span>
              <span className="font-medium text-gray-700 dark:text-gray-300">{formatUptime(mac.uptime)}</span>
            </div>
            <div className="text-gray-500">
              <span className="text-gray-400">Seen </span>
              <span className="font-medium text-gray-700 dark:text-gray-300">{formatRelative(mac.lastHeartbeat)}</span>
            </div>
          </div>

          {/* IP + Details link */}
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-gray-400">
              <Wifi size={11} />
              <span className="font-mono">{mac.ipAddress}</span>
            </div>
            <span className="flex items-center gap-0.5 font-semibold text-brand-600 transition-colors group-hover:text-brand-700 dark:text-brand-400">
              Details <ChevronRight size={12} />
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}
