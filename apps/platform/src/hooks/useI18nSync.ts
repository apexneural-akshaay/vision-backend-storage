import { useEffect } from 'react'
import { i18n } from '@/lib/i18n'
import { useAuthStore } from '@/stores/user-auth.store'
import { usePreferencesStore, type SupportedLocale } from '@/stores/preferences.store'

const LOCALE_MAP: Record<SupportedLocale, string> = {
  'en-GB': 'en',
  'en-US': 'en',
  'hi':    'hi',
  'te':    'te',
  'ta':    'ta',
  'mr':    'mr',
  'kn':    'kn',
  'bn':    'bn',
  'ar':    'ar',
  'de':    'de',
  'fr':    'fr',
  'es':    'es',
  'pt':    'pt',
  'ja':    'ja',
  'zh-CN': 'zh',
}

export const useI18nSync = () => {
  const userId = useAuthStore(s => s.user?.id ?? '')
  const lang = usePreferencesStore(
    s => (s.prefsMap[userId]?.interfaceLanguage ?? 'en-GB') as SupportedLocale,
  )

  useEffect(() => {
    const lng = LOCALE_MAP[lang] ?? 'en'
    if (i18n.language !== lng) {
      i18n.changeLanguage(lng)
    }
    // Set RTL direction for Arabic
    document.documentElement.dir = lng === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.lang = lng
  }, [lang])
}
