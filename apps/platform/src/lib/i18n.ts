import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import en from '@/locales/en.json'
import hi from '@/locales/hi.json'
import ar from '@/locales/ar.json'
import fr from '@/locales/fr.json'
import es from '@/locales/es.json'
import de from '@/locales/de.json'
import pt from '@/locales/pt.json'
import ja from '@/locales/ja.json'
import zh from '@/locales/zh.json'
import te from '@/locales/te.json'
import ta from '@/locales/ta.json'
import mr from '@/locales/mr.json'
import kn from '@/locales/kn.json'
import bn from '@/locales/bn.json'

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    hi: { translation: hi },
    ar: { translation: ar },
    fr: { translation: fr },
    es: { translation: es },
    de: { translation: de },
    pt: { translation: pt },
    ja: { translation: ja },
    zh: { translation: zh },
    te: { translation: te },
    ta: { translation: ta },
    mr: { translation: mr },
    kn: { translation: kn },
    bn: { translation: bn },
  },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

export { i18n }
