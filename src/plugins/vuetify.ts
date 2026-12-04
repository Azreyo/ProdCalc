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

// Light theme: an alternative for bright rooms. Neutral paper, dark ink and one
// blue accent. Every text colour keeps at least a 4.5:1 contrast (WCAG AA).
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

// Dark theme: the look of the game's own interface. Dark grey panels, white
// text, cream headings and an orange accent.
const dark: ThemeDefinition = {
  dark: true,
  colors: {
    background: '#1E1D1E',
    surface: '#313031',
    'surface-light': '#404040',
    'surface-variant': '#E6E6E6',
    'on-surface-variant': '#242324',
    primary: '#F9A94B',
    secondary: '#B8B8B8',
    error: '#FF8A7A',
    warning: '#FFD479',
    success: '#7BD880',
    info: '#F9A94B',
    'on-background': '#F2F2F2',
    'on-surface': '#F2F2F2',
  },
  variables: {
    'border-color': '#F2F2F2',
    'border-opacity': 0.14,
    'medium-emphasis-opacity': 0.74,
  },
}

export const vuetify = createVuetify({
  theme: {
    defaultTheme: 'dark',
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
  // Shared behaviour for all components; the look itself comes from main.css.
  defaults: {
    global: { ripple: false },
    VCard: { flat: true },
    VBtn: { variant: 'flat' },
    VTextField: { variant: 'outlined', density: 'comfortable', hideDetails: 'auto', color: 'primary' },
    VSelect: { variant: 'outlined', density: 'comfortable', hideDetails: 'auto', color: 'primary' },
    VAutocomplete: { variant: 'outlined', density: 'comfortable', hideDetails: 'auto', color: 'primary' },
    VDataTable: { density: 'comfortable', hover: true },
  },
})
