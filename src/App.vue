<script setup lang="ts">
import { nextTick, watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterView, useRoute, useRouter } from 'vue-router'
import AppNavigation from '@/components/AppNavigation.vue'
import { useSettingsStore } from '@/stores/settings'

// App shell: navigation, the current page and the few things that must follow
// the settings store outside of Vue's templates (language and page title).
const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const settingsStore = useSettingsStore()

// watchEffect is the right tool here: it writes to things Vue does not render
// (the i18n locale, <html lang>, document.title), which a computed cannot do.
watchEffect(() => {
  locale.value = settingsStore.locale
  document.documentElement.lang = settingsStore.locale
})

watchEffect(() => {
  const pageTitle = route.meta.titleKey ? t(route.meta.titleKey) : ''
  document.title = pageTitle ? `${pageTitle} – ${t('app.name')}` : t('app.name')
})

// After each navigation move focus to the page title, so keyboard and screen
// reader users continue from the new content, not from the old link.
router.afterEach((to, from) => {
  if (from.name === undefined || to.path === from.path) {
    return
  }
  void nextTick(() => focusTitle())
})

function focusTitle(): void {
  document.getElementById('page-title')?.focus()
}
</script>

<template>
  <v-app :theme="settingsStore.theme">
    <!-- A plain button: an href like "#main" would be read as a route by the hash router. -->
    <button type="button" class="skip-link" @click="focusTitle">{{ t('app.skipToContent') }}</button>
    <AppNavigation />
    <v-main>
      <div class="page">
        <RouterView />
      </div>
    </v-main>
  </v-app>
</template>

<style scoped>
.page {
  max-width: var(--content-max);
  padding: 32px;
}

.skip-link {
  position: fixed;
  top: 8px;
  left: 8px;
  z-index: 3000;
  padding: 8px 16px;
  border: 0;
  border-radius: var(--radius-control);
  background: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
  font: inherit;
  transform: translateY(-200%);
}

.skip-link:focus-visible {
  transform: none;
}

@media (max-width: 600px) {
  .page {
    padding: 24px 16px;
  }
}
</style>
