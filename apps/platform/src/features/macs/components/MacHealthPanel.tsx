import { Cpu, Activity, HardDrive, Clock } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Card, CardBody } from '@/components/user-shared'
import type { MacDevice } from '@/types'

interface MacHealthPanelProps {
  mac: MacDevice
}

const formatUptime = (seconds: number) => {
  if (!seconds) return '—'
  const d = Math.floor(seconds / 86400)
  const h = Math.floor((seconds % 86400) / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (d > 0) return `${d}d ${h}h`
  if (h > 0) return `${h}h ${m}m`
  return `${m}m`
}

interface GaugeProps {
  icon: typeof Cpu
  label: string
  value: number
  unit?: string
  format?: (v: number) => string
}

const Gauge = ({ icon: Icon, label, value, format }: GaugeProps) => {
  const percent = Math.min(100, Math.max(0, value))
  const tone =
    percent >= 85
      ? 'text-red-500 stroke-red-500'
      : percent >= 70
        ? 'text-amber-500 stroke-amber-500'
        : 'text-emerald-500 stroke-emerald-500'

  return (
    <Card>
      <CardBody>
        <div className="flex items-start justify-between">
          <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800">
            <Icon size={16} className="text-gray-600 dark:text-gray-300" />
          </div>
          <span className="text-[10px] uppercase tracking-wide text-gray-400">{label}</span>
        </div>
        <p className={cn('mt-2 text-2xl font-semibold', tone)}>
          {format ? format(value) : `${percent}%`}
        </p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
          <div
            className={cn(
              'h-full transition-all',
              percent >= 85 ? 'bg-red-500' : percent >= 70 ? 'bg-amber-500' : 'bg-emerald-500',
            )}
            style={{ width: `${percent}%` }}
          />
        </div>
      </CardBody>
    </Card>
  )
}

export const MacHealthPanel = ({ mac }: MacHealthPanelProps) => (
  <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
    <Gauge icon={Cpu} label="CPU" value={mac.cpuUsage} />
    <Gauge icon={Activity} label="Memory" value={mac.memoryUsage} />
    <Gauge icon={HardDrive} label="Disk" value={mac.diskUsage} />
    <Card>
      <CardBody>
        <div className="flex items-start justify-between">
          <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800">
            <Clock size={16} className="text-gray-600 dark:text-gray-300" />
          </div>
          <span className="text-[10px] uppercase tracking-wide text-gray-400">Uptime</span>
        </div>
        <p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-gray-50">
          {formatUptime(mac.uptime)}
        </p>
        <p className="mt-2 text-xs text-gray-500">Since last restart</p>
      </CardBody>
    </Card>
  </div>
)
