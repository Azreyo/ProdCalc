<script setup lang="ts" generic="T extends string | number">
import GameIcon from '@/components/GameIcon.vue'

// A select whose options show a game icon next to the text, both in the list
// and in the closed field. Generic over the value type, so v-model stays typed
// (a belt select gives back a BeltTier, not just a string).
export interface IconOption<V> {
  value: V
  title: string
  /** Item id of the icon, or null for an option without one. */
  iconId: string | null
}

interface Props {
  items: IconOption<T>[]
  label: string
}

defineProps<Props>()

const model = defineModel<T>({ required: true })
</script>

<template>
  <v-select v-model="model" :items="items" :label="label">
    <template #selection="{ item }">
      <span class="icon-select__value">
        <GameIcon v-if="item.raw.iconId" :item-id="item.raw.iconId" :size="24" />
        {{ item.title }}
      </span>
    </template>
    <template #item="{ props: itemProps, item }">
      <v-list-item v-bind="itemProps">
        <template #prepend>
          <span class="icon-select__slot">
            <GameIcon v-if="item.raw.iconId" :item-id="item.raw.iconId" :size="28" />
          </span>
        </template>
      </v-list-item>
    </template>
  </v-select>
</template>

<style scoped>
.icon-select__value {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

/* Fixed width keeps option labels aligned even when one has no icon. */
.icon-select__slot {
  display: inline-flex;
  width: 28px;
  margin-right: 12px;
}
</style>
