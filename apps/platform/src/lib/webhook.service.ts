// Mock webhook delivery

export interface WebhookPayload {
  event: string
  timestamp: string
  signature: string
  data: Record<string, unknown>
}

const delay = (ms: number) => new Promise(r => setTimeout(r, ms))

export const triggerWebhook = async (
  url: string,
  payload: WebhookPayload,
): Promise<{ ok: boolean; status: number }> => {
  console.log('[Vision Platform Webhook] POST', url, payload)
  await delay(600)
  return { ok: true, status: 200 }
}

// Base URL for deep-links embedded in webhook payloads.
// In production, replace with the actual hosted app URL.
const APP_BASE = 'https://vision.platform.app'

export const buildAlertPayload = (alert: {
  id: string
  type: string
  severity: string
  cameraId?: string
  cameraName?: string
  branchId?: string
  branchName?: string
  regionId?: string
}): WebhookPayload => ({
  event: 'alert.triggered',
  timestamp: new Date().toISOString(),
  signature: `sha256=mock_${Math.random().toString(36).slice(2, 10)}`,
  data: {
    alertId:   alert.id,
    type:      alert.type,
    severity:  alert.severity,
    camera:    alert.cameraId ? { id: alert.cameraId, name: alert.cameraName } : undefined,
    branch:    alert.branchId ? { id: alert.branchId, name: alert.branchName } : undefined,
    region:    alert.regionId ? { id: alert.regionId } : undefined,
    // Deep-link URLs — consuming systems (Slack bots, custom dashboards, etc.)
    // can surface these as buttons so responders can act without opening the app manually.
    actions: {
      viewAlert:       `${APP_BASE}/app/alerts?alertId=${alert.id}`,
      reportIncident:  `${APP_BASE}/app/incidents?alertId=${alert.id}&type=${alert.type}&cameraId=${alert.cameraId ?? ''}&branchId=${alert.branchId ?? ''}`,
      ...(alert.cameraId ? { viewCamera: `${APP_BASE}/app/devices/${alert.cameraId}` } : {}),
    },
  },
})
