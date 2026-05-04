import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type SLASeverity = 'critical' | 'warning' | 'info'

export interface SLARule {
  severity: SLASeverity
  ackWithin: number          // minutes
  resolveWithin: number      // minutes
  escalateTo: string         // userId or 'none'
  escalateAfter: number      // minutes after ack deadline
  enabled: boolean
}

export interface EscalationTier {
  id: string
  order: number
  label: string
  assigneeIds: string[]
  assigneeNames: string[]
  notifyChannels: ('email' | 'whatsapp' | 'sms')[]
}

interface SLAState {
  enabled: boolean
  rules: Record<SLASeverity, SLARule>
  escalationTiers: EscalationTier[]

  setEnabled: (v: boolean) => void
  updateRule: (severity: SLASeverity, patch: Partial<SLARule>) => void
  updateTier: (id: string, patch: Partial<Omit<EscalationTier, 'id'>>) => void
}

const DEFAULT_RULES: Record<SLASeverity, SLARule> = {
  critical: { severity: 'critical', ackWithin: 5,   resolveWithin: 30,  escalateTo: 'tier-2', escalateAfter: 5,   enabled: true  },
  warning:  { severity: 'warning',  ackWithin: 30,  resolveWithin: 120, escalateTo: 'tier-2', escalateAfter: 15,  enabled: true  },
  info:     { severity: 'info',     ackWithin: 120, resolveWithin: 480, escalateTo: 'none',   escalateAfter: 60,  enabled: false },
}

const DEFAULT_TIERS: EscalationTier[] = [
  { id: 'tier-1', order: 1, label: 'Tier 1 — Operators',    assigneeIds: ['u3', 'u5'], assigneeNames: ['Rohan Desai', 'Sameer Khan'],  notifyChannels: ['whatsapp'] },
  { id: 'tier-2', order: 2, label: 'Tier 2 — Supervisors',  assigneeIds: ['u1', 'u2'], assigneeNames: ['Arjun Mehta', 'Priya Singh'],  notifyChannels: ['whatsapp', 'email'] },
  { id: 'tier-3', order: 3, label: 'Tier 3 — Management',   assigneeIds: ['u4'],       assigneeNames: ['Kavita Rao'],                  notifyChannels: ['email', 'sms'] },
]

export const useSLAStore = create<SLAState>()(
  persist(
    (set) => ({
      enabled: true,
      rules: DEFAULT_RULES,
      escalationTiers: DEFAULT_TIERS,

      setEnabled: (v) => set({ enabled: v }),

      updateRule: (severity, patch) =>
        set(s => ({ rules: { ...s.rules, [severity]: { ...s.rules[severity], ...patch } } })),

      updateTier: (id, patch) =>
        set(s => ({
          escalationTiers: s.escalationTiers.map(t => t.id === id ? { ...t, ...patch } : t),
        })),
    }),
    { name: 'vp_sla_v1' },
  ),
)
