import { useState } from 'react'
import toast from 'react-hot-toast'
import { Plus } from 'lucide-react'
import { Card, CardBody, CardHeader, CardTitle, Button, Input, Select, Dialog } from '@/components/user-shared'
import { useSettingsStore, type AlertRoutingRule } from '@/stores/settings.store'
import { AlertRoutingRuleRow } from '@/features/user-settings/components/AlertRoutingRuleRow'

const ALERT_TYPES = [
  { value: 'any',              label: 'Any type' },
  { value: 'camera_offline',   label: 'Camera offline' },
  { value: 'ppe_violation',    label: 'PPE violation' },
  { value: 'zone_intrusion',   label: 'Zone intrusion' },
  { value: 'mac_offline',      label: 'Mac offline' },
  { value: 'fire_smoke',       label: 'Fire / smoke' },
  { value: 'crowd_density',    label: 'Crowd density' },
  { value: 'manual_sos',       label: 'Manual SOS' },
]

const SEVERITIES = [
  { value: 'any',      label: 'Any severity' },
  { value: 'critical', label: 'Critical' },
  { value: 'warning',  label: 'Warning' },
  { value: 'info',     label: 'Info' },
]

const emptyForm = () => ({
  name:      '',
  alertType: 'any',
  severity:  'critical',
  branchId:  'all',
  teams:     '',
  whatsapp:  '',
  email:     '',
})

const ruleToForm = (r: AlertRoutingRule) => ({
  name:      r.name,
  alertType: r.conditions.alertType,
  severity:  r.conditions.severity,
  branchId:  r.conditions.branchId ?? 'all',
  teams:     (r.destinations.teams    ?? []).join(', '),
  whatsapp:  (r.destinations.whatsapp ?? []).join(', '),
  email:     (r.destinations.email    ?? []).join(', '),
})

export const AlertRoutingPage = () => {
  const rules              = useSettingsStore(s => s.alertRoutingRules)
  const teamsConnected     = useSettingsStore(s => s.teamsConnected)
  const teamsChannels      = useSettingsStore(s => s.teamsChannels)
  const addRule            = useSettingsStore(s => s.addAlertRoutingRule)
  const updateRule         = useSettingsStore(s => s.updateAlertRoutingRule)
  const deleteRule         = useSettingsStore(s => s.deleteAlertRoutingRule)

  const [open, setOpen]             = useState(false)
  const [editingId, setEditingId]   = useState<string | null>(null)
  const [form, setForm]             = useState(emptyForm)

  const patch = (p: Partial<typeof form>) => setForm(f => ({ ...f, ...p }))

  const openAdd = () => {
    setEditingId(null)
    setForm(emptyForm())
    setOpen(true)
  }

  const openEdit = (rule: AlertRoutingRule) => {
    setEditingId(rule.id)
    setForm(ruleToForm(rule))
    setOpen(true)
  }

  const close = () => {
    setOpen(false)
    setEditingId(null)
    setForm(emptyForm())
  }

  const save = () => {
    if (!form.name.trim()) { toast.error('Rule name is required'); return }
    if (!form.teams.trim() && !form.whatsapp.trim() && !form.email.trim()) {
      toast.error('Add at least one destination (Teams, WhatsApp, or Email)')
      return
    }
    const payload: Omit<AlertRoutingRule, 'id'> = {
      name:       form.name,
      conditions: { alertType: form.alertType, severity: form.severity, branchId: form.branchId },
      destinations: {
        ...(form.teams.trim()    ? { teams:    form.teams.split(',').map(s => s.trim()).filter(Boolean) } : {}),
        ...(form.whatsapp.trim() ? { whatsapp: form.whatsapp.split(',').map(s => s.trim()).filter(Boolean) } : {}),
        ...(form.email.trim()    ? { email:    form.email.split(',').map(s => s.trim()).filter(Boolean) } : {}),
      },
    }
    if (editingId) {
      updateRule(editingId, payload)
      toast.success('Rule updated')
    } else {
      addRule(payload)
      toast.success('Routing rule saved')
    }
    close()
  }

  const availableTeamsChannels = teamsConnected
    ? teamsChannels.filter(c => c.enabled).map(c => c.name)
    : []

  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <Card>
        <CardHeader>
          <div className="flex w-full items-center justify-between">
            <CardTitle>Alert Routing Rules</CardTitle>
            <Button size="sm" leftIcon={<Plus size={14} />} onClick={openAdd}>
              Add Rule
            </Button>
          </div>
        </CardHeader>
        <CardBody>
          <p className="mb-4 text-sm text-gray-500">
            Route alerts to specific channels based on type, severity, and branch.
          </p>

          {rules.length === 0 && (
            <p className="text-sm text-gray-400">No routing rules yet. Click Add Rule to create one.</p>
          )}

          <div className="flex flex-col gap-3">
            {rules.map(rule => (
              <AlertRoutingRuleRow
                key={rule.id}
                rule={rule}
                onEdit={() => openEdit(rule)}
                onDelete={() => { deleteRule(rule.id); toast.success('Rule deleted') }}
              />
            ))}
          </div>
        </CardBody>
      </Card>

      <Dialog
        open={open}
        onClose={close}
        title={editingId ? 'Edit Routing Rule' : 'New Routing Rule'}
        description="Route matching alerts to the specified channels automatically."
        size="md"
        footer={
          <div className="flex items-center gap-3">
            <Button onClick={save}>{editingId ? 'Update Rule' : 'Save Rule'}</Button>
            <button
              type="button"
              onClick={close}
              className="cursor-pointer text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            >
              Cancel
            </button>
          </div>
        }
      >
        <div className="flex flex-col gap-5">
          {/* Rule name */}
          <Input
            label="Rule name"
            value={form.name}
            onChange={e => patch({ name: e.target.value })}
            placeholder="e.g. Critical alerts → all managers"
          />

          {/* Conditions */}
          <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-4">
            <p className="mb-0.5 text-sm font-semibold text-gray-700 dark:text-gray-200">Conditions</p>
            <p className="mb-3 text-xs text-gray-400">Alerts matching all conditions will be forwarded.</p>
            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Alert type"
                value={form.alertType}
                onChange={e => patch({ alertType: e.target.value })}
                options={ALERT_TYPES}
              />
              <Select
                label="Severity"
                value={form.severity}
                onChange={e => patch({ severity: e.target.value })}
                options={SEVERITIES}
              />
            </div>
          </div>

          {/* Destinations */}
          <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-4">
            <p className="mb-0.5 text-sm font-semibold text-gray-700 dark:text-gray-200">Destinations</p>
            <p className="mb-4 text-xs text-gray-400">Add at least one destination — Teams, WhatsApp, or Email.</p>
            <div className="flex flex-col gap-4">
              {availableTeamsChannels.length > 0 && (
                <Input
                  label="Microsoft Teams channels"
                  value={form.teams}
                  onChange={e => patch({ teams: e.target.value })}
                  placeholder={availableTeamsChannels.slice(0, 2).join(', ')}
                  helperText="Comma-separated channel names"
                />
              )}
              <Input
                label="WhatsApp numbers"
                value={form.whatsapp}
                onChange={e => patch({ whatsapp: e.target.value })}
                placeholder="+91 98765 43210, +91 87654 32109"
                helperText="Comma-separated international numbers"
              />
              <Input
                label="Email addresses"
                value={form.email}
                onChange={e => patch({ email: e.target.value })}
                placeholder="safety@example.com, ops@example.com"
                helperText="Comma-separated email addresses"
              />
            </div>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
