import { useState } from 'react'
import toast from 'react-hot-toast'
import { Button, Input, Select } from '@/components/user-shared'
import { useIncidentsStore, INCIDENT_ACTION_LABELS } from '@/stores/incidents.store'
import { useAuthStore } from '@/stores/user-auth.store'
import type {
  Alert,
  VisionEvent,
  IncidentSeverity,
  IncidentActionType,
} from '@/types'

interface IncidentFormProps {
  /** Optional source context — pre-fills scope + title */
  source?:
    | { kind: 'alert'; alert: Alert }
    | { kind: 'event'; event: VisionEvent }
    | { kind: 'manual'; branchId: string; regionId: string }
  onCreated: (id: string) => void
  onCancel?: () => void
}

const SEVERITY_OPTIONS: { value: IncidentSeverity; label: string }[] = [
  { value: 'minor', label: 'Minor' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'serious', label: 'Serious' },
  { value: 'critical', label: 'Critical' },
]

const ACTION_OPTIONS: { value: IncidentActionType | ''; label: string }[] = [
  { value: '', label: 'No action yet' },
  ...(Object.entries(INCIDENT_ACTION_LABELS) as [IncidentActionType, string][]).map(
    ([v, l]) => ({ value: v, label: l }),
  ),
]

const toDatetimeLocal = (d: Date) => {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export const IncidentForm = ({ source, onCreated, onCancel }: IncidentFormProps) => {
  const user = useAuthStore(s => s.user)
  const create = useIncidentsStore(s => s.create)

  // Seed values from source
  const seed = (() => {
    if (source?.kind === 'alert') {
      const a = source.alert
      return {
        title: a.title,
        description: a.message,
        regionId: a.regionId ?? user?.regionId ?? '',
        branchId: a.branchId ?? user?.branchId ?? '',
        macId: a.macId,
        cameraId: a.cameraId,
        cameraName: a.cameraName,
        zoneName: a.zoneName,
        severity: a.severity === 'critical' ? 'serious' : ('moderate' as IncidentSeverity),
        sourceAlertId: a.id,
        sourceEventId: a.eventId,
      }
    }
    if (source?.kind === 'event') {
      const e = source.event
      return {
        title: `${e.type.replace(/_/g, ' ')} — ${e.cameraName}`,
        description: `Detected on ${e.cameraName}${e.zoneName ? ` in ${e.zoneName}` : ''}`,
        regionId: e.regionId,
        branchId: e.branchId,
        macId: e.macId,
        cameraId: e.cameraId,
        cameraName: e.cameraName,
        zoneName: e.zoneName,
        severity: e.severity === 'critical' ? 'serious' : ('moderate' as IncidentSeverity),
        sourceEventId: e.id,
        sourceAlertId: undefined,
      }
    }
    return {
      title: '',
      description: '',
      regionId: user?.regionId ?? '',
      branchId: user?.branchId ?? '',
      macId: undefined,
      cameraId: undefined,
      cameraName: undefined,
      zoneName: undefined,
      severity: 'moderate' as IncidentSeverity,
      sourceAlertId: undefined,
      sourceEventId: undefined,
    }
  })()

  const [title, setTitle] = useState(seed.title)
  const [description, setDescription] = useState(seed.description)
  const [severity, setSeverity] = useState<IncidentSeverity>(seed.severity)
  const [worker, setWorker] = useState('')
  const [actionType, setActionType] = useState<IncidentActionType | ''>('')
  const [actionNote, setActionNote] = useState('')
  const [followUp, setFollowUp] = useState(false)
  const [followUpDate, setFollowUpDate] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() + 1)
    d.setHours(9, 0, 0, 0)
    return toDatetimeLocal(d)
  })

  if (!user) return null

  const submit = () => {
    if (title.trim().length < 3) {
      toast.error('Enter an incident title')
      return
    }
    const id = create({
      title: title.trim(),
      description: description.trim(),
      severity,
      orgId: user.orgId,
      regionId: seed.regionId,
      branchId: seed.branchId,
      macId: seed.macId,
      cameraId: seed.cameraId,
      cameraName: seed.cameraName,
      zoneName: seed.zoneName,
      workerIdentifier: worker.trim() || undefined,
      followUpRequired: followUp,
      followUpDueAt: followUp ? new Date(followUpDate) : undefined,
      sourceAlertId: seed.sourceAlertId,
      sourceEventId: seed.sourceEventId,
      initialAction: actionType
        ? { actionType: actionType as IncidentActionType, note: actionNote.trim() || undefined }
        : undefined,
      createdBy: user.id,
      createdByName: user.name,
    })
    toast.success('Incident created')
    onCreated(id)
  }

  return (
    <div className="flex flex-col gap-4">
      <Input label="Title" value={title} onChange={e => setTitle(e.target.value)} />

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Description
        </label>
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          rows={3}
          placeholder="What happened? Who was involved?"
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Select
          label="Severity"
          value={severity}
          onChange={e => setSeverity(e.target.value as IncidentSeverity)}
          options={SEVERITY_OPTIONS}
        />
        <Input
          label="Worker ID (optional)"
          value={worker}
          onChange={e => setWorker(e.target.value)}
          placeholder="Name or badge number"
        />
      </div>

      <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-800">
        <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
          Immediate action taken
        </p>
        <Select
          value={actionType}
          onChange={e => setActionType(e.target.value as IncidentActionType | '')}
          options={ACTION_OPTIONS}
        />
        {actionType && (
          <div className="mt-3">
            <textarea
              value={actionNote}
              onChange={e => setActionNote(e.target.value)}
              rows={2}
              placeholder="Notes (optional)"
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>
        )}
      </div>

      <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-800">
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={followUp}
            onChange={e => setFollowUp(e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
          />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Follow-up required
          </span>
        </label>
        {followUp && (
          <div className="mt-3">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Follow-up due
            </label>
            <input
              type="datetime-local"
              value={followUpDate}
              onChange={e => setFollowUpDate(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm dark:border-gray-700 dark:bg-gray-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2 pt-2">
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button onClick={submit}>Create incident</Button>
      </div>
    </div>
  )
}
