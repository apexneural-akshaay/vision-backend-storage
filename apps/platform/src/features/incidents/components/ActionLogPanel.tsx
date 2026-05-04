import { useState } from 'react'
import toast from 'react-hot-toast'
import { Plus, Check, User } from 'lucide-react'
import { Button, Select } from '@/components/user-shared'
import { useIncidentsStore, INCIDENT_ACTION_LABELS } from '@/stores/incidents.store'
import { useAuthStore } from '@/stores/user-auth.store'
import { formatDateTime } from '@/lib/formatters'
import type { Incident, IncidentActionType } from '@/types'

interface ActionLogPanelProps {
  incident: Incident
}

const ACTION_OPTIONS = (Object.entries(INCIDENT_ACTION_LABELS) as [
  IncidentActionType,
  string,
][]).map(([v, l]) => ({ value: v, label: l }))

export const ActionLogPanel = ({ incident }: ActionLogPanelProps) => {
  const user = useAuthStore(s => s.user)
  const addAction = useIncidentsStore(s => s.addAction)
  const [adding, setAdding] = useState(false)
  const [actionType, setActionType] = useState<IncidentActionType>('verbal_warning')
  const [note, setNote] = useState('')

  const canAct = user && incident.status !== 'closed'

  const submit = () => {
    if (!user) return
    addAction(incident.id, {
      actionType,
      note: note.trim() || undefined,
      takenBy: user.id,
      takenByName: user.name,
    })
    toast.success('Action logged')
    setAdding(false)
    setNote('')
    setActionType('verbal_warning')
  }

  return (
    <div className="flex flex-col gap-3">
      {incident.actions.length === 0 ? (
        <p className="text-sm text-gray-500">No actions logged yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {incident.actions.map(a => (
            <li
              key={a.id}
              className="rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-950"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2">
                  <div className="mt-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white">
                    <Check size={12} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                      {INCIDENT_ACTION_LABELS[a.actionType]}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-500">
                      <User size={10} />
                      {a.takenByName}
                      <span className="text-gray-300">·</span>
                      {formatDateTime(a.takenAt)}
                    </p>
                  </div>
                </div>
              </div>
              {a.note && (
                <p className="mt-2 rounded bg-white px-3 py-2 text-sm text-gray-700 dark:bg-gray-900 dark:text-gray-200">
                  {a.note}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      {canAct && !adding && (
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<Plus size={14} />}
          onClick={() => setAdding(true)}
        >
          Log action
        </Button>
      )}

      {canAct && adding && (
        <div className="flex flex-col gap-3 rounded-lg border border-gray-200 p-3 dark:border-gray-800">
          <Select
            label="Action"
            value={actionType}
            onChange={e => setActionType(e.target.value as IncidentActionType)}
            options={ACTION_OPTIONS}
          />
          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            rows={2}
            placeholder="Notes (optional)"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setAdding(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={submit}>
              Save action
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
