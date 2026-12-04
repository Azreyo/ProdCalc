import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import { createVuetify, type ThemeDefinition } from 'vuetify'
import { aliases, mdi } from 'vuetify/iconsets/mdi'
import { createVueI18nAdapter } from 'vuetify/locale/adapters/vue-i18n'
import { useI18n } from 'vue-i18n'
import { i18n } from './i18n'

// Our i18n instance is typed with the exact message keys, while the adapter
// expects the general type, hence the cast below.
type AdapterOptions = Parameters<typeof createVueI18nAdapter>[0]

// Light theme: a drawing sheet. Neutral paper, dark ink and one blueprint-blue
// accent. Every text colour keeps at least a 4.5:1 contrast (WCAG AA).
const light: ThemeDefinition = {
  dark: false,
  colors: {
    background: '#EEF0F2',
    surface: '#FFFFFF',
    'surface-light': '#E4E7EA',
    'surface-variant': '#2B323A',
    'on-surface-variant': '#F3F5F6',
    primary: '#1D4F91',
    secondary: '#4A5560',
    error: '#A3261C',
    warning: '#8A4B00',
    success: '#1E6B3A',
    info: '#1D4F91',
    'on-background': '#1B2026',
    'on-surface': '#1B2026',
  },
  variables: {
    'border-color': '#1B2026',
    'border-opacity': 0.14,
    'medium-emphasis-opacity': 0.74,
  },
}

// Dark theme: the same sheet at night. Depth comes from surface steps,
// not from shadows.
const dark: ThemeDefinition = {
  dark: true,
  colors: {
    background: '#15181C',
    surface: '#1D2126',
    'surface-light': '#262B31',
    'surface-variant': '#E6E9EC',
    'on-surface-variant': '#1D2126',
    primary: '#8DB8F0',
    secondary: '#A9B3BD',
    error: '#F2A199',
    warning: '#E8B168',
    success: '#86CFA0',
    info: '#8DB8F0',
    'on-background': '#E6E9EC',
    'on-surface': '#E6E9EC',
  },
  variables: {
    'border-color': '#E6E9EC',
    'border-opacity': 0.14,
    'medium-emphasis-opacity': 0.74,
  },
}

export const vuetify = createVuetify({
  theme: {
    defaultTheme: 'light',
    themes: { light, dark },
  },
  icons: {
    defaultSet: 'mdi',
    aliases,
    sets: { mdi },
  },
  // Vuetify reads its own texts through vue-i18n, so there is one source of
  // truth for the current language.
  locale: {
    adapter: createVueI18nAdapter({ i18n: i18n as unknown as AdapterOptions['i18n'], useI18n }),
  },
  // Shared look for all components: flat surfaces with a hairline border.
  defaults: {
    global: { ripple: false },
    VCard: { flat: true, border: true, rounded: 'lg' },
    VBtn: { variant: 'flat', rounded: 'lg' },
    VTextField: { variant: 'outlined', density: 'comfortable', hideDetails: 'auto', color: 'primary' },
    VSelect: { variant: 'outlined', density: 'comfortable', hideDetails: 'auto', color: 'primary' },
    VAutocomplete: { variant: 'outlined', density: 'comfortable', hideDetails: 'auto', color: 'primary' },
    VDataTable: { density: 'comfortable', hover: true },
  },
})
