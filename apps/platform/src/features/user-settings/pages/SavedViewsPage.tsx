import { useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { Plus, Trash2, Pencil, ExternalLink, Filter } from 'lucide-react'
import { Card, CardBody, CardHeader, CardTitle, Button, Input, Select, Dialog } from '@/components/user-shared'
import { useSavedViewsStore, type AlertFilterPreset } from '@/stores/saved-views.store'

const ALERT_TYPE_OPTIONS = [
  { value: '',               label: 'Any type'       },
  { value: 'ppe_violation',  label: 'PPE violation'  },
  { value: 'zone_intrusion', label: 'Zone intrusion' },
  { value: 'fire_smoke',     label: 'Fire / smoke'   },
  { value: 'crowd_density',  label: 'Crowd density'  },
  { value: 'camera_offline', label: 'Camera offline' },
  { value: 'mac_offline',    label: 'Mac offline'    },
  { value: 'manual_sos',     label: 'Manual SOS'     },
]

const SEVERITY_OPTIONS = [
  { value: '',         label: 'Any severity' },
  { value: 'critical', label: 'Critical'     },
  { value: 'warning',  label: 'Warning'      },
  { value: 'info',     label: 'Info'         },
]

const STATUS_OPTIONS = [
  { value: '',           label: 'Any status'  },
  { value: 'unresolved', label: 'Unresolved'  },
  { value: 'resolved',   label: 'Resolved'    },
  { value: 'escalated',  label: 'Escalated'   },
]

const FILTER_LABELS: Record<string, string> = {
  alertType:  'Type',
  severity:   'Severity',
  status:     'Status',
  branchId:   'Branch',
  zoneId:     'Zone',
  cameraId:   'Camera',
  dateFrom:   'From',
  dateTo:     'To',
}

const ALL_TYPE_LABELS: Record<string, string> = Object.fromEntries(ALERT_TYPE_OPTIONS.map(o => [o.value, o.label]))
const ALL_SEV_LABELS:  Record<string, string> = Object.fromEntries(SEVERITY_OPTIONS.map(o => [o.value, o.label]))
const ALL_STAT_LABELS: Record<string, string> = Object.fromEntries(STATUS_OPTIONS.map(o => [o.value, o.label]))

function filterChips(filters: AlertFilterPreset['filters']) {
  const chips: { key: string; label: string }[] = []
  if (filters.alertType) chips.push({ key: 'alertType', label: `Type: ${ALL_TYPE_LABELS[filters.alertType] ?? filters.alertType}` })
  if (filters.severity)  chips.push({ key: 'severity',  label: `Severity: ${ALL_SEV_LABELS[filters.severity] ?? filters.severity}` })
  if (filters.status)    chips.push({ key: 'status',    label: `Status: ${ALL_STAT_LABELS[filters.status] ?? filters.status}` })
  if (filters.branchId)  chips.push({ key: 'branchId',  label: `Branch: ${filters.branchId}` })
  if (filters.dateFrom)  chips.push({ key: 'dateFrom',  label: `From: ${filters.dateFrom}` })
  if (filters.dateTo)    chips.push({ key: 'dateTo',    label: `To: ${filters.dateTo}` })
  return chips
}

function buildQueryString(filters: AlertFilterPreset['filters']): string {
  const params = new URLSearchParams()
  if (filters.alertType) params.set('type', filters.alertType)
  if (filters.severity)  params.set('severity', filters.severity)
  if (filters.status)    params.set('status', filters.status)
  if (filters.branchId)  params.set('branchId', filters.branchId)
  if (filters.dateFrom)  params.set('dateFrom', filters.dateFrom)
  if (filters.dateTo)    params.set('dateTo', filters.dateTo)
  return params.toString()
}

const emptyFilters = (): AlertFilterPreset['filters'] => ({
  alertType: '', severity: '', status: '', branchId: '', dateFrom: '', dateTo: '',
})

const emptyForm = () => ({ name: '', description: '', filters: emptyFilters() })

function ViewCard({ view, onEdit, onDelete }: { view: AlertFilterPreset; onEdit: () => void; onDelete: () => void }) {
  const navigate = useNavigate()
  const chips = filterChips(view.filters)

  const apply = () => {
    const qs = buildQueryString(view.filters)
    navigate(`/app/alerts${qs ? `?${qs}` : ''}`)
    toast.success(`Applied "${view.name}"`)
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Filter size={13} className="shrink-0 text-brand-500" />
            <p className="font-medium text-gray-800 dark:text-gray-200">{view.name}</p>
          </div>
          {view.description && (
            <p className="mt-0.5 text-xs text-gray-400">{view.description}</p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onEdit}
            className="cursor-pointer rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800"
          >
            <Pencil size={13} />
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="cursor-pointer rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {chips.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {chips.map(c => (
            <span key={c.key} className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-400">
              {c.label}
            </span>
          ))}
        </div>
      ) : (
        <p className="mt-2 text-xs text-gray-400">No filters — shows all alerts</p>
      )}

      <div className="mt-3 flex items-center justify-between">
        <span className="text-[11px] text-gray-300 dark:text-gray-600">Created {view.createdAt}</span>
        <button
          type="button"
          onClick={apply}
          className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-700 transition-colors hover:bg-brand-100 dark:bg-brand-500/10 dark:text-brand-400 dark:hover:bg-brand-500/20"
        >
          <ExternalLink size={11} />
          Open in Alerts
        </button>
      </div>
    </div>
  )
}

