// Mock WhatsApp delivery. In production this moves server-side — the token
// must never be exposed in the browser.

import { format } from 'date-fns'
import { formatRelative, formatDateTime } from './formatters'
import type { Alert, WhatsAppChannelConfig, PPEType } from '@/types'
import { PPE_LABELS } from '@/types'
import { useHierarchyStore } from '@/stores/hierarchy.store'

export interface TemplateMessage {
  name: string
  header: string
  body: string
  footer: string
  buttons: { label: string; url: string }[]
  variables: Record<string, string>
  recipients: string[]
}

const DEEP_LINK = 'vision://'
const buttonUrl = (path: string) => `${DEEP_LINK}${path.replace(/^\//, '')}`

// Incident report deep link — carries alertId + type so the incidents page
// can pre-fill the form when opened via this link.
const reportIncidentUrl = (a: Alert) =>
  buttonUrl(`/app/incidents?alertId=${a.id}&type=${a.type}&cameraId=${a.cameraId ?? ''}&branchId=${a.branchId ?? ''}`)

const INCIDENT_ESCALATION_LINE =
  '\n📋 To escalate this as a formal incident, tap *Report Incident* below.'

const managerName = 'Rajesh' // mocked

const formatPPEList = (ppe: PPEType[] | undefined): string =>
  !ppe?.length ? 'PPE' : ppe.map(p => PPE_LABELS[p]).join(', ')

const branchName = (branchId: string | undefined) =>
  branchId
    ? useHierarchyStore.getState().branches.find(b => b.id === branchId)?.name ?? '—'
    : '—'

const macName = (macId: string | undefined) =>
  macId
    ? useHierarchyStore.getState().macs.find(m => m.id === macId)?.displayName ?? '—'
    : '—'

const cameraOfflineTemplate = (a: Alert): TemplateMessage => ({
  name: 'vision_camera_offline',
  header: '🚨 Camera Offline Alert',
  body: `Hi ${managerName},

Your camera *${a.cameraName}* has gone offline.

📹 Channel: CH ${a.cameraId?.slice(-2) ?? '01'}
🏪 Store: *${branchName(a.branchId)}*
🖥️ Mac Unit: ${macName(a.macId)}
🕐 Offline since: ${formatRelative(a.timestamp)}

Please check the camera and Mac unit connection.`,
  footer: 'Vision Platform',
  buttons: [
    { label: 'View Camera', url: buttonUrl(`/app/devices/${a.cameraId}`) },
    { label: 'View Mac', url: buttonUrl(`/app/macs/${a.macId}`) },
  ],
  variables: {},
  recipients: [],
})

const ppeViolationTemplate = (a: Alert, missing: PPEType[] = []): TemplateMessage => ({
  name: 'vision_ppe_violation',
  header: '⚠️ PPE Violation Detected',
  body: `Hi ${managerName},

📹 Camera: *${a.cameraName}*
🏪 Store: *${branchName(a.branchId)}*
📍 Zone: *${a.zoneName ?? '—'}*
🦺 Missing: *${formatPPEList(missing)}*
🕐 ${formatDateTime(a.timestamp)}${INCIDENT_ESCALATION_LINE}`,
  footer: 'Vision Platform',
  // WhatsApp Business API: max 2 URL call-to-action buttons per template.
  // In production, pick the two most critical; the third can move to a follow-up message.
  buttons: [
    { label: 'View Event',        url: buttonUrl(`/app/events/${a.eventId}`) },
    { label: 'Report Incident',   url: reportIncidentUrl(a) },
  ],
  variables: {},
  recipients: [],
})

const zoneIntrusionTemplate = (a: Alert): TemplateMessage => ({
  name: 'vision_zone_intrusion',
  header: '🚧 Restricted Zone Entry',
  body: `Hi ${managerName},

An unauthorized entry has been detected in a restricted zone.

📹 Camera: *${a.cameraName}*
🏪 Store: *${branchName(a.branchId)}*
🚧 Zone: *${a.zoneName}*
🕐 Time: ${formatDateTime(a.timestamp)}
📊 Confidence: 92%

Please review the event and take appropriate action.${INCIDENT_ESCALATION_LINE}`,
  footer: 'Vision Platform',
  buttons: [
    { label: 'Review Event',    url: buttonUrl(`/app/events/${a.eventId}`) },
    { label: 'Report Incident', url: reportIncidentUrl(a) },
  ],
  variables: {},
  recipients: [],
})

