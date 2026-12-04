<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import ItemIcon from '@/components/ItemIcon.vue'
import MachineBadge from '@/components/MachineBadge.vue'
import { useFormat } from '@/composables/useFormat'
import { useRecipesStore } from '@/stores/recipes'
import { wholeMachines } from '@/utils/calculator'
import type { PlanStep, TableColumn } from '@/types'

// Sortable table of production steps. It only displays what it gets in props,
// so the calculator page and the plan comparison can both use it.
interface Props {
  steps: PlanStep[]
  /** Accessible name of the table. */
  label?: string
  /** Optional columns to show; all of them by default. */
  visibleColumns?: TableColumn[]
  /** Adds a button to each row that marks the item as imported. */
  importable?: boolean
  /** Item that can never be imported (the target of the plan). */
  lockedItemId?: string | null
}

const props = withDefaults(defineProps<Props>(), {
  label: undefined,
  visibleColumns: () => ['power', 'belts', 'pollution'],
  importable: false,
  lockedItemId: null,
})

const emit = defineEmits<{
  import: [itemId: string]
}>()

const { t } = useI18n()
const { num, power } = useFormat()
const recipesStore = useRecipesStore()

// Optional columns are filtered by the `visibleColumns` prop; the first three
// always stay, because the table makes no sense without them.
const headers = computed(() => {
  const optional = [
    { column: 'power', title: t('table.power'), key: 'powerKw', align: 'end' as const, sortable: true },
    { column: 'pollution', title: t('table.pollution'), key: 'pollutionPerMinute', align: 'end' as const, sortable: true },
    { column: 'belts', title: t('table.belts'), key: 'beltCount', align: 'end' as const, sortable: true },
  ]
  const actions = props.importable ? [{ title: t('table.actions'), key: 'actions', align: 'end' as const, sortable: false }] : []
  return [
    { title: t('table.item'), key: 'name', sortable: true },
    { title: t('table.rate'), key: 'ratePerMinute', align: 'end' as const, sortable: true },
    { title: t('table.machines'), key: 'machineCount', sortable: true },
    ...optional.filter((header) => props.visibleColumns.some((column) => column === header.column)),
    ...actions,
  ]
})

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
      <span v-if="item.fuelKw > 0" class="text-muted">{{ t('table.fuel') }}</span>
      <span v-else class="numeric">{{ power(item.powerKw) }}</span>
    </template>

    <template #[`item.pollutionPerMinute`]="{ item }">
      <span class="numeric">{{ num(item.pollutionPerMinute) }}</span>
    </template>

    <template #[`item.actions`]="{ item }">
      <v-btn
        v-if="item.itemId !== lockedItemId"
        icon="mdi-tray-arrow-down"
        variant="text"
        size="small"
        :aria-label="t('table.import', { item: item.name })"
        :title="t('table.import', { item: item.name })"
        @click="emit('import', item.itemId)"
      />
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
