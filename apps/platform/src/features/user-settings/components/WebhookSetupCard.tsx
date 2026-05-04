import { useState } from 'react'
import toast from 'react-hot-toast'
import { Plus, Trash2, ChevronDown, ChevronUp, Copy } from 'lucide-react'
import { Card, CardBody, CardHeader, CardTitle, Button, Input, Toggle, Dialog } from '@/components/user-shared'
import { useSettingsStore, type WebhookConfig } from '@/stores/settings.store'
import { triggerWebhook, buildAlertPayload } from '@/lib/webhook.service'

const ALL_EVENTS = [
  'event.detected',
  'event.acknowledged',
  'alert.triggered',
  'camera.status_changed',
  'mac.status_changed',
  'report.generated',
]

const randHex = () => Math.random().toString(16).slice(2, 18)

const emptyForm = () => ({
  name: '',
  url: '',
  secret: `sha256_mock_${randHex()}`,
  events: [] as string[],
  active: true,
})

export const WebhookSetupCard = () => {
  const webhooks      = useSettingsStore(s => s.webhooks)
  const addWebhook    = useSettingsStore(s => s.addWebhook)
  const deleteWebhook = useSettingsStore(s => s.deleteWebhook)
  const updateWebhook = useSettingsStore(s => s.updateWebhook)

  const [open, setOpen]         = useState(false)
  const [form, setForm]         = useState(emptyForm)
  const [testing, setTesting]   = useState(false)
  const [expanded, setExpanded] = useState<string | null>(null)

  const patch = (p: Partial<typeof form>) => setForm(f => ({ ...f, ...p }))

  const toggleEvent = (ev: string) =>
    patch({ events: form.events.includes(ev) ? form.events.filter(e => e !== ev) : [...form.events, ev] })

  const close = () => { setOpen(false); setForm(emptyForm()) }

  const testWebhook = async () => {
    setTesting(true)
    const payload = buildAlertPayload({ id: 'test-001', type: 'alert.triggered', severity: 'warning' })
    await triggerWebhook(form.url || 'https://example.com', payload)
    setTesting(false)
    toast.success('200 OK ✓')
  }

  const save = () => {
    if (!form.name.trim()) { toast.error('Webhook name is required'); return }
    if (!form.url.trim())  { toast.error('Endpoint URL is required'); return }
    addWebhook({ name: form.name, url: form.url, secret: form.secret, events: form.events, active: form.active })
    toast.success('Webhook saved')
    close()
  }

  const copy = (text: string) =>
    navigator.clipboard.writeText(text).then(() => toast.success('Copied'))

  const formatDate = (d?: Date) => d ? new Date(d).toLocaleString() : '—'

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex w-full items-center justify-between">
            <CardTitle>Webhooks</CardTitle>
            <Button size="sm" leftIcon={<Plus size={14} />} onClick={() => setOpen(true)}>
              Add Webhook
            </Button>
          </div>
        </CardHeader>
        <CardBody>
          {webhooks.length === 0 && (
            <p className="text-sm text-gray-400">No webhooks configured yet.</p>
          )}
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {webhooks.map((wh: WebhookConfig) => (
              <div key={wh.id} className="py-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-800 dark:text-gray-200">{wh.name}</p>
                    <p className="truncate text-xs text-gray-400">{wh.url}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className={[
                      'rounded-full px-2 py-0.5 text-xs font-medium',
                      wh.active
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-gray-100 text-gray-500 dark:bg-gray-800',
                    ].join(' ')}>
                      {wh.active ? 'Active' : 'Inactive'}
                    </span>
                    <Toggle checked={wh.active} onChange={v => updateWebhook(wh.id, { active: v })} />
                    <button
                      type="button"
                      onClick={() => setExpanded(expanded === wh.id ? null : wh.id)}
                      className="cursor-pointer text-gray-400 hover:text-gray-600"
                    >
                      {expanded === wh.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => { deleteWebhook(wh.id); toast.success('Webhook deleted') }}
                      className="cursor-pointer text-red-400 hover:text-red-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="mt-1 flex flex-wrap gap-1">
                  {wh.events.map(ev => (
                    <span key={ev} className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                      {ev}
                    </span>
                  ))}
                </div>
                {expanded === wh.id && (
                  <div className="mt-3 rounded-lg bg-gray-900 p-3 text-xs text-green-400">
                    <p className="mb-1 font-semibold text-gray-400">Sample payload</p>
                    <pre className="overflow-x-auto whitespace-pre-wrap break-all">
                      {JSON.stringify({
                        event: wh.events[0] ?? 'alert.triggered',
                        timestamp: new Date().toISOString(),
                        signature: wh.secret,
                        data: { alertId: 'alert-001', type: 'ppe_violation', severity: 'critical' },
                      }, null, 2)}
                    </pre>
                    {wh.lastTriggered && (
                      <p className="mt-2 text-gray-500">
                        Last triggered: {formatDate(wh.lastTriggered)} — HTTP {wh.lastStatus}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      <Dialog
        open={open}
        onClose={close}
        title="Add Webhook"
        description="Receive HTTP POST notifications when platform events occur."
        size="lg"
        footer={
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={save}>Save Webhook</Button>
            <Button variant="secondary" onClick={testWebhook} disabled={testing}>
              {testing ? 'Sending…' : 'Send Test'}
            </Button>
            <button type="button" onClick={close} className="cursor-pointer text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
              Cancel
            </button>
          </div>
        }
      >
        <div className="flex flex-col gap-5">
          {/* Name + URL */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Name"
              value={form.name}
              onChange={e => patch({ name: e.target.value })}
              placeholder="Slack Safety Channel"
            />
            <Input
              label="Endpoint URL"
              value={form.url}
              onChange={e => patch({ url: e.target.value })}
              placeholder="https://hooks.example.com/…"
            />
          </div>

          {/* Secret */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Signing secret <span className="font-normal text-gray-400">(auto-generated)</span>
            </label>
            <div className="flex items-center gap-2">
              <code className="flex-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 font-mono text-xs text-gray-700 dark:border-gray-700 dark:bg-gray-800/60 dark:text-gray-300">
                {form.secret}
              </code>
              <button
                type="button"
                onClick={() => copy(form.secret)}
                title="Copy secret"
                className="cursor-pointer rounded-lg border border-gray-200 p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:border-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-300"
              >
                <Copy size={14} />
              </button>
            </div>
            <p className="mt-1 text-xs text-gray-400">Use this to verify the <code className="font-mono">X-Vision-Signature</code> header on incoming requests.</p>
          </div>

          {/* Events */}
          <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-4">
            <p className="mb-0.5 text-sm font-semibold text-gray-700 dark:text-gray-200">Events to subscribe</p>
            <p className="mb-3 text-xs text-gray-400">Your endpoint will only receive the selected event types.</p>
            <div className="flex flex-wrap gap-2">
              {ALL_EVENTS.map(ev => (
                <button
                  key={ev}
                  type="button"
                  onClick={() => toggleEvent(ev)}
                  className={[
                    'cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                    form.events.includes(ev)
                      ? 'border-brand-400 bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300'
                      : 'border-gray-200 text-gray-500 hover:border-brand-300 hover:text-brand-600 dark:border-gray-700 dark:text-gray-400 dark:hover:border-brand-600',
                  ].join(' ')}
                >
                  {ev}
                </button>
              ))}
            </div>
            {form.events.length === 0 && (
              <p className="mt-3 flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-500" />
                Select at least one event to trigger this webhook.
              </p>
            )}
          </div>
        </div>
      </Dialog>
    </>
  )
}
