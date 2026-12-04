<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import EmptyState from '@/components/EmptyState.vue'
import ItemIcon from '@/components/ItemIcon.vue'
import ItemSelector from '@/components/ItemSelector.vue'
import PageHeader from '@/components/PageHeader.vue'
import PlanCard from '@/components/PlanCard.vue'
import { useFormat } from '@/composables/useFormat'
import { usePlanStore } from '@/stores/plan'

// Landing page: a working quick start instead of a banner, then recent plans.
const { t } = useI18n()
const { num } = useFormat()
const router = useRouter()
const planStore = usePlanStore()

// Local state: nothing is written to the store until the user asks to calculate.
const itemId = ref<string | null>(null)
const rate = ref('60')
const submitted = ref(false)

const PRESETS = [
  { itemId: 'automation-science-pack', rate: 60 },
  { itemId: 'electronic-circuit', rate: 120 },
  { itemId: 'chemical-science-pack', rate: 45 },
  { itemId: 'processing-unit', rate: 20 },
]

function calculate(target: string, ratePerMinute: number): void {
  planStore.setTarget(target, ratePerMinute)
  planStore.resetSettings()
  void router.push({ name: 'calculator' })
}

function onSubmit(): void {
  submitted.value = true
  if (!itemId.value) {
    return
  }
  const parsed = Number(rate.value)
  calculate(itemId.value, Number.isFinite(parsed) && parsed > 0 ? parsed : 60)
}

function openPlan(id: string): void {
  if (planStore.loadPlan(id)) {
    void router.push({ name: 'calculator' })
  }
}
</script>

<template>
  <div class="home">
    <PageHeader :title="t('pages.home.title')" :subtitle="t('pages.home.intro')" />

    <section class="home__start" aria-labelledby="quick-start-title">
      <v-card class="home__form-card">
        <h2 id="quick-start-title">{{ t('pages.home.quickStart') }}</h2>
        <form class="home__form" novalidate @submit.prevent="onSubmit">
          <ItemSelector
            v-model="itemId"
            :error-messages="submitted && !itemId ? [t('pages.home.itemRequired')] : []"
          />
          <v-text-field v-model="rate" :label="t('pages.home.rate')" type="number" min="1" inputmode="decimal" />
          <v-btn type="submit" color="primary" size="large" prepend-icon="mdi-calculator-variant-outline">
            {{ t('pages.home.calculate') }}
          </v-btn>
        </form>
      </v-card>

      <div>
        <h2>{{ t('pages.home.presets') }}</h2>
        <ul class="home__presets">
          <li v-for="preset in PRESETS" :key="preset.itemId">
            <button type="button" class="home__preset" @click="calculate(preset.itemId, preset.rate)">
              <ItemIcon :item-id="preset.itemId" />
              <span class="numeric text-muted home__preset-rate">{{ t('common.perMinute', { value: num(preset.rate) }) }}</span>
            </button>
          </li>
        </ul>
      </div>
    </section>

    <section class="home__recent" aria-labelledby="recent-title">
      <div class="home__recent-head">
        <h2 id="recent-title">{{ t('pages.home.recent') }}</h2>
        <v-btn v-if="planStore.savedPlans.length > 0" variant="text" color="primary" :to="{ name: 'plans' }">
          {{ t('pages.home.allPlans') }}
        </v-btn>
      </div>

      <div v-if="planStore.recentPlans.length > 0" class="card-grid">
        <PlanCard v-for="plan in planStore.recentPlans" :key="plan.id" :plan="plan" @open="openPlan" />
      </div>
      <EmptyState
        v-else
        :title="t('pages.home.noPlansTitle')"
        :text="t('pages.home.noPlansText')"
        icon="mdi-clipboard-text-outline"
      >
        <v-btn color="primary" variant="tonal" :to="{ name: 'calculator' }">{{ t('pages.plans.toCalculator') }}</v-btn>
      </EmptyState>
    </section>
  </div>
</template>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.home :deep(.page-header) {
  margin-bottom: 0;
}

.home__start {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 4fr);
  gap: 32px;
  align-items: start;
}

.home__form-card {
  padding: 24px;
}

.home__form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 16px;
}

.home__presets {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 16px 0 0;
  padding: 0;
  list-style: none;
}

.home__preset {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
  min-height: 48px;
  padding: 8px 12px;
  border: var(--frame-border);
  border-radius: var(--radius-control);
  background: rgb(var(--v-theme-surface));
  box-shadow: var(--panel-shadow);
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    border-color 120ms var(--ease),
    background-color 120ms var(--ease);
}

.home__preset-rate {
  flex: none;
  white-space: nowrap;
}

.home__preset:hover {
  border-color: rgb(var(--v-theme-primary));
  background: var(--hover-bg);
}

.home__recent-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

@media (max-width: 900px) {
  .home__start {
    grid-template-columns: 1fr;
  }
}
</style>
