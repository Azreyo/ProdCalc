<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useRecipesStore } from '@/stores/recipes'

// Icon tile plus the item name. The smallest building block of the UI:
// every other component shows items through it, so they look the same everywhere.
interface Props {
  itemId: string
  /** Hide the visible name (it stays available to screen readers). */
  hideName?: boolean
  /** Render as a link to the item detail page. */
  link?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  hideName: false,
  link: false,
})

const recipesStore = useRecipesStore()
const item = computed(() => recipesStore.itemById(props.itemId))
const name = computed(() => recipesStore.itemName(props.itemId))
</script>

<template>
  <component
    :is="link ? RouterLink : 'span'"
    :to="link ? { name: 'item', params: { id: itemId } } : undefined"
    class="item-icon"
    :class="{ 'item-icon--link': link }"
  >
    <span class="item-icon__tile" aria-hidden="true">
      <v-icon :icon="item?.icon ?? 'mdi-help'" size="18" />
    </span>
    <span :class="hideName ? 'sr-only' : 'item-icon__name'">{{ name }}</span>
  </component>
</template>

<style scoped>
.item-icon {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  color: inherit;
  text-decoration: none;
  vertical-align: middle;
}

.item-icon__tile {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  background: rgb(var(--v-theme-surface-light));
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}

.item-icon__name {
  overflow-wrap: break-word;
}

.item-icon--link .item-icon__name {
  text-decoration: underline;
  text-decoration-color: rgba(var(--v-theme-on-surface), 0.3);
  text-underline-offset: 3px;
}

.item-icon--link:hover .item-icon__name {
  color: rgb(var(--v-theme-primary));
  text-decoration-color: currentColor;
}
</style>
