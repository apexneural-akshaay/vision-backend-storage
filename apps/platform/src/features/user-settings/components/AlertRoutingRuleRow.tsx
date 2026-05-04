import { Trash2, Pencil } from 'lucide-react'
import type { AlertRoutingRule } from '@/stores/settings.store'

interface Props {
  rule: AlertRoutingRule
  onDelete: () => void
  onEdit: () => void
}

const badge = (text: string) => (
  <span
    key={text}
    className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-400"
  >
    {text}
  </span>
)

export const AlertRoutingRuleRow = ({ rule, onDelete, onEdit }: Props) => {
  const { conditions: c, destinations: d } = rule

  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">{rule.name}</p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {badge(`type: ${c.alertType}`)}
          {badge(`severity: ${c.severity}`)}
          {badge(`branch: ${c.branchId === 'all' ? 'All branches' : c.branchId}`)}
        </div>
        <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-500 dark:text-gray-400">
          {d.teams?.length    ? <span>Teams: {d.teams.join(', ')}</span>    : null}
          {d.whatsapp?.length ? <span>WhatsApp: {d.whatsapp.join(', ')}</span> : null}
          {d.email?.length    ? <span>Email: {d.email.join(', ')}</span>    : null}
        </div>
      </div>
      <div className="mt-0.5 flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={onEdit}
          className="cursor-pointer rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-300"
          aria-label={`Edit rule ${rule.name}`}
        >
          <Pencil size={14} />
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="cursor-pointer rounded-lg p-1.5 text-red-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
          aria-label={`Delete rule ${rule.name}`}
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  )
}
