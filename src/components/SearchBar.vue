<script setup lang="ts">
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useDebounce } from '@/composables/useDebounce'

// Search field with a debounced v-model: the parent gets the new text only
// after the user stops typing, so long lists are not filtered on every key.
interface Props {
  label?: string
  /** Debounce delay in milliseconds. */
  delay?: number
}

const props = withDefaults(defineProps<Props>(), {
  label: undefined,
  delay: 250,
})

const model = defineModel<string>({ default: '' })
const { t } = useI18n()

// `text` follows the keyboard immediately, `debounced` lags behind it.
const text = ref(model.value)
const debounced = useDebounce(text, props.delay)

watch(debounced, (value) => {
  model.value = value
})

// Keep the field in sync when the parent clears or changes the value.
watch(model, (value) => {
  if (value !== debounced.value) {
    text.value = value
  }
})

function onInput(value: string | null): void {
  text.value = value ?? ''
}
</script>

<template>
  <v-text-field
    :model-value="text"
    :label="label ?? t('common.search')"
    type="search"
    prepend-inner-icon="mdi-magnify"
    clearable
    @update:model-value="onInput"
  />
</template>
