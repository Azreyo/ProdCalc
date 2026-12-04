<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import ItemIcon from '@/components/ItemIcon.vue'
import ProductionTable from '@/components/ProductionTable.vue'
import { useFormat } from '@/composables/useFormat'
import { usePlanStore } from '@/stores/plan'
import { comparePlans } from '@/utils/comparePlans'
import type { PlanDiffRow, SavedPlan } from '@/types'

// Two saved plans side by side. Each row has the value of plan A, the value of
// plan B, two mirrored bars and the difference written out, so the comparison
// never depends on colour alone.
interface Props {
  planA: SavedPlan
  planB: SavedPlan
}

const props = defineProps<Props>()

const { t } = useI18n()
const { num, power, signed } = useFormat()
const planStore = usePlanStore()

const resultA = computed(() => planStore.resultFor(props.planA))
const resultB = computed(() => planStore.resultFor(props.planB))
const rows = computed(() => comparePlans(resultA.value, resultB.value))

function label(row: PlanDiffRow): string {
  return row.key === 'rawTotal' ? '' : t(`comparison.${row.key}`)
}

function value(row: PlanDiffRow, amount: number): string {
  if (row.key === 'power') {
    return power(amount)
  }
  return num(amount, row.key === 'belts' ? 2 : 0)
}

function bar(row: PlanDiffRow, amount: number): string {
  const max = Math.max(row.a, row.b)
  return max === 0 ? '0%' : `${(amount / max) * 100}%`
}

function trend(row: PlanDiffRow): 'less' | 'more' | 'same' {
  if (Math.abs(row.delta) < 1e-9) {
    return 'same'
  }
  return row.delta < 0 ? 'less' : 'more'
}

function difference(row: PlanDiffRow): string {
  if (trend(row) === 'same') {
    return t('comparison.same')
  }
  const amount = row.key === 'power' ? `${signed(row.delta, 0)} kW` : signed(row.delta, row.key === 'belts' ? 2 : 0)
  return `${amount} (${t(`comparison.${trend(row)}`)})`
}

const TREND_ICONS = { less: 'mdi-arrow-down', more: 'mdi-arrow-up', same: 'mdi-equal' } as const
</script>

<template>
  <section class="comparison" aria-labelledby="comparison-title">
    <h2 id="comparison-title">{{ t('comparison.title') }}</h2>

    <div class="comparison__scroll">
      <table class="comparison__table">
        <thead>
          <tr>
            <th scope="col">{{ t('comparison.metric') }}</th>
            <th scope="col" class="comparison__num">
              <span class="comparison__tag">A</span>
              <span class="sr-only">{{ t('comparison.planA') }}: </span>{{ planA.name }}
            </th>
            <th scope="col" class="comparison__bars" aria-hidden="true" />
            <th scope="col">
              <span class="comparison__tag comparison__tag--b">B</span>
              <span class="sr-only">{{ t('comparison.planB') }}: </span>{{ planB.name }}
            </th>
            <th scope="col">{{ t('comparison.difference') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="`${row.key}-${row.itemId ?? ''}`">
            <th scope="row">
              <ItemIcon v-if="row.itemId" :item-id="row.itemId" />
              <template v-else>{{ label(row) }}</template>
            </th>
            <td class="comparison__num numeric">{{ value(row, row.a) }}</td>
            <td class="comparison__bars" aria-hidden="true">
              <div class="comparison__pair">
                <span class="comparison__bar comparison__bar--a"><span :style="{ width: bar(row, row.a) }" /></span>
                <span class="comparison__bar comparison__bar--b"><span :style="{ width: bar(row, row.b) }" /></span>
              </div>
            </td>
            <td class="numeric">{{ value(row, row.b) }}</td>
            <td :class="`comparison__delta comparison__delta--${trend(row)}`">
              <v-icon :icon="TREND_ICONS[trend(row)]" size="16" aria-hidden="true" />
              <span class="numeric">{{ difference(row) }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="comparison__tables">
      <div>
        <h3><span class="comparison__tag">A</span>{{ planA.name }}</h3>
        <ProductionTable :steps="resultA.steps" :label="t('comparison.steps', { name: planA.name })" />
      </div>
      <div>
        <h3><span class="comparison__tag comparison__tag--b">B</span>{{ planB.name }}</h3>
        <ProductionTable :steps="resultB.steps" :label="t('comparison.steps', { name: planB.name })" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.comparison {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.comparison__scroll {
  overflow-x: auto;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: var(--radius-card);
  background: rgb(var(--v-theme-surface));
}

.comparison__table {
  width: 100%;
  min-width: 640px;
  border-collapse: collapse;
}

.comparison__table th,
.comparison__table td {
  padding: 12px 16px;
  text-align: left;
  vertical-align: middle;
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.comparison__table tbody tr:last-child th,
.comparison__table tbody tr:last-child td {
  border-bottom: 0;
}

.comparison__table thead th {
  font-size: 0.875rem;
  font-weight: 500;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}

.comparison__table tbody th {
  font-weight: 400;
}

.comparison__table .comparison__num {
  text-align: right;
}

.comparison__table .comparison__bars {
  width: 32%;
  min-width: 160px;
  padding-left: 0;
  padding-right: 0;
}

/* Mirrored bars: A grows to the left of the centre line, B to the right. */
.comparison__pair {
  display: flex;
  align-items: center;
  gap: 2px;
}

.comparison__bar {
  display: flex;
  flex: 1;
  height: 8px;
}

.comparison__bar--a {
  justify-content: flex-end;
}

.comparison__bar span {
  display: block;
  height: 100%;
  border-radius: 2px;
}

.comparison__bar--a span {
  background: rgba(var(--v-theme-on-surface), 0.45);
}

.comparison__bar--b span {
  background: rgb(var(--v-theme-primary));
}

.comparison__tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  margin-right: 8px;
  border-radius: 4px;
  background: rgba(var(--v-theme-on-surface), 0.72);
  color: rgb(var(--v-theme-surface));
  font-family: var(--font-display);
  font-size: 0.8125rem;
  font-weight: 600;
  vertical-align: text-bottom;
}

.comparison__tag--b {
  background: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
}

.comparison__delta {
  white-space: nowrap;
}

.comparison__delta--less {
  color: rgb(var(--v-theme-success));
}

.comparison__delta--more {
  color: rgb(var(--v-theme-error));
}

.comparison__delta .v-icon {
  margin-right: 4px;
}

.comparison__tables {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  margin-top: 8px;
}

.comparison__tables h3 {
  margin-bottom: 12px;
}

@media (max-width: 1500px) {
  .comparison__tables {
    grid-template-columns: 1fr;
  }
}
</style>
