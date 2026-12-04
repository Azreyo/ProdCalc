<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import ItemIcon from '@/components/ItemIcon.vue'
import MachineBadge from '@/components/MachineBadge.vue'
import { useFormat } from '@/composables/useFormat'
import { useRecipesStore } from '@/stores/recipes'
import { wholeMachines } from '@/utils/calculator'
import type { PlanStep } from '@/types'

// Sortable table of production steps. It only displays what it gets in props,
// so the calculator page and the plan comparison can both use it.
interface Props {
  steps: PlanStep[]
  /** Accessible name of the table. */
  label?: string
}

const props = withDefaults(defineProps<Props>(), {
  label: undefined,
})

const { t } = useI18n()
const { num, power } = useFormat()
const recipesStore = useRecipesStore()

const headers = computed(() => [
  { title: t('table.item'), key: 'name', sortable: true },
  { title: t('table.rate'), key: 'ratePerMinute', align: 'end' as const, sortable: true },
  { title: t('table.machines'), key: 'machineCount', sortable: true },
  { title: t('table.power'), key: 'powerKw', align: 'end' as const, sortable: true },
  { title: t('table.belts'), key: 'beltCount', align: 'end' as const, sortable: true },
])

// Rows add the translated names, so sorting by name follows the language.
const rows = computed(() =>
  props.steps.map((step) => ({
    ...step,
    name: recipesStore.itemName(step.itemId),
    machineName: recipesStore.itemName(step.machineId),
    machines: wholeMachines(step.machineCount),
    isFluid: recipesStore.itemById(step.itemId)?.isFluid ?? false,
  })),
)

const maxMachines = computed(() => Math.max(1, ...rows.value.map((row) => row.machines)))

/** Width of the bar that shows the step's share of machines. */
function share(machines: number): string {
  return `${(machines / maxMachines.value) * 100}%`
}
</script>

<template>
  <v-data-table
    :headers="headers"
    :items="rows"
    item-value="itemId"
    :items-per-page="-1"
    :aria-label="label ?? t('table.title')"
    mobile-breakpoint="sm"
    hide-default-footer
    class="production-table"
  >
    <template #[`item.name`]="{ item }">
      <ItemIcon :item-id="item.itemId" link />
    </template>

    <template #[`item.ratePerMinute`]="{ item }">
      <span class="numeric">{{ num(item.ratePerMinute) }}</span>
    </template>

    <template #[`item.machineCount`]="{ item }">
      <div class="production-table__machines">
        <MachineBadge :name="item.machineName" :count="item.machines" :item-id="item.machineId" />
        <span class="text-muted numeric production-table__exact">{{ num(item.machineCount, 2) }}</span>
        <span class="production-table__bar" aria-hidden="true">
          <span :style="{ width: share(item.machines) }" />
        </span>
      </div>
    </template>

    <template #[`item.powerKw`]="{ item }">
      <span class="numeric">{{ power(item.powerKw) }}</span>
    </template>

    <template #[`item.beltCount`]="{ item }">
      <span v-if="item.isFluid" class="text-muted">{{ t('table.pipe') }}</span>
      <span v-else class="numeric">{{ num(item.beltCount, 2) }}</span>
    </template>
  </v-data-table>
</template>

<style scoped>
.production-table {
  border: var(--frame-border);
  border-radius: var(--radius-card);
  box-shadow: var(--inset-shadow);
  background: var(--inset-bg);
  overflow: hidden;
}

.production-table__machines {
  display: grid;
  grid-template-columns: auto auto 1fr;
  align-items: center;
  column-gap: 8px;
  row-gap: 4px;
  padding: 8px 0;
  min-width: 220px;
}

.production-table__exact {
  font-size: 0.875rem;
}

/* The one rich detail of the table: where the machines of the plan are. */
.production-table__bar {
  grid-column: 1 / -1;
  height: 4px;
  border-radius: 2px;
  background: rgb(var(--v-theme-surface-light));
}

.production-table__bar span {
  display: block;
  height: 100%;
  min-width: 4px;
  border-radius: 2px;
  background: rgb(var(--v-theme-primary));
}
</style>
