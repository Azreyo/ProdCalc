<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'
import PlanCard from '@/components/PlanCard.vue'
import PlanComparison from '@/components/PlanComparison.vue'
import PlanNameDialog from '@/components/PlanNameDialog.vue'
import SearchBar from '@/components/SearchBar.vue'
import { usePlanStore } from '@/stores/plan'
import type { SavedPlan } from '@/types'

// Saved plans: search, rename, delete and compare two of them. The page owns
// the dialogs; the cards only tell it which plan the user clicked.
const { t } = useI18n()
const router = useRouter()
const planStore = usePlanStore()

const query = ref('')
const selectedIds = ref<string[]>([])
const planToRename = ref<SavedPlan | null>(null)
const planToDelete = ref<SavedPlan | null>(null)
const message = ref('')

const filteredPlans = computed(() => {
  const needle = query.value.trim().toLocaleLowerCase()
  return planStore.savedPlans.filter((plan) => plan.name.toLocaleLowerCase().includes(needle))
})

// Ids of deleted plans simply stop resolving, so the selection cleans itself.
const selectedPlans = computed(() =>
  selectedIds.value.flatMap((id) => {
    const plan = planStore.planById(id)
    return plan ? [plan] : []
  }),
)

// The dialogs use v-model, so "open" is derived from "which plan is chosen".
const renameOpen = computed({
  get: () => planToRename.value !== null,
  set: (open) => {
    if (!open) {
      planToRename.value = null
    }
  },
})

const deleteOpen = computed({
  get: () => planToDelete.value !== null,
  set: (open) => {
    if (!open) {
      planToDelete.value = null
    }
  },
})

/** At most two plans can be compared; a third one replaces the oldest pick. */
function setSelected(id: string, selected: boolean): void {
  const others = selectedIds.value.filter((selectedId) => selectedId !== id)
  selectedIds.value = selected ? [...others, id].slice(-2) : others
}

function openPlan(id: string): void {
  if (planStore.loadPlan(id)) {
    void router.push({ name: 'calculator' })
  }
}

function onRename(name: string): void {
  if (planToRename.value) {
    planStore.renamePlan(planToRename.value.id, name)
    message.value = t('pages.plans.renamed')
  }
}

function onDelete(): void {
  if (planToDelete.value) {
    planStore.deletePlan(planToDelete.value.id)
    message.value = t('pages.plans.deleted')
  }
}
</script>

<template>
  <div class="plans">
    <PageHeader :title="t('pages.plans.title')" :subtitle="t('pages.plans.subtitle')" />

    <EmptyState
      v-if="planStore.savedPlans.length === 0"
      :title="t('pages.plans.emptyTitle')"
      :text="t('pages.plans.emptyText')"
      icon="mdi-clipboard-text-outline"
    >
      <v-btn color="primary" :to="{ name: 'calculator' }">{{ t('pages.plans.toCalculator') }}</v-btn>
    </EmptyState>

    <template v-else>
      <div class="plans__toolbar">
        <SearchBar v-model="query" :label="t('pages.plans.search')" class="plans__search" />
        <p class="plans__selection text-muted" role="status">
          <span>{{ t('pages.plans.compareSelected', { count: selectedPlans.length }) }}</span>
          <span v-if="selectedPlans.length === 1">{{ t('pages.plans.compareHint') }}</span>
        </p>
        <v-btn v-if="selectedPlans.length > 0" variant="text" color="primary" @click="selectedIds = []">
          {{ t('pages.plans.clearSelection') }}
        </v-btn>
      </div>

      <h2 class="sr-only">{{ t('pages.plans.listTitle') }}</h2>
      <div v-if="filteredPlans.length > 0" class="card-grid">
        <PlanCard
          v-for="plan in filteredPlans"
          :key="plan.id"
          :plan="plan"
          :selected="selectedIds.includes(plan.id)"
          manageable
          @update:selected="setSelected(plan.id, $event)"
          @open="openPlan"
          @rename="planToRename = plan"
          @delete="planToDelete = plan"
        />
      </div>
      <EmptyState v-else :title="t('pages.plans.noMatchTitle')" icon="mdi-magnify">
        <v-btn variant="tonal" color="primary" @click="query = ''">{{ t('pages.catalog.clear') }}</v-btn>
      </EmptyState>

      <PlanComparison
        v-if="selectedPlans[0] && selectedPlans[1]"
        :plan-a="selectedPlans[0]"
        :plan-b="selectedPlans[1]"
      />
    </template>

    <PlanNameDialog
      v-model="renameOpen"
      :title="t('pages.plans.renameTitle')"
      :initial-name="planToRename?.name ?? ''"
      @submit="onRename"
    />
    <ConfirmDialog
      v-model="deleteOpen"
      :title="t('pages.plans.deleteTitle')"
      :text="t('pages.plans.deleteText', { name: planToDelete?.name ?? '' })"
      :confirm-label="t('common.delete')"
      destructive
      @confirm="onDelete"
    />
    <v-snackbar :model-value="message !== ''" timeout="3000" @update:model-value="message = ''">
      {{ message }}
    </v-snackbar>
  </div>
</template>

<style scoped>
.plans {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.plans :deep(.page-header) {
  margin-bottom: 0;
}

.plans__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 24px;
}

.plans__search {
  flex: 1 1 280px;
  max-width: 420px;
}

.plans__selection {
  display: flex;
  flex-direction: column;
  margin: 0;
  font-size: 0.875rem;
}
</style>
