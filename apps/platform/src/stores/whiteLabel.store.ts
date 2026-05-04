import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface WhiteLabelSettings {
  platformName: string
  tagline: string
  logoUrl: string
  faviconUrl: string
  primaryHex: string
  supportEmail: string
  websiteUrl: string
}

const DEFAULTS: WhiteLabelSettings = {
  platformName: 'Vision Platform',
  tagline: 'Intelligent Security Management',
  logoUrl: '',
  faviconUrl: '',
  primaryHex: '#6366f1',
  supportEmail: '',
  websiteUrl: '',
}

interface WhiteLabelState {
  settings: WhiteLabelSettings
  update: (patch: Partial<WhiteLabelSettings>) => void
  reset: () => void
}

export const useWhiteLabelStore = create<WhiteLabelState>()(
  persist(
    (set) => ({
      settings: DEFAULTS,
      update: (patch) => set(s => ({ settings: { ...s.settings, ...patch } })),
      reset: () => set({ settings: DEFAULTS }),
    }),
    { name: 'vp_whitelabel_v1' },
  ),
)
