import { useState, type KeyboardEvent } from 'react'
import { Mail, BellRing, X } from 'lucide-react'
import toast from 'react-hot-toast'
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
  Toggle,
  Select,
  Input,
  Button,
  Dialog,
} from '@/components/user-shared'
import { WhatsAppSetupCard } from '../components/WhatsAppSetupCard'
import { useSettingsStore } from '@/stores/settings.store'
import type { AlertSeverity } from '@/types'

const SEVERITY_OPTIONS = [
  { value: 'critical_only', label: 'Critical only', severities: ['critical'] as AlertSeverity[] },
  { value: 'critical_warning', label: 'Critical + Warnings', severities: ['critical', 'warning'] as AlertSeverity[] },
  { value: 'all', label: 'All (incl. info)', severities: ['critical', 'warning', 'info'] as AlertSeverity[] },
]

const toValue = (sev: AlertSeverity[]) => {
  if (sev.length === 1) return 'critical_only'
  if (sev.length === 2) return 'critical_warning'
  return 'all'
}

export const NotificationChannelsPage = () => {
  const { notificationChannels } = useSettingsStore()
  const updateEmail = useSettingsStore(s => s.updateEmail)
  const updatePush = useSettingsStore(s => s.updatePush)
  const setPushGranted = useSettingsStore(s => s.setPushPermissionGranted)

  const email = notificationChannels.email
  const push = notificationChannels.push

  const [emailDraft, setEmailDraft] = useState('')
  const [prePromptOpen, setPrePromptOpen] = useState(false)
  const [deniedOpen, setDeniedOpen] = useState(false)

  const addEmail = () => {
    const v = emailDraft.trim()
    if (!v || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) {
      toast.error('Enter a valid email')
      return
    }
    if (email.emailAddresses.includes(v)) {
      setEmailDraft('')
      return
    }
    updateEmail({ emailAddresses: [...email.emailAddresses, v] })
    setEmailDraft('')
  }

  const handleEmailKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addEmail()
    }
  }

  const requestPush = async () => {
    setPrePromptOpen(false)
    if (!('Notification' in window)) {
      toast.error('Push notifications not supported on this device')
      return
    }
    if (Notification.permission === 'denied') {
      setDeniedOpen(true)
      return
    }
    try {
      const result = await Notification.requestPermission()
      if (result === 'granted') {
        setPushGranted(true)
        toast.success('Push notifications enabled')
      } else {
        toast.error('Permission not granted')
      }
    } catch {
      toast.error('Could not request permission')
    }
  }

  const togglePush = (enabled: boolean) => {
    if (!enabled) {
      updatePush({ enabled: false })
      return
    }
    if (Notification.permission === 'granted') {
      setPushGranted(true)
      return
    }
    setPrePromptOpen(true)
  }

  return (
    <div className="flex max-w-2xl flex-col gap-4">
      {/* Email */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Mail size={18} className="text-blue-500" />
            <CardTitle>Email alerts</CardTitle>
          </div>
          <Toggle
            checked={email.enabled}
            onChange={v => updateEmail({ enabled: v })}
            ariaLabel="Enable email alerts"
          />
        </CardHeader>
        <CardBody>
          {!email.enabled ? (
            <p className="text-sm text-gray-500">Enable email alerts to receive detailed event reports.</p>
          ) : (
            <div className="flex flex-col gap-4">
              <div>
                <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Recipients
                </p>
                {email.emailAddresses.length > 0 && (
                  <ul className="mb-2 flex flex-wrap gap-2">
                    {email.emailAddresses.map(addr => (
                      <li
                        key={addr}
                        className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 py-1 pl-3 pr-1 text-sm dark:border-gray-800 dark:bg-gray-900"
                      >
                        <span>{addr}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateEmail({
                              emailAddresses: email.emailAddresses.filter(x => x !== addr),
                            })
                          }
                          aria-label={`Remove ${addr}`}
                          className="cursor-pointer rounded-full p-1 text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
                        >
                          <X size={11} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <Input
                  value={emailDraft}
                  onChange={e => setEmailDraft(e.target.value)}
                  onKeyDown={handleEmailKey}
                  onBlur={addEmail}
                  placeholder="safety@company.com"
                />
              </div>

              <Select
                label="Send alerts for"
                options={SEVERITY_OPTIONS}
                value={toValue(email.enabledSeverities)}
                onChange={e => {
                  const opt = SEVERITY_OPTIONS.find(o => o.value === e.target.value)!
                  updateEmail({ enabledSeverities: opt.severities })
                }}
              />

              <Button
                variant="secondary"
                onClick={() => toast.success('Test email sent')}
                fullWidth
              >
                Send test email
              </Button>
            </div>
          )}
        </CardBody>
      </Card>

      {/* WhatsApp */}
      <WhatsAppSetupCard />

      {/* Push */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <BellRing size={18} className="text-brand-500" />
            <CardTitle>Browser push notifications</CardTitle>
          </div>
          <Toggle
            checked={push.enabled && push.permissionGranted}
            onChange={togglePush}
            ariaLabel="Enable push notifications"
          />
        </CardHeader>
        <CardBody>
          {!push.permissionGranted ? (
            <p className="text-sm text-gray-500">
              Get instant browser notifications for safety alerts, even when this tab is in the background.
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                Browser notifications are enabled.
              </p>
              <Select
                label="Send alerts for"
                options={SEVERITY_OPTIONS}
                value={toValue(push.enabledSeverities)}
                onChange={e => {
                  const opt = SEVERITY_OPTIONS.find(o => o.value === e.target.value)!
                  updatePush({ enabledSeverities: opt.severities })
                }}
              />
            </div>
          )}
        </CardBody>
      </Card>

      <Dialog
        open={prePromptOpen}
        onClose={() => setPrePromptOpen(false)}
        title="Stay informed on the go"
        description="Get instant alerts for safety violations and camera issues, even when the app is in the background."
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setPrePromptOpen(false)}>
              Maybe later
            </Button>
            <Button onClick={requestPush}>Enable notifications</Button>
          </div>
        }
      >
        <p className="text-sm text-gray-500">
          Your browser will ask for permission. You can change this any time from your browser settings.
        </p>
      </Dialog>

      <Dialog
        open={deniedOpen}
        onClose={() => setDeniedOpen(false)}
        title="Notifications blocked"
        size="sm"
        footer={
          <div className="flex justify-end">
            <Button onClick={() => setDeniedOpen(false)}>Got it</Button>
          </div>
        }
      >
        <p className="text-sm text-gray-500">
          Your browser is blocking notifications for this site. To enable them, open your browser's
          site settings for this URL and set notifications to "Allow".
        </p>
      </Dialog>
    </div>
  )
}
