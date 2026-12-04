<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { useDisplay } from 'vuetify'
import { SUPPORTED_LOCALES } from '@/plugins/i18n'
import { useSettingsStore } from '@/stores/settings'

// Sidebar on wide screens, a drawer behind a menu button on narrow ones.
// Language and theme are bound to the settings store, the single source of truth.
const { t } = useI18n()
const { mdAndUp } = useDisplay()
const settingsStore = useSettingsStore()

const drawer = ref(false)

// Always open as a sidebar on wide screens; on narrow ones it follows the menu button.
const drawerOpen = computed({
  get: () => mdAndUp.value || drawer.value,
  set: (value) => {
    drawer.value = value
  },
})

const links = computed(() => [
  { to: { name: 'home' }, icon: 'mdi-home-outline', title: t('nav.home') },
  { to: { name: 'calculator' }, icon: 'mdi-calculator-variant-outline', title: t('nav.calculator') },
  { to: { name: 'catalog' }, icon: 'mdi-book-open-variant-outline', title: t('nav.catalog') },
  { to: { name: 'plans' }, icon: 'mdi-clipboard-text-outline', title: t('nav.plans') },
  { to: { name: 'settings' }, icon: 'mdi-cog-outline', title: t('nav.settings') },
])

const isDark = computed({
  get: () => settingsStore.theme === 'dark',
  set: (value) => {
    settingsStore.theme = value ? 'dark' : 'light'
  },
})
</script>

<template>
  <v-app-bar v-if="!mdAndUp" flat border="b" density="comfortable">
    <v-app-bar-nav-icon :aria-label="t('app.openMenu')" :aria-expanded="drawer" @click="drawer = !drawer" />
    <span class="app-nav__brand app-nav__brand--bar">{{ t('app.name') }}</span>
  </v-app-bar>

  <v-navigation-drawer
    v-model="drawerOpen"
    :permanent="mdAndUp"
    :temporary="!mdAndUp"
    width="240"
    :aria-label="t('app.mainNavigation')"
  >
    <div class="app-nav__head">
      <span class="app-nav__brand">{{ t('app.name') }}</span>
      <span class="app-nav__tagline text-muted">{{ t('app.tagline') }}</span>
    </div>

    <!-- A plain list of links: the simplest markup that assistive technology
         reads correctly. RouterLink marks the current page with aria-current. -->
    <ul class="app-nav__list">
      <li v-for="link in links" :key="link.to.name">
        <RouterLink :to="link.to" class="app-nav__link" @click="drawer = false">
          <v-icon :icon="link.icon" size="20" aria-hidden="true" />
          <span>{{ link.title }}</span>
        </RouterLink>
      </li>
    </ul>

    <template #append>
      <div class="app-nav__prefs">
        <v-btn-toggle
          v-model="settingsStore.locale"
          mandatory
          density="compact"
          variant="outlined"
          divided
          :aria-label="t('language.label')"
        >
          <v-btn
            v-for="code in SUPPORTED_LOCALES"
            :key="code"
            :value="code"
            :lang="code"
            :aria-label="t(`language.${code}`)"
            size="small"
          >
            {{ code.toUpperCase() }}
          </v-btn>
        </v-btn-toggle>
        <v-switch v-model="isDark" :label="t('theme.darkMode')" color="primary" density="compact" hide-details inset />
      </div>
    </template>
  </v-navigation-drawer>
</template>

<style scoped>
.app-nav__head {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 24px 16px 16px;
}

.app-nav__brand {
  font-family: var(--font-display);
  font-size: 1.375rem;
  font-weight: 600;
  line-height: 1.2;
}

.app-nav__brand--bar {
  margin-left: 4px;
}

.app-nav__tagline {
  font-size: 0.8125rem;
  line-height: 1.3;
}

.app-nav__list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0;
  padding: 8px;
  list-style: none;
}

.app-nav__link {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 40px;
  padding: 8px 12px;
  border-radius: var(--radius-control);
  color: inherit;
  font-size: 0.9375rem;
  text-decoration: none;
  transition: background-color 120ms var(--ease);
}

.app-nav__link .v-icon {
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}

.app-nav__link:hover {
  background: rgba(var(--v-theme-on-surface), 0.06);
}

/* The current page: a surface step, the accent colour and a heavier weight. */
.app-nav__link[aria-current='page'] {
  background: rgba(var(--v-theme-primary), 0.12);
  color: rgb(var(--v-theme-primary));
  font-weight: 500;
}

.app-nav__link[aria-current='page'] .v-icon {
  color: inherit;
}

.app-nav__prefs {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
</style>
