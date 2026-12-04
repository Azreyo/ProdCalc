import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { DEFAULT_LOCALE } from '@/plugins/i18n'
import type { AssemblerTier, BeltTier, LocaleCode, ModuleType, PlanSettings, ThemeName } from '@/types'

// User preferences. `persist: true` keeps them in localStorage, so they
// survive a page reload.
export const useSettingsStore = defineStore(
  'settings',
  () => {
    const assemblerTier = ref<AssemblerTier>(2)
    const beltTier = ref<BeltTier>('yellow')
    const moduleType = ref<ModuleType>('none')
    const theme = ref<ThemeName>('light')
    const locale = ref<LocaleCode>(DEFAULT_LOCALE)

    /** Defaults for a new plan, as one object. Writable so forms can v-model it. */
    const planDefaults = computed<PlanSettings>({
      get: () => ({
        assemblerTier: assemblerTier.value,
        beltTier: beltTier.value,
        moduleType: moduleType.value,
      }),
      set: (value) => {
        assemblerTier.value = value.assemblerTier
        beltTier.value = value.beltTier
        moduleType.value = value.moduleType
      },
    })

    function reset(): void {
      assemblerTier.value = 2
      beltTier.value = 'yellow'
      moduleType.value = 'none'
      theme.value = 'light'
      locale.value = DEFAULT_LOCALE
    }

    return { assemblerTier, beltTier, moduleType, theme, locale, planDefaults, reset }
  },
  { persist: true },
)
