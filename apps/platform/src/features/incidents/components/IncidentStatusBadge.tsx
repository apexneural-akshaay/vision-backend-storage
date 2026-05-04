import { Badge } from '@/components/user-shared'
import type { IncidentStatus, IncidentSeverity } from '@/types'

const statusLabel: Record<IncidentStatus, string> = {
  open: 'Open',
  in_progress: 'In progress',
  closed: 'Closed',
}
const statusTone: Record<IncidentStatus, Parameters<typeof Badge>[0]['tone']> = {
  open: 'danger',
  in_progress: 'warning',
  closed: 'success',
}

export const IncidentStatusBadge = ({ status }: { status: IncidentStatus }) => (
  <Badge tone={statusTone[status]} size="sm">
    {statusLabel[status]}
  </Badge>
)

const severityTone: Record<IncidentSeverity, Parameters<typeof Badge>[0]['tone']> = {
  minor: 'neutral',
  moderate: 'info',
  serious: 'warning',
  critical: 'danger',
}
const severityLabel: Record<IncidentSeverity, string> = {
  minor: 'Minor',
  moderate: 'Moderate',
  serious: 'Serious',
  critical: 'Critical',
}

export const IncidentSeverityBadge = ({ severity }: { severity: IncidentSeverity }) => (
  <Badge tone={severityTone[severity]} size="sm">
    {severityLabel[severity]}
  </Badge>
)
