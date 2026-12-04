import { createI18n } from 'vue-i18n'
import { en as vuetifyEn, sk as vuetifySk } from 'vuetify/locale'
import en from '@/locales/en.json'
import sk from '@/locales/sk.json'
import type { LocaleCode } from '@/types'

export const SUPPORTED_LOCALES: LocaleCode[] = ['sk', 'en']
export const DEFAULT_LOCALE: LocaleCode = 'sk'

// `legacy: false` turns on the Composition API mode (useI18n), which Vuetify's
// adapter requires. The `$vuetify` branch holds Vuetify's own texts (table
// pagination, "no data" and so on), so one locale switch translates everything.
export const i18n = createI18n({
  legacy: false,
  locale: DEFAULT_LOCALE,
  fallbackLocale: 'en',
  messages: {
    sk: { ...sk, $vuetify: vuetifySk },
    en: { ...en, $vuetify: vuetifyEn },
  },
})
