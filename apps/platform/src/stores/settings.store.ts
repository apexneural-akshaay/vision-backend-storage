import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  NotificationChannelSettings,
  RetentionConfig,
  ApiKey,
  TeamMember,
  UserRole,
} from '@/types'
import { MOCK_TEAM } from '@/data/mock/team.mock'

export interface WebhookConfig {
  id: string
  name: string
  url: string
  secret: string
  events: string[]
  active: boolean
  lastTriggered?: Date
  lastStatus?: number
}

export interface AlertRoutingRule {
  id: string
  name: string
  conditions: { alertType: string; severity: string; branchId: string }
  destinations: { teams?: string[]; whatsapp?: string[]; email?: string[] }
}

const SEED_WEBHOOKS: WebhookConfig[] = [
  {
    id: 'wh-001',
    name: 'Slack Safety Channel',
    url: 'https://hooks.slack.com/services/mock/safety',
    secret: 'sha256=mock_a1b2c3d4e5f6',
    events: ['alert.triggered', 'event.detected'],
    active: true,
    lastTriggered: new Date(Date.now() - 3600_000),
    lastStatus: 200,
  },
  {
    id: 'wh-002',
    name: 'Ops Dashboard Ingest',
    url: 'https://ops.acmeretail.com/api/webhooks/vision',
    secret: 'sha256=mock_f6e5d4c3b2a1',
    events: ['camera.status_changed', 'mac.status_changed', 'report.generated'],
    active: false,
    lastTriggered: new Date(Date.now() - 86400_000),
    lastStatus: 404,
  },
]

const SEED_ROUTING_RULES: AlertRoutingRule[] = [
  {
    id: 'rule-001',
    name: 'Critical alerts → all channels',
    conditions: { alertType: 'any', severity: 'critical', branchId: 'all' },
    destinations: {
      teams: ['#safety-alerts', '#management'],
      whatsapp: ['+91 98765 43210'],
      email: ['safety@acmeretail.com'],
    },
  },
  {
    id: 'rule-002',
    name: 'PPE violations → store managers',
    conditions: { alertType: 'ppe_violation', severity: 'any', branchId: 'all' },
    destinations: {
      whatsapp: ['+91 98765 43210', '+91 87654 32109'],
    },
  },
]

const DEFAULT_CHANNELS: NotificationChannelSettings = {
  whatsapp: {
    enabled: true,
    phoneNumbers: ['+91 98765 43210'],
    enabledSeverities: ['critical', 'warning'],
    dailySummaryEnabled: true,
    dailySummaryTime: '09:00',
  },
  email: {
    enabled: true,
    emailAddresses: ['safety@acmeretail.com'],
    enabledSeverities: ['critical'],
  },
  push: {
    enabled: false,
    permissionGranted: false,
    enabledSeverities: ['critical', 'warning'],
  },
}

const DEFAULT_RETENTION: RetentionConfig = {
  retentionDays: 30,
  storageUsedPercent: 47,
  storageUsedGb: 470,
  storageTotalGb: 1000,
}

interface InviteArgs {
  email: string
  role: UserRole
  regionId?: string
  branchId?: string
}

interface SettingsState {
  notificationChannels: NotificationChannelSettings
  retention: RetentionConfig
  team: TeamMember[]
  apiKeys: ApiKey[]
  webhooks: WebhookConfig[]
  teamsConnected: boolean
  teamsChannels: { id: string; name: string; webhookUrl: string; enabled: boolean }[]
  alertRoutingRules: AlertRoutingRule[]

  updateWhatsApp: (patch: Partial<NotificationChannelSettings['whatsapp']>) => void
  updateEmail: (patch: Partial<NotificationChannelSettings['email']>) => void
  updatePush: (patch: Partial<NotificationChannelSettings['push']>) => void
  setPushPermissionGranted: (granted: boolean) => void

  setRetentionDays: (days: RetentionConfig['retentionDays']) => void

  inviteMember: (args: InviteArgs) => void
  updateMember: (id: string, patch: Partial<TeamMember>) => void
  removeMember: (id: string) => void

  createApiKey: (name: string) => ApiKey
  revokeApiKey: (id: string) => void

  addWebhook: (wh: Omit<WebhookConfig, 'id'>) => void
  updateWebhook: (id: string, patch: Partial<WebhookConfig>) => void
  deleteWebhook: (id: string) => void

  setTeamsConnected: (connected: boolean) => void
  setTeamsChannels: (channels: { id: string; name: string; webhookUrl: string; enabled: boolean }[]) => void

