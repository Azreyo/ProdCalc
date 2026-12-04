<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import EmptyState from '@/components/EmptyState.vue'
import ItemSelector from '@/components/ItemSelector.vue'
import PageHeader from '@/components/PageHeader.vue'
import PlanNameDialog from '@/components/PlanNameDialog.vue'
import PlanSettingsForm from '@/components/PlanSettingsForm.vue'
import ProductionTable from '@/components/ProductionTable.vue'
import SummaryPanel from '@/components/SummaryPanel.vue'
import { MAX_RATE } from '@/composables/useCalculator'
import { useFormat } from '@/composables/useFormat'
import { usePlanStore } from '@/stores/plan'
import { useRecipesStore } from '@/stores/recipes'

// Main page. It holds no calculation logic: inputs are bound to the plan
// store and the result is the store's computed value.
const { t } = useI18n()
const { num } = useFormat()
const planStore = usePlanStore()
const recipesStore = useRecipesStore()

const saveDialog = ref(false)
const savedMessage = ref(false)

// The text field works with strings; the store keeps a number or null.
const rateText = computed({
  get: () => (planStore.ratePerMinute === null ? '' : String(planStore.ratePerMinute)),
  set: (value: string) => {
    const parsed = Number(value)
    planStore.ratePerMinute = value.trim() === '' || !Number.isFinite(parsed) ? null : parsed
  },
})

const rateErrors = computed(() =>
  planStore.error === 'invalid-rate' ? [t('pages.calculator.rateError', { max: num(MAX_RATE, 0) })] : [],
)

const suggestedName = computed(() => {
  if (!planStore.targetItemId || planStore.ratePerMinute === null) {
    return ''
  }
  return t('pages.calculator.defaultName', {
    item: recipesStore.itemName(planStore.targetItemId),
    rate: num(planStore.ratePerMinute),
  })
})

function onSave(name: string): void {
  if (planStore.savePlan(name)) {
    savedMessage.value = true
  }
}
</script>

<template>
  <div>
    <PageHeader :title="t('pages.calculator.title')" :subtitle="t('pages.calculator.subtitle')" />

    <div class="calculator">
      <aside class="calculator__inputs" :aria-label="t('pages.calculator.target')">
        <v-card class="calculator__card">
          <h2>{{ t('pages.calculator.target') }}</h2>
          <ItemSelector v-model="planStore.targetItemId" />
          <v-text-field
            v-model="rateText"
            :label="t('pages.calculator.rate')"
            :error-messages="rateErrors"
            type="number"
            min="1"
            inputmode="decimal"
          />
        </v-card>

        <v-card class="calculator__card">
          <h2>{{ t('pages.calculator.settings') }}</h2>
          <PlanSettingsForm v-model="planStore.settings" />
          <v-btn variant="text" color="primary" class="align-self-start" @click="planStore.resetSettings()">
            {{ t('pages.calculator.useDefaults') }}
          </v-btn>
        </v-card>

        <v-btn
          color="primary"
          size="large"
          prepend-icon="mdi-content-save-outline"
          :disabled="planStore.result === null"
          @click="saveDialog = true"
        >
          {{ t('pages.calculator.savePlan') }}
        </v-btn>
      </aside>

      <div class="calculator__results" aria-live="polite">
        <template v-if="planStore.result">
          <SummaryPanel :result="planStore.result" :belt-tier="planStore.settings.beltTier" />
          <div>
            <h2 class="calculator__table-title">{{ t('table.title') }}</h2>
            <ProductionTable :steps="planStore.result.steps" />
          </div>
        </template>
        <EmptyState
          v-else-if="planStore.error === 'invalid-rate'"
          :title="t('pages.calculator.invalidTitle')"
          :text="t('pages.calculator.rateError', { max: num(MAX_RATE, 0) })"
          icon="mdi-alert-circle-outline"
        />
        <EmptyState
          v-else
          :title="t('pages.calculator.emptyTitle')"
          :text="t('pages.calculator.emptyText')"
          icon="mdi-calculator-variant-outline"
        />
      </div>
    </div>

    <PlanNameDialog
      v-model="saveDialog"
      :title="t('pages.calculator.savePlan')"
      :initial-name="suggestedName"
      @submit="onSave"
    />
    <v-snackbar v-model="savedMessage" timeout="3000">{{ t('pages.calculator.saved') }}</v-snackbar>
  </div>
</template>

<style scoped>
.calculator {
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr);
  gap: 32px;
  align-items: start;
}

.calculator__inputs {
  position: sticky;
  top: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.calculator__card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
}

.calculator__results {
  display: flex;
  flex-direction: column;
  gap: 32px;
  min-width: 0;
}

.calculator__table-title {
  margin-bottom: 12px;
}

@media (max-width: 960px) {
  .calculator {
    grid-template-columns: 1fr;
  }

  .calculator__inputs {
    position: static;
  }
}
</style>
