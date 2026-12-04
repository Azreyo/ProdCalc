<script setup lang="ts">
// Shown wherever there is nothing to display yet. It always says what to do
// next; the default slot holds the action (a button or a link).
interface Props {
  title: string
  text?: string
  icon?: string
}

withDefaults(defineProps<Props>(), {
  text: undefined,
  icon: 'mdi-tray',
})
</script>

<template>
  <div class="empty-state">
    <v-icon :icon="icon" size="32" class="empty-state__icon" aria-hidden="true" />
    <h2 class="empty-state__title">{{ title }}</h2>
    <p v-if="text" class="empty-state__text text-muted">{{ text }}</p>
    <div v-if="$slots.default" class="empty-state__action">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  padding: 32px 24px;
  border: 1px dashed rgba(var(--v-border-color), 0.4);
  border-radius: var(--radius-card);
}

.empty-state__icon {
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}

.empty-state__title {
  font-size: 1.125rem;
}

.empty-state__text {
  margin: 0;
  max-width: 60ch;
}

.empty-state__action {
  margin-top: 8px;
}
</style>
