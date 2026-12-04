import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useCalculator } from '@/composables/useCalculator'
import { useRecipesStore } from '@/stores/recipes'
import { useSettingsStore } from '@/stores/settings'
import { calculatePlan } from '@/utils/calculator'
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

    /** Newest first, for the home page. */
    const recentPlans = computed(() =>
      [...savedPlans.value].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3),
    )

    function setTarget(itemId: string, rate?: number): void {
      targetItemId.value = itemId
      if (rate !== undefined) {
        ratePerMinute.value = rate
      }
    }

    function resetSettings(): void {
      settings.value = { ...settingsStore.planDefaults }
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
        settings: { ...settings.value },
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

    /** Copies a saved plan into the editor. */
    function loadPlan(id: string): boolean {
      const plan = savedPlans.value.find((p) => p.id === id)
      if (!plan) {
        return false
      }
      targetItemId.value = plan.targetItemId
      ratePerMinute.value = plan.ratePerMinute
      settings.value = { ...plan.settings }
      return true
    }

    function planById(id: string): SavedPlan | undefined {
      return savedPlans.value.find((p) => p.id === id)
    }

    /** Result of a saved plan, calculated with the settings it was saved with. */
    function resultFor(plan: SavedPlan): PlanResult {
      return calculatePlan(plan.targetItemId, plan.ratePerMinute, plan.settings, recipesStore.data)
    }

    return {
      targetItemId,
      ratePerMinute,
      settings,
      savedPlans,
      result,
      error,
      recentPlans,
      setTarget,
      resetSettings,
      savePlan,
      renamePlan,
      deletePlan,
      loadPlan,
      planById,
      resultFor,
    }
  },
  // Computed values are never persisted; `pick` lists the state worth keeping.
  { persist: { pick: ['targetItemId', 'ratePerMinute', 'settings', 'savedPlans'] } },
)
