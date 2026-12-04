<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import GameIcon from '@/components/GameIcon.vue'
import ItemIcon from '@/components/ItemIcon.vue'
import MachineBadge from '@/components/MachineBadge.vue'
import { useFormat } from '@/composables/useFormat'
import { ASSEMBLERS, BELTS, FURNACES, MODULE_ICON_IDS } from '@/data/machines'
import { usePlanStore } from '@/stores/plan'
import { useRecipesStore } from '@/stores/recipes'
import type { SavedPlan } from '@/types'

// A saved plan as a card. It never changes the plan itself: opening, renaming
// and deleting are events for the page, which owns the dialogs and the store.
interface Props {
  plan: SavedPlan
  /** Show the rename/delete buttons and the "compare" checkbox. */
  manageable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  manageable: false,
})

const emit = defineEmits<{
  open: [id: string]
  rename: [id: string]
  delete: [id: string]
}>()

/** Whether the plan is picked for comparison (v-model:selected). */
const selected = defineModel<boolean>('selected', { default: false })

const { t, locale } = useI18n()
const { num, power } = useFormat()
const planStore = usePlanStore()
const recipesStore = useRecipesStore()

const result = computed(() => planStore.resultFor(props.plan))
const assemblerId = computed(() => ASSEMBLERS[props.plan.settings.assemblerTier].id)
const assemblerName = computed(() => recipesStore.itemName(assemblerId.value))
const furnaceId = computed(() => FURNACES[props.plan.settings.furnaceTier].id)
const moduleIconId = computed(() => MODULE_ICON_IDS[props.plan.settings.moduleType])
const createdAt = computed(() =>
  new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium' }).format(new Date(props.plan.createdAt)),
)
</script>

<template>
  <v-card class="plan-card" :class="{ 'plan-card--selected': selected }">
    <div class="plan-card__head">
      <h3 class="plan-card__title">{{ plan.name }}</h3>
      <div v-if="manageable" class="plan-card__manage">
        <v-btn
          icon="mdi-pencil-outline"
          variant="text"
          size="small"
          :aria-label="t('planCard.renameLabel', { name: plan.name })"
          @click="emit('rename', plan.id)"
        />
        <v-btn
          icon="mdi-trash-can-outline"
          variant="text"
          size="small"
          :aria-label="t('planCard.deleteLabel', { name: plan.name })"
          @click="emit('delete', plan.id)"
        />
      </div>
    </div>

    <div class="plan-card__target">
      <ItemIcon :item-id="plan.targetItemId" />
      <span class="numeric">{{ t('planCard.rate', { rate: num(plan.ratePerMinute) }) }}</span>
    </div>

    <ul class="plan-card__settings">
      <li>{{ t(`gameMode.${plan.gameMode}`) }}</li>
      <li><MachineBadge :name="assemblerName" :item-id="assemblerId" /></li>
      <li><MachineBadge :name="recipesStore.itemName(furnaceId)" :item-id="furnaceId" /></li>
      <li>
        <GameIcon :item-id="BELTS[plan.settings.beltTier].itemId" :size="20" />
        {{ t(`belt.${plan.settings.beltTier}`) }}
      </li>
      <li>
        <GameIcon v-if="moduleIconId" :item-id="moduleIconId" :size="20" />
        {{ t(`module.${plan.settings.moduleType}`) }}
      </li>
    </ul>

    <p class="plan-card__totals text-muted">
      <span class="numeric">{{ t('planCard.machines', { count: num(result.totalMachines, 0) }) }}</span>
      <span class="numeric">{{ power(result.totalPowerKw) }}</span>
      <span>{{ t('planCard.created', { date: createdAt }) }}</span>
    </p>

    <div class="plan-card__actions">
      <v-btn variant="tonal" color="primary" @click="emit('open', plan.id)">
        {{ t('planCard.open') }}
      </v-btn>
      <v-checkbox
        v-if="manageable"
        v-model="selected"
        :label="t('planCard.compare')"
        density="compact"
        color="primary"
        hide-details
      />
    </div>
  </v-card>
</template>

<style scoped>
.plan-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  padding: 20px;
}

.plan-card--selected {
  border-color: rgb(var(--v-theme-primary));
  box-shadow: inset 0 0 0 1px rgb(var(--v-theme-primary));
}

.plan-card__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.plan-card__title {
  overflow-wrap: anywhere;
}

.plan-card__manage {
  display: flex;
  flex: none;
  margin: -6px -8px 0 0;
}

.plan-card__target {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.plan-card__settings {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.875rem;
}

.plan-card__settings li {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.plan-card__totals {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  margin: 0;
  font-size: 0.875rem;
}

.plan-card__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: auto;
  padding-top: 4px;
}
</style>
