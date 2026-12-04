<script setup lang="ts">
import { useFormat } from '@/composables/useFormat'

// A machine shown as a small rating plate: the name and, optionally, how many
// of them are needed. This plate is the visual signature of the app.
interface Props {
  name: string
  count?: number
}

defineProps<Props>()

const { num } = useFormat()
</script>

<template>
  <span class="machine-badge">
    <span class="machine-badge__name">{{ name }}</span>
    <span v-if="count !== undefined" class="machine-badge__count numeric">×{{ num(count, 0) }}</span>
  </span>
</template>

<style scoped>
.machine-badge {
  display: inline-flex;
  align-items: stretch;
  max-width: 100%;
  border: 1px solid rgba(var(--v-border-color), 0.4);
  border-radius: 4px;
  font-size: 0.875rem;
  line-height: 1.25rem;
  white-space: nowrap;
}

.machine-badge__name {
  padding: 2px 8px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.machine-badge__count {
  padding: 2px 8px;
  border-left: 1px solid rgba(var(--v-border-color), 0.4);
  background: rgb(var(--v-theme-surface-light));
  border-radius: 0 3px 3px 0;
}
</style>
