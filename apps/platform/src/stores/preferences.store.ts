import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type SupportedLocale =
  | 'en-GB'
  | 'en-US'
  | 'hi'
  | 'te'
  | 'ta'
  | 'mr'
  | 'kn'
  | 'bn'
  | 'ar'
  | 'de'
  | 'fr'
  | 'es'
  | 'pt'
  | 'ja'
  | 'zh-CN'

export interface UserPreferences {
  interfaceLanguage: SupportedLocale
  timezone: string
  autoDetectTimezone: boolean
  dateFormat: 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD' | 'DD MMM YYYY' | 'MMM DD, YYYY'
  timeFormat: '12h' | '24h'
  showSeconds: boolean
  relativeTime: 'always' | 'after_1h' | 'after_24h' | 'never'
  theme: 'light' | 'dark' | 'system'
  accentColor: 'indigo' | 'blue' | 'teal' | 'green' | 'rose' | 'amber'
  density: 'comfortable' | 'cozy' | 'compact'
  soundAlerts: boolean
  reduceMotion: boolean
  textSize: 'small' | 'medium' | 'large' | 'xl'
  highContrast: boolean
  defaultExportFormat: 'csv' | 'pdf' | 'xlsx'
  quietHoursEnabled: boolean
  quietHoursStart: string
  quietHoursEnd: string
  quietHoursBehavior: 'suppress_all' | 'critical_only' | 'inapp_only'
}

const DEFAULT_PREFS: UserPreferences = {
  interfaceLanguage: 'en-GB',
  timezone: 'Asia/Kolkata',
  autoDetectTimezone: true,
  dateFormat: 'DD MMM YYYY',
  timeFormat: '12h',
  showSeconds: false,
  relativeTime: 'after_1h',
  theme: 'system',
  accentColor: 'indigo',
  density: 'comfortable',
  soundAlerts: false,
  reduceMotion: false,
  textSize: 'medium',
  highContrast: false,
  defaultExportFormat: 'csv',
  quietHoursEnabled: false,
  quietHoursStart: '22:00',
  quietHoursEnd: '07:00',
  quietHoursBehavior: 'critical_only',
}

interface PreferencesState {
  prefsMap: Record<string, UserPreferences> // keyed by userId
  getPrefs: (userId: string) => UserPreferences
  updatePrefs: (userId: string, updates: Partial<UserPreferences>) => void
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set, get) => ({
      prefsMap: {},
      getPrefs: (userId) => get().prefsMap[userId] ?? DEFAULT_PREFS,
      updatePrefs: (userId, updates) =>
        set(s => ({
          prefsMap: {
            ...s.prefsMap,
            [userId]: { ...(s.prefsMap[userId] ?? DEFAULT_PREFS), ...updates },
          },
        })),
    }),
    { name: 'vp_prefs_v1' },
  ),
)
