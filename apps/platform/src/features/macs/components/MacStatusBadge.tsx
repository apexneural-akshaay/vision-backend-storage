import { Badge, StatusDot } from '@/components/user-shared'
import type { MacStatus } from '@/types'

interface MacStatusBadgeProps {
  status: MacStatus
}

const label: Record<MacStatus, string> = {
  online: 'Online',
  offline: 'Offline',
  degraded: 'Degraded',
}

const tone: Record<MacStatus, Parameters<typeof Badge>[0]['tone']> = {
  online: 'success',
  offline: 'neutral',
  degraded: 'warning',
}

export const MacStatusBadge = ({ status }: MacStatusBadgeProps) => (
  <Badge tone={tone[status]}>
    <StatusDot status={status} pulse={status === 'online'} />
    {label[status]}
  </Badge>
)
