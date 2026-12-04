<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import ItemIcon from '@/components/ItemIcon.vue'
import MachineBadge from '@/components/MachineBadge.vue'
import { useFormat } from '@/composables/useFormat'
import { machineFor } from '@/data/machines'
import { useRecipesStore } from '@/stores/recipes'
import { useSettingsStore } from '@/stores/settings'
import { TIME_ICON_URL } from '@/utils/icons'
import type { Recipe } from '@/types'

// One recipe: what goes in, what comes out, how long it takes and in which
// machine. The card only reports the click; the page decides what happens.
interface Props {
  recipe: Recipe
  /** Hide the "calculate" button, e.g. where the page has its own. */
  hideAction?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  hideAction: false,
})

const emit = defineEmits<{
  calculate: [itemId: string]
}>()

const { t } = useI18n()
const { num } = useFormat()
const recipesStore = useRecipesStore()
const settingsStore = useSettingsStore()

const title = computed(() => recipesStore.recipeName(props.recipe))
// The icon shows the machine a new plan would use with the current defaults.
const machineId = computed(() => machineFor(props.recipe.machineType, settingsStore.assemblerTier).id)
const mainProductId = computed(() => props.recipe.products[0]?.id)

function onCalculate(): void {
  if (mainProductId.value) {
    emit('calculate', mainProductId.value)
  }
}
</script>

<template>
  <v-card class="recipe-card">
    <div class="recipe-card__head">
      <h3 class="recipe-card__title">{{ title }}</h3>
      <div class="recipe-card__meta">
        <MachineBadge :name="t(`machineType.${recipe.machineType}`)" :item-id="machineId" />
        <span class="text-muted">
          <span class="sr-only">{{ t('recipe.craftTime') }}: </span>
          <img :src="TIME_ICON_URL" alt="" width="20" height="20" class="recipe-card__clock" />
          <span class="numeric">{{ t('recipe.time', { value: num(recipe.time) }) }}</span>
        </span>
      </div>
    </div>

    <div class="recipe-card__body">
      <div>
        <h4 class="recipe-card__label text-muted">{{ t('recipe.ingredients') }}</h4>
        <ul class="recipe-card__list">
          <li v-for="ingredient in recipe.ingredients" :key="ingredient.id">
            <span class="recipe-card__amount numeric">{{ num(ingredient.amount) }}</span>
            <ItemIcon :item-id="ingredient.id" link />
          </li>
        </ul>
      </div>
      <div>
        <h4 class="recipe-card__label text-muted">{{ t('recipe.products') }}</h4>
        <ul class="recipe-card__list">
          <li v-for="product in recipe.products" :key="product.id">
            <span class="recipe-card__amount numeric">{{ num(product.amount) }}</span>
            <ItemIcon :item-id="product.id" link />
          </li>
        </ul>
      </div>
    </div>

    <div v-if="!hideAction" class="recipe-card__actions">
      <v-btn variant="tonal" color="primary" prepend-icon="mdi-calculator-variant-outline" @click="onCalculate">
        {{ t('recipe.calculate') }}
      </v-btn>
    </div>
  </v-card>
</template>

<style scoped>
.recipe-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 100%;
  padding: 20px;
}

.recipe-card__head {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.recipe-card__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  font-size: 0.875rem;
}

.recipe-card__clock {
  margin-right: 4px;
  vertical-align: text-bottom;
}

.recipe-card__body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  flex: 1;
}

.recipe-card__label {
  margin: 0 0 8px;
  font-size: 0.875rem;
  font-weight: 500;
}

.recipe-card__list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.recipe-card__list li {
  display: flex;
  align-items: center;
  gap: 8px;
}

.recipe-card__amount {
  flex: none;
  min-width: 28px;
  text-align: right;
}
</style>
