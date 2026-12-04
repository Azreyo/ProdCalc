<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import GameIcon from '@/components/GameIcon.vue'
import ItemIcon from '@/components/ItemIcon.vue'
import { useFormat } from '@/composables/useFormat'
import { BELTS, BELT_TILES_PER_LANE } from '@/data/machines'
import { useRecipesStore } from '@/stores/recipes'
import type { BeltTier, PlanResult } from '@/types'

// Totals of a plan: machines, electricity, belts, raw resources and the
// estimated build cost. Purely presentational: it reads everything from props.
interface Props {
  result: PlanResult
  beltTier: BeltTier
  /** Imported items get a button that switches them back to "craft here". */
  importedItems?: string[]
}

const props = withDefaults(defineProps<Props>(), {
  importedItems: () => [],
})

const emit = defineEmits<{
  produce: [itemId: string]
}>()

const { t } = useI18n()
const { num, power } = useFormat()
const recipesStore = useRecipesStore()

const rawRows = computed(() =>
  props.result.rawInputs.map((input) => {
    const isFluid = recipesStore.itemById(input.itemId)?.isFluid ?? false
    return {
      ...input,
      isFluid,
      isImported: props.importedItems.includes(input.itemId),
      belts: isFluid ? 0 : input.ratePerMinute / BELTS[props.beltTier].itemsPerMinute,
    }
  }),
)
</script>

<template>
  <section class="summary" :aria-label="t('summary.title')">
    <v-alert
      v-for="warning in result.warnings"
      :key="`${warning.code}-${warning.itemId}`"
      type="warning"
      variant="tonal"
      density="compact"
      class="summary__warning"
    >
      {{ t(`summary.warnings.${warning.code}`, { item: recipesStore.itemName(warning.itemId) }) }}
    </v-alert>

    <dl class="summary__figures">
      <div class="summary__figure">
        <dt class="text-muted">{{ t('summary.machines') }}</dt>
        <dd class="numeric">{{ num(result.totalMachines, 0) }}</dd>
      </div>
      <div class="summary__figure">
        <dt class="text-muted">{{ t('summary.power') }}</dt>
        <dd class="numeric">{{ power(result.totalPowerKw) }}</dd>
      </div>
      <div class="summary__figure">
        <dt class="text-muted">{{ t('summary.pollution') }}</dt>
        <dd class="numeric">
          {{ num(result.totalPollution) }}
          <span class="summary__unit">{{ t('summary.perMinute') }}</span>
        </dd>
      </div>
      <div class="summary__figure">
        <dt class="text-muted">{{ t('summary.belts') }}</dt>
        <dd class="numeric">
          {{ num(result.totalBelts, 2) }}
          <span class="summary__unit">
            <GameIcon :item-id="BELTS[beltTier].itemId" :size="20" class="summary__belt" />{{ t(`belt.${beltTier}`) }}
          </span>
        </dd>
      </div>
    </dl>

    <div class="summary__columns">
      <div>
        <h3 class="summary__heading">{{ t('summary.rawInputs') }}</h3>
        <ul class="summary__list">
          <li v-for="row in rawRows" :key="row.itemId">
            <span class="summary__item">
              <ItemIcon :item-id="row.itemId" link />
              <v-btn v-if="row.isImported" size="small" variant="tonal" @click="emit('produce', row.itemId)">
                {{ t('summary.produce') }}
              </v-btn>
            </span>
            <span class="summary__value">
              <span class="numeric">{{ num(row.ratePerMinute) }}</span>
              <span class="text-muted summary__note">
                {{ row.isFluid ? t('table.pipe') : `${num(row.belts, 2)} × ${t(`belt.${beltTier}`)}` }}
              </span>
            </span>
          </li>
        </ul>
        <p v-if="result.fuelCoalPerMinute > 0" class="summary__note text-muted">
          {{ t('summary.fuelNote', { value: num(result.fuelCoalPerMinute) }) }}
        </p>
      </div>

      <div>
        <h3 class="summary__heading">{{ t('summary.buildCost') }}</h3>
        <h4 class="summary__subheading text-muted">{{ t('summary.buildItems') }}</h4>
        <ul class="summary__list">
          <li v-for="item in result.buildItems" :key="item.id">
            <ItemIcon :item-id="item.id" link />
            <span class="numeric">{{ num(item.amount, 0) }}</span>
          </li>
        </ul>
        <h4 class="summary__subheading text-muted">{{ t('summary.buildRaw') }}</h4>
        <ul class="summary__list">
          <li v-for="item in result.buildCost" :key="item.id">
            <ItemIcon :item-id="item.id" link />
            <span class="numeric">{{ num(item.amount, 0) }}</span>
          </li>
        </ul>
        <p class="summary__note text-muted">{{ t('summary.buildNote', { tiles: BELT_TILES_PER_LANE }) }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.summary {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.summary__warning {
  margin-bottom: -8px;
}

.summary__figures {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0;
  margin: 0;
  border: var(--frame-border);
  border-radius: var(--radius-card);
  box-shadow: var(--inset-shadow);
  background: var(--inset-bg);
}

.summary__figure {
  padding: 16px 20px;
}

.summary__figure + .summary__figure {
  border-left: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.summary__figure dt {
  font-size: 0.875rem;
}

.summary__figure dd {
  margin: 4px 0 0;
  font-size: 2rem;
  line-height: 1.1;
}

.summary__unit {
  display: block;
  margin-top: 4px;
  font-family: var(--font-text);
  font-size: 0.875rem;
  font-weight: 400;
}

.summary__belt {
  margin-right: 6px;
}

.summary__columns {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}

.summary__heading {
  margin-bottom: 12px;
}

.summary__subheading {
  margin: 16px 0 8px;
  font-size: 0.875rem;
  font-weight: 500;
}

.summary__heading + .summary__subheading {
  margin-top: 0;
}

.summary__list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.summary__list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.summary__item {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.summary__value {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  line-height: 1.25;
}

.summary__note {
  font-size: 0.875rem;
}

p.summary__note {
  margin: 12px 0 0;
}

@media (max-width: 1100px) {
  .summary__figures {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .summary__figure:nth-child(3) {
    border-left: 0;
  }

  .summary__figure:nth-child(n + 3) {
    border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  }
}

@media (max-width: 720px) {
  .summary__figures,
  .summary__columns {
    grid-template-columns: 1fr;
  }

  .summary__figure + .summary__figure {
    border-left: 0;
    border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  }
}
</style>
