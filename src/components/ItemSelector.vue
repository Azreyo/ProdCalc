<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRecipesStore } from '@/stores/recipes'
import { itemIconUrl } from '@/utils/icons'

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
    .map((item) => ({ value: item.id, title: recipesStore.itemName(item.id), icon: itemIconUrl(item.id) }))
    .sort((a, b) => a.title.localeCompare(b.title))
})

</script>

<template>
  <v-autocomplete
    v-model="model"
    :items="options"
    :label="label ?? t('itemSelector.label')"
    :error-messages="errorMessages"
    auto-select-first
    clearable
  >
    <template #prepend-inner>
      <img v-if="model" :src="itemIconUrl(model)" alt="" width="24" height="24" />
      <v-icon v-else icon="mdi-magnify" />
    </template>
    <template #item="{ props: itemProps, item }">
      <v-list-item v-bind="itemProps">
        <template #prepend>
          <img :src="item.raw.icon" alt="" width="28" height="28" class="item-selector__icon" loading="lazy" />
        </template>
      </v-list-item>
    </template>
  </v-autocomplete>
</template>

<style scoped>
.item-selector__icon {
  margin-right: 12px;
}
</style>