  addAlertRoutingRule: (rule: Omit<AlertRoutingRule, 'id'>) => void
  updateAlertRoutingRule: (id: string, patch: Partial<AlertRoutingRule>) => void
  deleteAlertRoutingRule: (id: string) => void
}

const rand = (len: number) => {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  let s = ''
  for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * chars.length)]
  return s
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      notificationChannels: DEFAULT_CHANNELS,
      retention: DEFAULT_RETENTION,
      team: MOCK_TEAM,
      apiKeys: [],
      webhooks: SEED_WEBHOOKS,
      teamsConnected: false,
      teamsChannels: [],
      alertRoutingRules: SEED_ROUTING_RULES,

      updateWhatsApp: patch =>
        set(s => ({
          notificationChannels: {
            ...s.notificationChannels,
            whatsapp: { ...s.notificationChannels.whatsapp, ...patch },
          },
        })),

      updateEmail: patch =>
        set(s => ({
          notificationChannels: {
            ...s.notificationChannels,
            email: { ...s.notificationChannels.email, ...patch },
          },
        })),

      updatePush: patch =>
        set(s => ({
          notificationChannels: {
            ...s.notificationChannels,
            push: { ...s.notificationChannels.push, ...patch },
          },
        })),

      setPushPermissionGranted: granted =>
        set(s => ({
          notificationChannels: {
            ...s.notificationChannels,
            push: { ...s.notificationChannels.push, permissionGranted: granted, enabled: granted },
          },
        })),

      setRetentionDays: days => set(s => ({ retention: { ...s.retention, retentionDays: days } })),

      inviteMember: ({ email, role, regionId, branchId }) => {
        const member: TeamMember = {
          id: `user-${Date.now()}`,
          name: email.split('@')[0],
          email,
          role,
          regionId,
          branchId,
          joinedAt: new Date(),
          status: 'pending',
        }
        set(s => ({ team: [...s.team, member] }))
      },

      updateMember: (id, patch) =>
        set(s => ({ team: s.team.map(m => (m.id === id ? { ...m, ...patch } : m)) })),

      removeMember: id => set(s => ({ team: s.team.filter(m => m.id !== id) })),

      createApiKey: name => {
        const suffix = rand(16)
        const full = `vp_live_${suffix}`
        const key: ApiKey = {
          id: `ak-${Date.now()}`,
          name,
          prefix: `vp_live_${suffix.slice(0, 4)}••••••••${suffix.slice(-4)}`,
          key: full,
          createdAt: new Date(),
        }
        set(s => ({ apiKeys: [key, ...s.apiKeys] }))
        return key
      },

      revokeApiKey: id =>
        set(s => ({
          apiKeys: s.apiKeys.map(k => (k.id === id ? { ...k, revoked: true } : k)),
        })),

      addWebhook: wh =>
        set(s => ({
          webhooks: [...s.webhooks, { ...wh, id: `wh-${Date.now()}` }],
        })),

      updateWebhook: (id, patch) =>
        set(s => ({
          webhooks: s.webhooks.map(w => (w.id === id ? { ...w, ...patch } : w)),
        })),

      deleteWebhook: id =>
        set(s => ({ webhooks: s.webhooks.filter(w => w.id !== id) })),

      setTeamsConnected: connected => set({ teamsConnected: connected }),

      setTeamsChannels: channels => set({ teamsChannels: channels }),

      addAlertRoutingRule: rule =>
        set(s => ({
          alertRoutingRules: [...s.alertRoutingRules, { ...rule, id: `rule-${Date.now()}` }],
        })),

      updateAlertRoutingRule: (id, patch) =>
        set(s => ({
          alertRoutingRules: s.alertRoutingRules.map(r => (r.id === id ? { ...r, ...patch } : r)),
        })),

      deleteAlertRoutingRule: id =>
        set(s => ({ alertRoutingRules: s.alertRoutingRules.filter(r => r.id !== id) })),
    }),
    {
      name: 'vp_settings_v2',
      partialize: s => ({
        notificationChannels: s.notificationChannels,
        retention: s.retention,
        team: s.team,
        apiKeys: s.apiKeys.map(k => ({ ...k, key: undefined })),
        webhooks: s.webhooks,
        teamsConnected: s.teamsConnected,
        teamsChannels: s.teamsChannels,
        alertRoutingRules: s.alertRoutingRules,
      }),
    },
  ),
)
