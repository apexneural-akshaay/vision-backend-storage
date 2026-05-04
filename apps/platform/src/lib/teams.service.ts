// Mock Teams integration service

export interface TeamsAlertPayload {
  title: string
  severity: 'critical' | 'warning' | 'info'
  cameraName?: string
  branchName?: string
  zoneName?: string
  timestamp: Date
  alertId: string
  cta: { label: string; url: string }[]
}

const delay = (ms: number) => new Promise(r => setTimeout(r, ms))

export const sendTeamsAlert = async (
  payload: TeamsAlertPayload,
  channelWebhookUrl: string,
): Promise<{ ok: boolean; status?: number }> => {
  console.log('[Vision Platform Teams] Sending card to', channelWebhookUrl, payload)
  await delay(500)
  return { ok: true, status: 200 }
}
