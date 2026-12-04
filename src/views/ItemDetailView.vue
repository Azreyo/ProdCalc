<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import EmptyState from '@/components/EmptyState.vue'
import ItemIcon from '@/components/ItemIcon.vue'
import PageHeader from '@/components/PageHeader.vue'
import RecipeCard from '@/components/RecipeCard.vue'
import { useCalculator } from '@/composables/useCalculator'
import { useFormat } from '@/composables/useFormat'
import { usePlanStore } from '@/stores/plan'
import { useRecipesStore } from '@/stores/recipes'
import { useSettingsStore } from '@/stores/settings'

// Detail of one item. The id comes from the URL as a prop (`props: true` in
// the router), so the page works the same after a reload or from a shared link.
interface Props {
  id: string
}

const props = defineProps<Props>()

const REFERENCE_RATE = 60

const { t } = useI18n()
const { num } = useFormat()
const router = useRouter()
const planStore = usePlanStore()
const recipesStore = useRecipesStore()
const settingsStore = useSettingsStore()

const item = computed(() => recipesStore.itemById(props.id))
const recipe = computed(() => recipesStore.recipeFor(props.id))
const usedIn = computed(() => recipesStore.usedIn(props.id))
const alternatives = computed(() => recipesStore.alternativesFor(props.id))

// The same calculator as on the main page, here for a fixed reference rate.
const { result } = useCalculator(
  () => (item.value && !item.value.isRaw ? props.id : null),
  REFERENCE_RATE,
  () => settingsStore.planDefaults,
)

function onCalculate(itemId: string): void {
  planStore.setTarget(itemId)
  void router.push({ name: 'calculator' })
}
</script>

<template>
  <div v-if="item">
    <PageHeader :title="recipesStore.itemName(item.id)" :subtitle="t(`category.${item.category}`)">
      <v-btn variant="text" color="primary" prepend-icon="mdi-arrow-left" :to="{ name: 'catalog' }">
        {{ t('pages.item.backToCatalog') }}
      </v-btn>
      <v-btn
        v-if="recipe"
        color="primary"
        prepend-icon="mdi-calculator-variant-outline"
        @click="onCalculate(item.id)"
      >
        {{ t('pages.item.calculate') }}
      </v-btn>
    </PageHeader>

    <div class="item-detail">
      <section aria-labelledby="recipe-title">
        <h2 id="recipe-title">{{ t('pages.item.recipe') }}</h2>
        <RecipeCard v-if="recipe" :recipe="recipe" hide-action />
        <p v-else class="text-muted">{{ t('pages.item.rawNote') }}</p>
      </section>

      <section v-if="result" aria-labelledby="made-from-title">
        <h2 id="made-from-title">
          {{ t('pages.item.madeFrom', { rate: num(REFERENCE_RATE) }) }}
        </h2>
        <v-card class="item-detail__raw">
          <ul>
            <li v-for="input in result.rawInputs" :key="input.itemId">
              <ItemIcon :item-id="input.itemId" link />
              <span class="numeric">{{ t('common.perMinute', { value: num(input.ratePerMinute) }) }}</span>
            </li>
          </ul>
        </v-card>
      </section>

      <section v-if="alternatives.length > 0" class="item-detail__used" aria-labelledby="alternatives-title">
        <h2 id="alternatives-title">{{ t('pages.item.alternatives') }}</h2>
        <p class="text-muted">{{ t('pages.item.alternativesHint') }}</p>
        <div class="card-grid">
          <RecipeCard v-for="other in alternatives" :key="other.id" :recipe="other" hide-action />
        </div>
      </section>

      <section class="item-detail__used" aria-labelledby="used-in-title">
        <h2 id="used-in-title">{{ t('pages.item.usedIn') }}</h2>
        <div v-if="usedIn.length > 0" class="card-grid">
          <RecipeCard v-for="usage in usedIn" :key="usage.id" :recipe="usage" @calculate="onCalculate" />
        </div>
        <p v-else class="text-muted">{{ t('pages.item.notUsed') }}</p>
      </section>
    </div>
  </div>

  <div v-else>
    <PageHeader :title="t('pages.item.notFoundTitle')" />
    <EmptyState
      :title="t('pages.item.notFoundTitle')"
      :text="t('pages.item.notFoundText', { id })"
      icon="mdi-help-circle-outline"
    >
      <v-btn color="primary" variant="tonal" :to="{ name: 'catalog' }">{{ t('pages.item.backToCatalog') }}</v-btn>
    </EmptyState>
  </div>
</template>

<style scoped>
.item-detail {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 32px;
  align-items: start;
}

.item-detail h2 {
  margin-bottom: 12px;
}

.item-detail__used {
  grid-column: 1 / -1;
}

.item-detail__raw {
  padding: 20px;
}

.item-detail__raw ul {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.item-detail__raw li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

@media (max-width: 800px) {
  .item-detail {
    grid-template-columns: 1fr;
  }
}
</style>
