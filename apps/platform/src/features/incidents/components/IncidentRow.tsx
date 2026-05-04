import { Link } from 'react-router-dom'
import { ChevronRight, AlertCircle, MessageSquare } from 'lucide-react'
import { IncidentStatusBadge, IncidentSeverityBadge } from './IncidentStatusBadge'
import { formatRelative } from '@/lib/formatters'
import type { Incident } from '@/types'

interface IncidentRowProps {
  incident: Incident
}

export const IncidentRow = ({ incident }: IncidentRowProps) => (
  <Link
    to={`/app/incidents/${incident.id}`}
    className="flex items-start gap-3 border-b border-gray-100 dark:border-gray-800 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-900 md:px-6"
  >
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 dark:bg-brand-500/15">
      <AlertCircle size={16} className="text-brand-600 dark:text-brand-400" />
    </div>
    <div className="min-w-0 flex-1">
      <div className="flex items-start justify-between gap-2">
        <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-50">
          {incident.title}
        </p>
        <span className="shrink-0 text-xs text-gray-400">
          {formatRelative(incident.createdAt)}
        </span>
      </div>
      <p className="mt-0.5 line-clamp-1 text-xs text-gray-500">{incident.description}</p>
      <div className="mt-1.5 flex flex-wrap items-center gap-2">
        <IncidentStatusBadge status={incident.status} />
        <IncidentSeverityBadge severity={incident.severity} />
        {incident.cameraName && (
          <span className="text-[11px] text-gray-500">{incident.cameraName}</span>
        )}
        {incident.actions.length > 0 && (
          <span className="inline-flex items-center gap-0.5 text-[11px] text-gray-500">
            <MessageSquare size={10} />
            {incident.actions.length} action{incident.actions.length > 1 ? 's' : ''}
          </span>
        )}
        {incident.followUpRequired && incident.status !== 'closed' && (
          <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
            Follow-up required
          </span>
        )}
      </div>
    </div>
    <ChevronRight size={14} className="mt-2 shrink-0 text-gray-300" />
  </Link>
)
