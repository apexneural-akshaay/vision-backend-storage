import { useState } from 'react'
import toast from 'react-hot-toast'
import { MessageCircle } from 'lucide-react'
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
  Toggle,
  Button,
  Input,
  Select,
} from '@/components/user-shared'
import { PhoneNumberChips } from './PhoneNumberChips'
import { TemplatePreviewCard } from './TemplatePreviewCard'
import { useSettingsStore } from '@/stores/settings.store'
import { sendWhatsAppTemplate } from '@/lib/whatsapp.service'
import type { AlertSeverity } from '@/types'

const SEVERITY_OPTIONS: { value: string; label: string; severities: AlertSeverity[] }[] = [
  { value: 'critical_only', label: 'Critical only', severities: ['critical'] },
  { value: 'critical_warning', label: 'Critical + Warnings', severities: ['critical', 'warning'] },
]

const severityValue = (severities: AlertSeverity[]): string => {
  if (severities.length === 1 && severities[0] === 'critical') return 'critical_only'
  return 'critical_warning'
}

export const WhatsAppSetupCard = () => {
  const config = useSettingsStore(s => s.notificationChannels.whatsapp)
  const update = useSettingsStore(s => s.updateWhatsApp)
  const [testSending, setTestSending] = useState(false)

  const sendTest = async () => {
    if (config.phoneNumbers.length === 0) {
      toast.error('Add a phone number first')
      return
    }
    setTestSending(true)
    await sendWhatsAppTemplate(
      {
        id: 'test',
        type: 'ppe_violation',
        severity: 'warning',
        title: 'Test message',
        message: 'Test',
        orgId: 'org-001',
        cameraName: 'Main Entrance',
        zoneName: 'Entry Zone',
        timestamp: new Date(),
        status: 'active',
      },
      config,
      { missingPPE: ['hard_hat'] },
    )
    setTestSending(false)
    toast.success('Test message sent')
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <MessageCircle size={18} className="text-emerald-500" />
          <CardTitle>WhatsApp alerts</CardTitle>
        </div>
        <Toggle
          checked={config.enabled}
          onChange={v => update({ enabled: v })}
          ariaLabel="Enable WhatsApp alerts"
        />
      </CardHeader>
      <CardBody>
        {!config.enabled ? (
          <p className="text-sm text-gray-500">
            Enable WhatsApp alerts to deliver alerts to your managers' phones.
          </p>
        ) : (
          <div className="flex flex-col gap-5">
            <PhoneNumberChips
              label="Store manager numbers"
              helperText="Must be WhatsApp-enabled numbers. Press Enter to add."
              values={config.phoneNumbers}
              onChange={nums => update({ phoneNumbers: nums })}
            />

            <Select
              label="Send alerts for"
              options={SEVERITY_OPTIONS}
              value={severityValue(config.enabledSeverities)}
              onChange={e => {
                const opt = SEVERITY_OPTIONS.find(o => o.value === e.target.value)!
                update({ enabledSeverities: opt.severities })
              }}
            />

            <div className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3 dark:border-gray-800">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                  Daily summary message
                </p>
                <p className="text-xs text-gray-500">
                  Morning digest with compliance stats
                </p>
              </div>
              <Toggle
                checked={config.dailySummaryEnabled}
                onChange={v => update({ dailySummaryEnabled: v })}
                ariaLabel="Enable daily summary"
              />
            </div>

            {config.dailySummaryEnabled && (
              <div className="flex items-center gap-2">
                <Input
                  label="Send at"
                  type="time"
                  className="max-w-[160px]"
                  value={config.dailySummaryTime}
                  onChange={e => update({ dailySummaryTime: e.target.value })}
                />
              </div>
            )}

            <TemplatePreviewCard />

            <Button variant="secondary" onClick={sendTest} loading={testSending} fullWidth>
              Send test message
            </Button>
          </div>
        )}
      </CardBody>
    </Card>
  )
}
