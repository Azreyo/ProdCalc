<script setup lang="ts">
// Page title with an optional lead text and a slot for page-level actions.
// The h1 can receive focus, so after navigation keyboard and screen reader
// users start at the top of the new page.
interface Props {
  title: string
  subtitle?: string
}

withDefaults(defineProps<Props>(), {
  subtitle: undefined,
})
</script>

<template>
  <header class="page-header">
    <div class="page-header__text">
      <h1 id="page-title" tabindex="-1">{{ title }}</h1>
      <p v-if="subtitle" class="page-header__subtitle text-muted">{{ subtitle }}</p>
    </div>
    <div v-if="$slots.default" class="page-header__actions">
      <slot />
    </div>
  </header>
</template>

<style scoped>
.page-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
}

.page-header__subtitle {
  margin: 8px 0 0;
  max-width: 70ch;
}

.page-header__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

h1:focus-visible {
  outline-offset: 4px;
}
</style>