const macOfflineTemplate = (a: Alert): TemplateMessage => ({
  name: 'vision_mac_offline',
  header: '🖥️ Mac Unit Offline',
  body: `Hi ${managerName},

Your processing unit has gone offline. AI analysis is interrupted.

🖥️ Unit: *${macName(a.macId)}*
🏪 Store: *${branchName(a.branchId)}*
📷 Cameras affected: ${useHierarchyStore.getState().macs.find(m => m.id === a.macId)?.cameraCount ?? 0}
🕐 Offline since: ${formatRelative(a.timestamp)}

All cameras on this unit are affected.`,
  footer: 'Vision Platform',
  buttons: [
    { label: 'View Mac Status', url: buttonUrl(`/app/macs/${a.macId}/connectivity`) },
    { label: 'View Store', url: buttonUrl(`/app/overview`) },
  ],
  variables: {},
  recipients: [],
})

const macHighCpuTemplate = (a: Alert): TemplateMessage => ({
  name: 'vision_mac_high_cpu',
  header: '⚠️ Processing Unit Overloaded',
  body: `Hi ${managerName},

🖥️ Unit: *${macName(a.macId)}*
🏪 Store: *${branchName(a.branchId)}*
📊 CPU Usage: *${useHierarchyStore.getState().macs.find(m => m.id === a.macId)?.cpuUsage ?? 88}%*
⏱️ Duration: 12 minutes

High CPU may cause delayed or missed detections.`,
  footer: 'Vision Platform',
  buttons: [{ label: 'View Mac Details', url: buttonUrl(`/app/macs/${a.macId}`) }],
  variables: {},
  recipients: [],
})

const dailySummaryTemplate = (): TemplateMessage => ({
  name: 'vision_daily_summary',
  header: '📊 Daily Safety Summary',
  body: `Good morning ${managerName},

Here's your safety snapshot for today:

✅ Compliance rate: *92%* (+3% vs yesterday)
⚠️ Events logged: *14* (2 critical)
🔔 Open alerts: *3 active*
📹 Cameras online: *18/20*

Review the full report in the Vision Platform app.`,
  footer: 'Vision Platform · Automated daily digest',
  buttons: [
    { label: 'Open Analytics', url: buttonUrl('/app/analytics') },
    { label: 'View Alerts', url: buttonUrl('/app/alerts') },
  ],
  variables: {},
  recipients: [],
})

const manualSOSTemplate = (a: Alert): TemplateMessage => ({
  name: 'vision_manual_sos',
  header: '🆘 SOS Alert Triggered',
  body: `URGENT — Manual SOS triggered at *${branchName(a.branchId)}*.

👤 Triggered by: Store Manager
📍 Branch: *${branchName(a.branchId)}*
🕐 Time: ${formatDateTime(a.timestamp)}

Please contact the store immediately and follow your emergency response protocol.`,
  footer: 'Vision Platform · Emergency Alert',
  buttons: [
    { label: 'View Incident', url: buttonUrl(`/app/incidents`) },
    { label: 'Open App', url: buttonUrl('/') },
  ],
  variables: {},
  recipients: [],
})

const storageLowTemplate = (_a: Alert): TemplateMessage => ({
  name: 'vision_storage_low',
  header: '💾 Storage Space Low',
  body: `Hi ${managerName},

Your Vision Platform storage is running low.

📊 Used: *87%* (870 GB of 1000 GB)
📹 Estimated recording time left: *6 days*

Older recordings will be automatically deleted per your
retention policy (30 days).

Tap below to adjust your storage settings.`,
  footer: 'Vision Platform',
  buttons: [{ label: 'Manage Storage', url: buttonUrl('/app/settings/retention') }],
  variables: {},
  recipients: [],
})

