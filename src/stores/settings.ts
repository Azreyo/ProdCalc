import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { DEFAULT_LOCALE } from '@/plugins/i18n'
import type {
  AssemblerTier,
  BeltTier,
  FurnaceTier,
  GameMode,
  LocaleCode,
  ModuleType,
  PlanSettings,
  StepsView,
  TableColumn,
  ThemeName,
} from '@/types'

export const ALL_TABLE_COLUMNS: TableColumn[] = ['power', 'belts', 'pollution']

// User preferences. `persist: true` keeps them in localStorage, so they
// survive a page reload.
export const useSettingsStore = defineStore(
  'settings',
  () => {
    /** Which game's recipes the whole app works with. */
    const gameMode = ref<GameMode>('base')
    const assemblerTier = ref<AssemblerTier>(2)
    const furnaceTier = ref<FurnaceTier>('electric')
    const beltTier = ref<BeltTier>('yellow')
    const moduleType = ref<ModuleType>('none')
    const theme = ref<ThemeName>('dark')
    const locale = ref<LocaleCode>(DEFAULT_LOCALE)
    /** Optional columns shown in the production table. */
    const visibleColumns = ref<TableColumn[]>([...ALL_TABLE_COLUMNS])
    /** Whether the calculator lists the steps in a table or as a recipe tree. */
    const stepsView = ref<StepsView>('table')

    /** Defaults for a new plan, as one object. Writable so forms can v-model it. */
    const planDefaults = computed<PlanSettings>({
      get: () => ({
        assemblerTier: assemblerTier.value,
        furnaceTier: furnaceTier.value,
        beltTier: beltTier.value,
        moduleType: moduleType.value,
        // A new plan crafts everything; imports are chosen per plan.
        importedItems: [],
      }),
      set: (value) => {
        assemblerTier.value = value.assemblerTier
        furnaceTier.value = value.furnaceTier
        beltTier.value = value.beltTier
        moduleType.value = value.moduleType
      },
    })

    function reset(): void {
      gameMode.value = 'base'
      assemblerTier.value = 2
      furnaceTier.value = 'electric'
      beltTier.value = 'yellow'
      moduleType.value = 'none'
      theme.value = 'dark'
      locale.value = DEFAULT_LOCALE
      visibleColumns.value = [...ALL_TABLE_COLUMNS]
      stepsView.value = 'table'
    }

    return { gameMode, assemblerTier, furnaceTier, beltTier, moduleType, theme, locale, visibleColumns, stepsView, planDefaults, reset }
  },
  { persist: true },
)