export const SavedViewsPage = () => {
  const { views, addView, updateView, deleteView } = useSavedViewsStore()
  const [open, setOpen]       = useState(false)
  const [editId, setEditId]   = useState<string | null>(null)
  const [form, setForm]       = useState(emptyForm)

  const patchForm    = (p: Partial<typeof form>) => setForm(f => ({ ...f, ...p }))
  const patchFilters = (p: Partial<AlertFilterPreset['filters']>) =>
    setForm(f => ({ ...f, filters: { ...f.filters, ...p } }))

  const openAdd = () => {
    setEditId(null)
    setForm(emptyForm())
    setOpen(true)
  }

  const openEdit = (view: AlertFilterPreset) => {
    setEditId(view.id)
    setForm({ name: view.name, description: view.description ?? '', filters: { ...emptyFilters(), ...view.filters } })
    setOpen(true)
  }

  const close = () => {
    setOpen(false)
    setEditId(null)
    setForm(emptyForm())
  }

  const save = () => {
    if (!form.name.trim()) { toast.error('View name is required'); return }
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      filters: Object.fromEntries(Object.entries(form.filters).filter(([, v]) => v !== '')) as AlertFilterPreset['filters'],
    }
    if (editId) {
      updateView(editId, payload)
      toast.success('View updated')
    } else {
      addView(payload)
      toast.success('Saved view created')
    }
    close()
  }

  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <Card>
        <CardHeader>
          <div className="flex w-full items-center justify-between">
            <CardTitle>Saved Views</CardTitle>
            <Button size="sm" leftIcon={<Plus size={14} />} onClick={openAdd}>
              New View
            </Button>
          </div>
        </CardHeader>
        <CardBody>
          <p className="mb-4 text-sm text-gray-500">
            Save filter combinations as named views and open them instantly from the Alerts page.
          </p>

          {views.length === 0 ? (
            <p className="text-sm text-gray-400">No saved views yet. Click New View to create one.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {views.map(v => (
                <ViewCard
                  key={v.id}
                  view={v}
                  onEdit={() => openEdit(v)}
                  onDelete={() => { deleteView(v.id); toast.success('View deleted') }}
                />
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      <Dialog
        open={open}
        onClose={close}
        title={editId ? 'Edit Saved View' : 'New Saved View'}
        description="Define a filter combination to save as a reusable view."
        size="md"
        footer={
          <div className="flex items-center gap-3">
            <Button onClick={save}>{editId ? 'Update View' : 'Save View'}</Button>
            <button type="button" onClick={close} className="cursor-pointer text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">Cancel</button>
          </div>
        }
      >
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="View name"
              value={form.name}
              onChange={e => patchForm({ name: e.target.value })}
              placeholder="e.g. Critical — Plant A"
            />
            <Input
              label="Description (optional)"
              value={form.description}
              onChange={e => patchForm({ description: e.target.value })}
              placeholder="Short description"
            />
          </div>

          <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-4">
            <p className="mb-0.5 text-sm font-semibold text-gray-700 dark:text-gray-200">Filters</p>
            <p className="mb-4 text-xs text-gray-400">Leave a filter blank to match all values.</p>
            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Alert type"
                value={form.filters.alertType ?? ''}
                onChange={e => patchFilters({ alertType: e.target.value })}
                options={ALERT_TYPE_OPTIONS}
              />
              <Select
                label="Severity"
                value={form.filters.severity ?? ''}
                onChange={e => patchFilters({ severity: e.target.value })}
                options={SEVERITY_OPTIONS}
              />
              <Select
                label="Status"
                value={form.filters.status ?? ''}
                onChange={e => patchFilters({ status: e.target.value })}
                options={STATUS_OPTIONS}
              />
              <Input
                label="Branch ID (optional)"
                value={form.filters.branchId ?? ''}
                onChange={e => patchFilters({ branchId: e.target.value })}
                placeholder="e.g. branch-1"
              />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Date from</label>
                <input
                  type="date"
                  value={form.filters.dateFrom ?? ''}
                  onChange={e => patchFilters({ dateFrom: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Date to</label>
                <input
                  type="date"
                  value={form.filters.dateTo ?? ''}
                  onChange={e => patchFilters({ dateTo: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                />
              </div>
            </div>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
