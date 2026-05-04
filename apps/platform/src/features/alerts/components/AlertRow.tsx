import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import toast from 'react-hot-toast'
import { CreateIncidentButton } from '@/features/incidents/components/CreateIncidentButton'
import { cn } from '@/lib/cn'
import { Badge, Button } from '@/components/user-shared'
import type { Alert } from '@/types'
import { ALERT_ICONS, SEVERITY_META, alertCta } from '@/lib/alerts.helpers'
import { formatRelative } from '@/lib/formatters'
import { useAlertsStore } from '@/stores/alerts.store'
import { useAuthStore } from '@/stores/user-auth.store'
import { can } from '@/lib/roleGuard'

interface AlertRowProps {
  alert: Alert
  selected?: boolean
  onToggle?: (id: string) => void
}

export const AlertRow = ({ alert, selected, onToggle }: AlertRowProps) => {
  const Icon = ALERT_ICONS[alert.type]
  const meta = SEVERITY_META[alert.severity]
  const cta = alertCta(alert)
  const acknowledge = useAlertsStore(s => s.acknowledge)
  const resolve = useAlertsStore(s => s.resolve)
  const userId = useAuthStore(s => s.user?.id)
  const role = useAuthStore(s => s.user?.role)
  const canAck = can(role, 'ack_alerts')

  const statusBadge =
    alert.status === 'active' ? (
      <Badge tone="danger">Active</Badge>
    ) : alert.status === 'acknowledged' ? (
      <Badge tone="warning">Acknowledged</Badge>
    ) : (
      <Badge tone="success">Resolved</Badge>
    )

  return (
    <div className="flex flex-col gap-2 border-b border-gray-100 dark:border-gray-800 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-900 md:flex-row md:items-center md:gap-4 md:px-6">
      {onToggle && canAck && (
        <input
          type="checkbox"
          checked={!!selected}
          onChange={() => onToggle(alert.id)}
          aria-label={`Select alert ${alert.title}`}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-300 text-brand-500 focus:ring-brand-500 md:mt-0"
        />
      )}
      <div
        className={cn(
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
          meta.bgClass,
        )}
      >
        <Icon size={18} className={meta.iconClass} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-50">
            {alert.title}
          </p>
          <span className="shrink-0 text-xs text-gray-400">
            {formatRelative(alert.timestamp)}
          </span>
        </div>
        <p className="mt-0.5 truncate text-xs text-gray-500">{alert.message}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          {statusBadge}
          {alert.cameraName && (
            <Badge tone="neutral" size="sm">
              {alert.cameraName}
            </Badge>
          )}
          {alert.zoneName && (
            <Badge tone="neutral" size="sm">
              {alert.zoneName}
            </Badge>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 md:shrink-0">
        {canAck && alert.status !== 'resolved' && alert.branchId && (
          <CreateIncidentButton
            source={{ kind: 'alert', alert }}
            variant="ghost"
            size="sm"
            label="Incident"
          />
        )}
        {canAck && alert.status === 'active' && (
          <>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                acknowledge(alert.id, userId)
                toast.success('Acknowledged')
              }}
            >
              Ack
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                resolve(alert.id)
                toast.success('Resolved')
              }}
            >
              Resolve
            </Button>
          </>
        )}
        {canAck && alert.status === 'acknowledged' && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              resolve(alert.id)
              toast.success('Resolved')
            }}
          >
            Resolve
          </Button>
        )}
        <Link
          to={cta.path}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
          aria-label={cta.label}
        >
          <ChevronRight size={16} />
        </Link>
      </div>
    </div>
  )
}
