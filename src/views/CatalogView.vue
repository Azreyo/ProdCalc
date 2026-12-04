<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import EmptyState from '@/components/EmptyState.vue'
import ItemIcon from '@/components/ItemIcon.vue'
import PageHeader from '@/components/PageHeader.vue'
import RecipeCard from '@/components/RecipeCard.vue'
import SearchBar from '@/components/SearchBar.vue'
import { usePlanStore } from '@/stores/plan'
import { useRecipesStore } from '@/stores/recipes'
import type { ItemCategory } from '@/types'

// Searchable list of all items. Filtering is a computed over two refs, so the
// list updates by itself; no watchers are needed.
const { t } = useI18n()
const router = useRouter()
const planStore = usePlanStore()
const recipesStore = useRecipesStore()

const query = ref('')
const category = ref<ItemCategory | null>(null)

const categoryOptions = computed(() => [
  { value: null, title: t('common.all') },
  ...recipesStore.categories.map((value) => ({ value, title: t(`category.${value}`) })),
])

// Each entry pairs an item with its recipe (raw resources have none).
const entries = computed(() =>
  recipesStore
    .searchItems(query.value, category.value)
    .map((item) => ({ item, recipe: recipesStore.recipeFor(item.id) })),
)

function clearFilters(): void {
  query.value = ''
  category.value = null
}

function onCalculate(itemId: string): void {
  planStore.setTarget(itemId)
  void router.push({ name: 'calculator' })
}
</script>

<template>
  <div>
    <PageHeader :title="t('pages.catalog.title')" :subtitle="t('pages.catalog.subtitle')" />

    <div class="catalog__filters">
      <SearchBar v-model="query" class="catalog__search" />
      <v-select v-model="category" :items="categoryOptions" :label="t('pages.catalog.category')" class="catalog__category" />
    </div>

    <h2 class="sr-only">{{ t('pages.catalog.listTitle') }}</h2>
    <p class="catalog__count text-muted" role="status">{{ t('pages.catalog.count', { count: entries.length }) }}</p>

    <div v-if="entries.length > 0" class="card-grid">
      <template v-for="entry in entries" :key="entry.item.id">
        <RecipeCard v-if="entry.recipe" :recipe="entry.recipe" @calculate="onCalculate" />
        <v-card v-else class="catalog__raw">
          <h3><ItemIcon :item-id="entry.item.id" link /></h3>
          <p class="text-muted">{{ t('pages.catalog.rawNote') }}</p>
        </v-card>
      </template>
    </div>
    <EmptyState v-else :title="t('pages.catalog.emptyTitle')" :text="t('pages.catalog.emptyText')" icon="mdi-magnify">
      <v-btn variant="tonal" color="primary" @click="clearFilters">{{ t('pages.catalog.clear') }}</v-btn>
    </EmptyState>
  </div>
</template>

<style scoped>
.catalog__filters {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 260px;
  gap: 16px;
  max-width: 760px;
}

.catalog__count {
  margin: 16px 0;
  font-size: 0.875rem;
}

.catalog__raw {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 20px;
}

.catalog__raw h3 {
  font-family: var(--font-text);
  font-size: 1rem;
  font-weight: 500;
}

.catalog__raw p {
  margin: 0;
  font-size: 0.875rem;
}

@media (max-width: 600px) {
  .catalog__filters {
    grid-template-columns: 1fr;
  }
}
</style>
