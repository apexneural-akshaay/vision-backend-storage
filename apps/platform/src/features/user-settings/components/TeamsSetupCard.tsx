import { useState } from 'react'
import toast from 'react-hot-toast'
import { CheckCircle, Unplug, Send } from 'lucide-react'
import { Card, CardBody, CardHeader, CardTitle, Button, Toggle, Select } from '@/components/user-shared'
import { useSettingsStore } from '@/stores/settings.store'

const MOCK_CHANNELS = [
  { id: 'ch-001', name: '#safety-alerts',   webhookUrl: 'https://teams.mock/safety',   enabled: true },
  { id: 'ch-002', name: '#store-managers',  webhookUrl: 'https://teams.mock/store',    enabled: true },
  { id: 'ch-003', name: '#operations',      webhookUrl: 'https://teams.mock/ops',      enabled: false },
  { id: 'ch-004', name: '#management',      webhookUrl: 'https://teams.mock/mgmt',     enabled: false },
]

const CARD_TEMPLATES = [
  { value: 'ppe_violation',  label: 'PPE Violation' },
  { value: 'camera_offline', label: 'Camera Offline' },
  { value: 'sos_alert',      label: 'SOS Alert' },
  { value: 'daily_summary',  label: 'Daily Safety Summary' },
]

const ADAPTIVE_CARD_PREVIEWS: Record<string, {
  title: string; subtitle: string; facts: { label: string; value: string }[]; actions: string[]
}> = {
  ppe_violation: {
    title: '⚠️ PPE Violation Detected',
    subtitle: 'Camera: Main Entrance · Zone: Entry',
    facts: [
      { label: 'Missing PPE', value: 'Hard Hat, Safety Vest' },
      { label: 'Branch',      value: 'Banjara Hills Store' },
      { label: 'Severity',    value: 'Warning' },
      { label: 'Time',        value: '09:42 AM, 23 Apr 2026' },
    ],
    actions: ['View Event', 'Acknowledge', 'View Live Camera'],
  },
  camera_offline: {
    title: '🚨 Camera Offline',
    subtitle: 'Camera: Floor B CH-04',
    facts: [
      { label: 'Mac Unit',    value: 'Floor B Processing Unit' },
      { label: 'Branch',      value: 'Secunderabad Store' },
      { label: 'Offline for', value: '12 minutes' },
    ],
    actions: ['View Camera', 'View Mac Status'],
  },
  sos_alert: {
    title: '🆘 SOS Alert Triggered',
    subtitle: 'Manual SOS by Store Manager',
    facts: [
      { label: 'Triggered by', value: 'Rajesh Kumar' },
      { label: 'Branch',       value: 'Banjara Hills Store' },
      { label: 'Time',         value: '14:08 PM, 23 Apr 2026' },
    ],
    actions: ['Call Store', 'View Incident', 'Acknowledge'],
  },
  daily_summary: {
    title: '📊 Daily Safety Summary',
    subtitle: 'Today · Banjara Hills Region',
    facts: [
      { label: 'Compliance',   value: '92% (+3% vs yesterday)' },
      { label: 'Events',       value: '14 events, 2 critical' },
      { label: 'Open alerts',  value: '3 active' },
    ],
    actions: ['Open Analytics', 'View All Alerts'],
  },
}

const delay = (ms: number) => new Promise(r => setTimeout(r, ms))

export const TeamsSetupCard = () => {
  const teamsConnected = useSettingsStore(s => s.teamsConnected)
  const teamsChannels  = useSettingsStore(s => s.teamsChannels)
  const setTeamsConnected = useSettingsStore(s => s.setTeamsConnected)
  const setTeamsChannels  = useSettingsStore(s => s.setTeamsChannels)
  const [connecting, setConnecting] = useState(false)
  const [previewTemplate, setPreviewTemplate] = useState('ppe_violation')

  const channels = teamsChannels.length ? teamsChannels : MOCK_CHANNELS

  const connect = async () => {
    setConnecting(true)
    await delay(1500)
    setTeamsConnected(true)
    setTeamsChannels(MOCK_CHANNELS)
    setConnecting(false)
    toast.success('Microsoft Teams connected')
  }

  const disconnect = () => {
    setTeamsConnected(false)
    setTeamsChannels([])
    toast.success('Teams disconnected')
  }

  const toggleChannel = (id: string, enabled: boolean) => {
    setTeamsChannels(channels.map(c => c.id === id ? { ...c, enabled } : c))
  }

  const sendTestCard = async () => {
    await delay(800)
    toast.success('Test Adaptive Card sent to enabled channels')
  }

  const preview = ADAPTIVE_CARD_PREVIEWS[previewTemplate]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Microsoft Teams</CardTitle>
      </CardHeader>
      <CardBody>
        {!teamsConnected ? (
          <div className="flex flex-col items-start gap-3">
            <p className="text-sm text-gray-500">
              Connect Teams to receive Adaptive Card alerts directly in your channels.
            </p>
            <Button onClick={connect} disabled={connecting}>
              {connecting ? 'Connecting…' : 'Connect Microsoft Teams'}
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-2 text-sm font-medium text-green-600 dark:text-green-400">
              <CheckCircle size={16} />
              Connected to Microsoft Teams
            </div>

            {/* Channels */}
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {channels.map(ch => (
                <div key={ch.id} className="flex items-center justify-between py-2.5">
                  <span className="text-sm text-gray-700 dark:text-gray-300">{ch.name}</span>
                  <Toggle checked={ch.enabled} onChange={v => toggleChannel(ch.id, v)} />
                </div>
              ))}
            </div>

            {/* Adaptive Card preview */}
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900/50">
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Adaptive Card preview
                </p>
                <Select
                  className="max-w-[200px] h-8 text-xs"
                  value={previewTemplate}
                  onChange={e => setPreviewTemplate(e.target.value)}
                  options={CARD_TEMPLATES}
                />
              </div>

              {/* Mock Adaptive Card */}
              <div className="rounded-lg border border-gray-300 bg-white p-4 shadow-sm dark:border-gray-600 dark:bg-gray-800">
                <div className="mb-3 border-l-4 border-l-brand-500 pl-3">
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-50">{preview.title}</p>
                  <p className="mt-0.5 text-xs text-gray-500">{preview.subtitle}</p>
                </div>
                <dl className="mb-3 grid grid-cols-2 gap-x-4 gap-y-1.5">
                  {preview.facts.map(f => (
                    <div key={f.label}>
                      <dt className="text-[10px] uppercase tracking-wide text-gray-400">{f.label}</dt>
                      <dd className="text-xs font-medium text-gray-700 dark:text-gray-200">{f.value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="flex flex-wrap gap-1.5">
                  {preview.actions.map(a => (
                    <span key={a} className="rounded-md bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
                      {a}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <Button variant="secondary" onClick={disconnect}>
                <Unplug size={14} className="mr-1.5" />
                Disconnect
              </Button>
              <Button onClick={sendTestCard}>
                <Send size={14} className="mr-1.5" />
                Send test card
              </Button>
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  )
}