const genericTemplate = (a: Alert): TemplateMessage => ({
  name: 'vision_generic',
  header: `ℹ️ ${a.title}`,
  body: `Hi ${managerName},

${a.message}

🏪 Store: *${branchName(a.branchId)}*
📹 Camera: *${a.cameraName ?? '—'}*
🕐 Time: ${formatDateTime(a.timestamp)}${INCIDENT_ESCALATION_LINE}`,
  footer: 'Vision Platform',
  buttons: [
    { label: 'View Alert',      url: buttonUrl(`/app/alerts?alertId=${a.id}`) },
    { label: 'Report Incident', url: reportIncidentUrl(a) },
  ],
  variables: {},
  recipients: [],
})

export const buildTemplate = (a: Alert, missingPPE?: PPEType[]): TemplateMessage => {
  switch (a.type) {
    case 'camera_offline':
      return cameraOfflineTemplate(a)
    case 'ppe_violation':
      return ppeViolationTemplate(a, missingPPE)
    case 'zone_intrusion':
      return zoneIntrusionTemplate(a)
    case 'edge_device_offline':
      return macOfflineTemplate(a)
    case 'mac_high_cpu':
    case 'mac_high_memory':
      return macHighCpuTemplate(a)
    case 'storage_low':
      return storageLowTemplate(a)
    case 'manual_sos':
      return manualSOSTemplate(a)
    default:
      return genericTemplate(a)
  }
}

export { dailySummaryTemplate }

const delay = (ms: number) => new Promise(r => setTimeout(r, ms))

export const sendWhatsAppTemplate = async (
  alert: Alert,
  config: WhatsAppChannelConfig,
  opts?: { missingPPE?: PPEType[]; forceFail?: boolean },
): Promise<{ success: boolean; messageId?: string }> => {
  const template = buildTemplate(alert, opts?.missingPPE)
  template.recipients = [...config.phoneNumbers]
  console.log('[Vision Platform WA] Sending:', template)
  await delay(800)
  if (opts?.forceFail) return { success: false }
  return { success: true, messageId: `vp_${Date.now()}` }
}

// Sample data for the preview card
export interface SampleTemplateData {
  managerName: string
  cameraName: string
  zoneName: string
  branchName: string
  macName: string
  missingPPE: PPEType[]
  timestamp: Date
}

export const getSampleData = (): SampleTemplateData => ({
  managerName: 'Rajesh',
  cameraName: 'Main Entrance',
  zoneName: 'Entry Zone',
  branchName: 'Banjara Hills Store',
  macName: 'Floor A Processing Unit',
  missingPPE: ['hard_hat'],
  timestamp: new Date(),
})

