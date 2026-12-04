import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { useCalculator } from '@/composables/useCalculator'
import { useRecipesStore } from '@/stores/recipes'
import { useSettingsStore } from '@/stores/settings'
import { beltTiersFor } from '@/data/machines'
import { buildPlanTree, calculatePlan } from '@/utils/calculator'
import type { PlanResult, PlanSettings, SavedPlan } from '@/types'

// The plan being edited plus the list of saved plans. Only inputs are stored;
// results are always recalculated, so they can never get out of date.
export const usePlanStore = defineStore(
  'plan',
  () => {
    const recipesStore = useRecipesStore()
    const settingsStore = useSettingsStore()

    const targetItemId = ref<string | null>(null)
    const ratePerMinute = ref<number | null>(60)
    // A copy of the defaults: changing it affects this plan only.
    const settings = ref<PlanSettings>({ ...settingsStore.planDefaults })
    const savedPlans = ref<SavedPlan[]>([])

    const { result, error } = useCalculator(targetItemId, ratePerMinute, settings)

    // The two games have different items. After a switch, anything the new
    // game does not know is dropped, so the editor never shows a broken plan.
    watch(
      () => settingsStore.gameMode,
      (gameMode) => {
        if (targetItemId.value && !recipesStore.itemById(targetItemId.value)) {
          targetItemId.value = null
        }
        const known = settings.value.importedItems.filter((id) => recipesStore.itemById(id))
        const beltTier = beltTiersFor(gameMode).includes(settings.value.beltTier) ? settings.value.beltTier : 'blue'
        settings.value = { ...settings.value, importedItems: known, beltTier }
        if (!beltTiersFor(gameMode).includes(settingsStore.beltTier)) {
          settingsStore.beltTier = 'blue'
        }
      },
    )

    /** The same plan as a recipe tree, for the optional tree view. */
    const tree = computed(() => {
      if (error.value !== null || !targetItemId.value || ratePerMinute.value === null) {
        return null
      }
      return buildPlanTree(targetItemId.value, ratePerMinute.value, settings.value, recipesStore.data)
    })

    /** Newest first, for the home page. */
    const recentPlans = computed(() =>
      [...savedPlans.value].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3),
    )

    function setTarget(itemId: string, rate?: number): void {
      // Imports belong to one production line, so a new target starts clean.
      if (itemId !== targetItemId.value) {
        settings.value = { ...settings.value, importedItems: [] }
      }
      targetItemId.value = itemId
      if (rate !== undefined) {
        ratePerMinute.value = rate
      }
    }

    /** Back to the default machines; the list of imported items is kept. */
    function resetSettings(): void {
      settings.value = { ...settingsStore.planDefaults, importedItems: settings.value.importedItems }
    }

    /** Switches an item between "craft it here" and "bring it in ready-made". */
    function toggleImport(itemId: string): void {
      const imported = settings.value.importedItems
      settings.value = {
        ...settings.value,
        importedItems: imported.includes(itemId) ? imported.filter((id) => id !== itemId) : [...imported, itemId],
      }
    }

    /** Saves the current plan and returns it, or null when it is not valid. */
    function savePlan(name: string): SavedPlan | null {
      if (error.value !== null || !targetItemId.value || ratePerMinute.value === null) {
        return null
      }
      const plan: SavedPlan = {
        id: crypto.randomUUID(),
        name: name.trim(),
        targetItemId: targetItemId.value,
        ratePerMinute: ratePerMinute.value,
        settings: { ...settings.value, importedItems: [...settings.value.importedItems] },
        gameMode: settingsStore.gameMode,
        createdAt: new Date().toISOString(),
      }
      savedPlans.value.push(plan)
      return plan
    }

    function renamePlan(id: string, name: string): void {
      const plan = savedPlans.value.find((p) => p.id === id)
      if (plan && name.trim() !== '') {
        plan.name = name.trim()
      }
    }

    function deletePlan(id: string): void {
      savedPlans.value = savedPlans.value.filter((p) => p.id !== id)
    }

    /** Copies a saved plan into the editor and switches to the plan's game. */
    function loadPlan(id: string): boolean {
      const plan = savedPlans.value.find((p) => p.id === id)
      if (!plan) {
        return false
      }
      settingsStore.gameMode = plan.gameMode
      targetItemId.value = plan.targetItemId
      ratePerMinute.value = plan.ratePerMinute
      settings.value = { ...plan.settings, importedItems: [...plan.settings.importedItems] }
      return true
    }

    function planById(id: string): SavedPlan | undefined {
      return savedPlans.value.find((p) => p.id === id)
    }

    /** Result of a saved plan, calculated with the settings and the game it was saved with. */
    function resultFor(plan: SavedPlan): PlanResult {
      return calculatePlan(plan.targetItemId, plan.ratePerMinute, plan.settings, recipesStore.dataFor(plan.gameMode))
    }

    return {
      targetItemId,
      ratePerMinute,
      settings,
      savedPlans,
      result,
      tree,
      error,
      recentPlans,
      setTarget,
      resetSettings,
      toggleImport,
      savePlan,
      renamePlan,
      deletePlan,
      loadPlan,
      planById,
      resultFor,
    }
  },
  // Computed values are never persisted; `pick` lists the state worth keeping.
  {
    persist: {
      pick: ['targetItemId', 'ratePerMinute', 'settings', 'savedPlans'],
      // Plans saved by an older version lack the newer settings; fill them in.
      afterHydrate: ({ store }) => {
        const defaults = useSettingsStore().planDefaults
        store.settings = { ...defaults, ...store.settings }
        store.savedPlans = (store.savedPlans as SavedPlan[]).map((plan) => ({
          ...plan,
          gameMode: plan.gameMode ?? 'base',
          settings: { ...defaults, ...plan.settings },
        }))
      },
    },
  },
)
