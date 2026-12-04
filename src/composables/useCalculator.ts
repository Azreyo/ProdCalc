import { computed, toValue, type ComputedRef, type MaybeRefOrGetter } from 'vue'
import { useRecipesStore } from '@/stores/recipes'
import { calculatePlan } from '@/utils/calculator'
import type { PlanResult, PlanSettings } from '@/types'

export type PlanInputError = 'no-item' | 'invalid-rate' | null

export interface UseCalculator {
  result: ComputedRef<PlanResult | null>
  error: ComputedRef<PlanInputError>
}

export const MAX_RATE = 1_000_000

/**
 * Connects the pure calculator to Vue's reactivity. The result is a `computed`,
 * so it recalculates by itself whenever the item, the rate or a setting changes.
 */
export function useCalculator(
  targetItemId: MaybeRefOrGetter<string | null>,
  ratePerMinute: MaybeRefOrGetter<number | null>,
  settings: MaybeRefOrGetter<PlanSettings>,
): UseCalculator {
  const recipesStore = useRecipesStore()

  const error = computed<PlanInputError>(() => {
    const rate = toValue(ratePerMinute)
    if (!toValue(targetItemId)) {
      return 'no-item'
    }
    if (rate === null || !Number.isFinite(rate) || rate <= 0 || rate > MAX_RATE) {
      return 'invalid-rate'
    }
    return null
  })

  const result = computed<PlanResult | null>(() => {
    const itemId = toValue(targetItemId)
    const rate = toValue(ratePerMinute)
    if (error.value !== null || !itemId || rate === null) {
      return null
    }
    return calculatePlan(itemId, rate, toValue(settings), recipesStore.data)
  })

  return { result, error }
}