export const buildSampleTemplate = (
  templateName: string,
  sample: SampleTemplateData,
): TemplateMessage => {
  const fakeBranch = sample.branchName
  const fakeMac = sample.macName

  switch (templateName) {
    case 'vision_camera_offline':
      return {
        name: 'vision_camera_offline',
        header: '🚨 Camera Offline Alert',
        body: `Hi ${sample.managerName},\n\nYour camera *${sample.cameraName}* has gone offline.\n\n📹 Channel: CH 01\n🏪 Store: *${fakeBranch}*\n🖥️ Mac Unit: ${fakeMac}\n🕐 Offline since: ${formatRelative(sample.timestamp)}\n\nPlease check the camera and Mac unit connection.`,
        footer: 'Vision Platform',
        buttons: [
          { label: 'View Camera', url: 'vision://devices/sample' },
          { label: 'View Mac', url: 'vision://macs/sample' },
        ],
        variables: {},
        recipients: [],
      }
    case 'vision_zone_intrusion':
      return {
        name: 'vision_zone_intrusion',
        header: '🚧 Restricted Zone Entry',
        body: `Hi ${sample.managerName},\n\nAn unauthorized entry has been detected in a restricted zone.\n\n📹 Camera: *${sample.cameraName}*\n🏪 Store: *${fakeBranch}*\n🚧 Zone: *${sample.zoneName}*\n🕐 Time: ${formatDateTime(sample.timestamp)}\n📊 Confidence: 92%\n\nPlease review the event and take appropriate action.\n📋 To escalate this as a formal incident, tap *Report Incident* below.`,
        footer: 'Vision Platform',
        buttons: [
          { label: 'Review Event',    url: 'vision://events/sample' },
          { label: 'Report Incident', url: 'vision://app/incidents?alertId=sample&type=zone_intrusion' },
        ],
        variables: {},
        recipients: [],
      }
    case 'vision_mac_offline':
      return {
        name: 'vision_mac_offline',
        header: '🖥️ Mac Unit Offline',
        body: `Hi ${sample.managerName},\n\nYour processing unit has gone offline. AI analysis is interrupted.\n\n🖥️ Unit: *${fakeMac}*\n🏪 Store: *${fakeBranch}*\n📷 Cameras affected: 6\n🕐 Offline since: ${formatRelative(sample.timestamp)}\n\nAll cameras on this unit are affected.`,
        footer: 'Vision Platform',
        buttons: [
          { label: 'View Mac Status', url: 'vision://macs/sample/connectivity' },
          { label: 'View Store', url: 'vision://overview' },
        ],
        variables: {},
        recipients: [],
      }
    case 'vision_mac_high_cpu':
      return {
        name: 'vision_mac_high_cpu',
        header: '⚠️ Processing Unit Overloaded',
        body: `Hi ${sample.managerName},\n\n🖥️ Unit: *${fakeMac}*\n🏪 Store: *${fakeBranch}*\n📊 CPU Usage: *88%*\n⏱️ Duration: 12 minutes\n\nHigh CPU may cause delayed or missed detections.`,
        footer: 'Vision Platform',
        buttons: [{ label: 'View Mac Details', url: 'vision://macs/sample' }],
        variables: {},
        recipients: [],
      }
    case 'vision_storage_low':
      return {
        name: 'vision_storage_low',
        header: '💾 Storage Space Low',
        body: `Hi ${sample.managerName},\n\nYour Vision Platform storage is running low.\n\n📊 Used: *87%* (870 GB of 1000 GB)\n📹 Estimated recording time left: *6 days*\n\nOlder recordings will be automatically deleted per your retention policy (30 days).`,
        footer: 'Vision Platform',
        buttons: [{ label: 'Manage Storage', url: 'vision://settings/retention' }],
        variables: {},
        recipients: [],
      }
    case 'vision_daily_summary':
      return {
        name: 'vision_daily_summary',
        header: '📊 Daily Safety Summary',
        body: `Good morning ${sample.managerName},\n\nHere's your safety snapshot for today:\n\n✅ Compliance rate: *92%* (+3% vs yesterday)\n⚠️ Events logged: *14* (2 critical)\n🔔 Open alerts: *3 active*\n📹 Cameras online: *18/20*\n\nReview the full report in the Vision Platform app.`,
        footer: 'Vision Platform · Automated daily digest',
        buttons: [
          { label: 'Open Analytics', url: 'vision://analytics' },
          { label: 'View Alerts', url: 'vision://alerts' },
        ],
        variables: {},
        recipients: [],
      }
    case 'vision_manual_sos':
      return {
        name: 'vision_manual_sos',
        header: '🆘 SOS Alert Triggered',
        body: `URGENT — Manual SOS triggered at *${fakeBranch}*.\n\n👤 Triggered by: Store Manager\n📍 Branch: *${fakeBranch}*\n🕐 Time: ${formatDateTime(sample.timestamp)}\n\nPlease contact the store immediately and follow your emergency response protocol.`,
        footer: 'Vision Platform · Emergency Alert',
        buttons: [
          { label: 'View Incident', url: 'vision://incidents' },
          { label: 'Open App', url: 'vision://' },
        ],
        variables: {},
        recipients: [],
      }
    default:
      return {
        name: 'vision_ppe_violation',
        header: '⚠️ PPE Violation Detected',
        body: `Hi ${sample.managerName},\n\n📹 Camera: *${sample.cameraName}*\n🏪 Store: *${fakeBranch}*\n📍 Zone: *${sample.zoneName}*\n🦺 Missing: *${formatPPEList(sample.missingPPE)}*\n🕐 ${formatDateTime(sample.timestamp)}\n📋 To escalate this as a formal incident, tap *Report Incident* below.`,
        footer: 'Vision Platform',
        buttons: [
          { label: 'View Event',        url: 'vision://events/sample' },
          { label: 'Report Incident',   url: 'vision://app/incidents?alertId=sample&type=ppe_violation' },
        ],
        variables: {},
        recipients: [],
      }
  }
}

export const formatSampleTime = (d: Date) => format(d, 'dd MMM yyyy, hh:mm a')
