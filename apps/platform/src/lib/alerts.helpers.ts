import {
  Camera as CameraIcon,
  WifiOff,
  ShieldAlert,
  AlertTriangle,
  Server,
  HardDrive,
  CalendarClock,
  Cpu,
  Activity,
  Timer,
  Flame,
  Users,
  ScanLine,
  Car,
  PersonStanding,
  UserCheck,
  ArrowLeftRight,
  type LucideIcon,
} from 'lucide-react'
import type { Alert, AlertSeverity, AlertType } from '@/types'

export const ALERT_ICONS: Record<AlertType, LucideIcon> = {
  camera_offline: CameraIcon,
  camera_stream_degraded: WifiOff,
  ppe_violation: ShieldAlert,
  zone_intrusion: AlertTriangle,
  edge_device_offline: Server,
  mac_high_cpu: Cpu,
  mac_high_memory: Activity,
  storage_low: HardDrive,
  license_expiring: CalendarClock,
  loitering: Timer,
  fire_smoke: Flame,
  crowd_density: Users,
  perimeter_breach: ScanLine,
  vehicle_detected: Car,
  fall_detected: PersonStanding,
  tailgating: UserCheck,
  wrong_direction: ArrowLeftRight,
  manual_sos: ShieldAlert,
}

export const SEVERITY_META: Record<
  AlertSeverity,
  { label: string; tone: string; barClass: string; iconClass: string; bgClass: string }
> = {
  critical: {
    label: 'Critical',
    tone: 'danger',
    barClass: 'bg-red-500',
    iconClass: 'text-red-500',
    bgClass: 'bg-red-50 dark:bg-red-950/40',
  },
  warning: {
    label: 'Warning',
    tone: 'warning',
    barClass: 'bg-amber-500',
    iconClass: 'text-amber-500',
    bgClass: 'bg-amber-50 dark:bg-amber-950/40',
  },
  info: {
    label: 'Info',
    tone: 'info',
    barClass: 'bg-blue-500',
    iconClass: 'text-blue-500',
    bgClass: 'bg-blue-50 dark:bg-blue-950/40',
  },
}

export const alertCta = (a: Alert): { label: string; path: string } => {
  switch (a.type) {
    case 'camera_offline':
    case 'camera_stream_degraded':
      return { label: 'Check Camera', path: a.cameraId ? `/app/devices/${a.cameraId}` : '/app/devices' }
    case 'ppe_violation':
    case 'zone_intrusion':
      return { label: 'View Event', path: a.eventId ? `/app/events/${a.eventId}` : '/app/events' }
    case 'edge_device_offline':
      return { label: 'View Mac', path: a.macId ? `/app/macs/${a.macId}/connectivity` : '/app/macs' }
    case 'mac_high_cpu':
    case 'mac_high_memory':
      return { label: 'View Mac', path: a.macId ? `/app/macs/${a.macId}` : '/app/macs' }
    case 'storage_low':
      return { label: 'Manage Storage', path: '/app/settings/retention' }
    case 'license_expiring':
      return { label: 'View Settings', path: '/app/settings' }
    case 'loitering':
    case 'fire_smoke':
    case 'crowd_density':
    case 'perimeter_breach':
    case 'vehicle_detected':
    case 'fall_detected':
    case 'tailgating':
    case 'wrong_direction':
      return { label: 'View Alert', path: a.cameraId ? `/app/devices/${a.cameraId}` : '/app/alerts' }
    case 'manual_sos':
      return { label: 'View Incident', path: '/app/incidents' }
  }
}

export const toastDurationFor = (severity: AlertSeverity): number => {
  if (severity === 'critical') return 8000
  if (severity === 'warning') return 4000
  return 3000
}

interface ChannelPolicy {
  inApp: boolean
  whatsapp: boolean
  email: boolean
  push: boolean
}

export const channelPolicyFor = (alert: Alert): ChannelPolicy => {
  const key = `${alert.type}_${alert.severity}` as const
  switch (key) {
    case 'camera_offline_critical':
    case 'edge_device_offline_critical':
    case 'mac_high_cpu_critical':
    case 'mac_high_memory_critical':
      // Infrastructure alerts go to the Alerts store silently; no in-app toast to
      // avoid flooding the screen on startup when multiple cameras are already offline.
      return { inApp: false, whatsapp: true, email: true, push: true }
    case 'ppe_violation_critical':
      return { inApp: true, whatsapp: true, email: true, push: true }
    case 'ppe_violation_warning':
      return { inApp: true, whatsapp: true, email: false, push: true }
    case 'zone_intrusion_warning':
    case 'zone_intrusion_critical':
      return { inApp: true, whatsapp: true, email: false, push: true }
    case 'camera_stream_degraded_warning':
      return { inApp: true, whatsapp: false, email: false, push: false }
    case 'storage_low_warning':
      return { inApp: true, whatsapp: false, email: true, push: false }
    case 'license_expiring_info':
      return { inApp: true, whatsapp: false, email: true, push: false }
    default:
      return { inApp: true, whatsapp: false, email: false, push: false }
  }
}
