<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRecipesStore } from '@/stores/recipes'

// Autocomplete for picking an item. It supports v-model, so the parent
// decides where the chosen id is stored (a store on one page, a ref on another).
interface Props {
  label?: string
  /** Also offer raw resources, which cannot be crafted. */
  includeRaw?: boolean
  errorMessages?: string[]
}

const props = withDefaults(defineProps<Props>(), {
  label: undefined,
  includeRaw: false,
  errorMessages: () => [],
})

const model = defineModel<string | null>({ default: null })

const { t } = useI18n()
const recipesStore = useRecipesStore()

// Options carry the translated name, so searching works in the chosen language.
const options = computed(() => {
  const items = props.includeRaw ? recipesStore.items : recipesStore.craftableItems
  return items
    .map((item) => ({ value: item.id, title: recipesStore.itemName(item.id), icon: item.icon }))
    .sort((a, b) => a.title.localeCompare(b.title))
})

const selectedIcon = computed(() => options.value.find((option) => option.value === model.value)?.icon)
</script>

<template>
  <v-autocomplete
    v-model="model"
    :items="options"
    :label="label ?? t('itemSelector.label')"
    :error-messages="errorMessages"
    :prepend-inner-icon="selectedIcon ?? 'mdi-magnify'"
    auto-select-first
    clearable
  >
    <template #item="{ props: itemProps, item }">
      <v-list-item v-bind="itemProps" :prepend-icon="item.raw.icon" />
    </template>
  </v-autocomplete>
</template>
