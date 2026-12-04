<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import PageHeader from '@/components/PageHeader.vue'
import PlanSettingsForm from '@/components/PlanSettingsForm.vue'
import { SUPPORTED_LOCALES } from '@/plugins/i18n'
import { GAME_MODES } from '@/stores/recipes'
import { useSettingsStore } from '@/stores/settings'
import type { ThemeName } from '@/types'

// Preferences. Every control is bound straight to the settings store, which
// saves itself to localStorage, so there is no "save" button.
const { t } = useI18n()
const settingsStore = useSettingsStore()

const resetDialog = ref(false)
const resetMessage = ref(false)

const THEMES: ThemeName[] = ['light', 'dark']
const themeOptions = computed(() => THEMES.map((value) => ({ value, title: t(`theme.${value}`) })))
const gameModeOptions = computed(() => GAME_MODES.map((value) => ({ value, title: t(`gameMode.${value}`) })))
const localeOptions = computed(() => SUPPORTED_LOCALES.map((value) => ({ value, title: t(`language.${value}`) })))

function onReset(): void {
  settingsStore.reset()
  resetMessage.value = true
}
</script>

<template>
  <div>
    <PageHeader :title="t('pages.settings.title')" />

    <div class="settings">
      <v-card class="settings__card">
        <div>
          <h2>{{ t('pages.settings.defaults') }}</h2>
          <p class="text-muted">{{ t('pages.settings.defaultsHint') }}</p>
        </div>
        <PlanSettingsForm v-model="settingsStore.planDefaults" />
      </v-card>

      <v-card class="settings__card">
        <h2>{{ t('gameMode.label') }}</h2>
        <p class="text-muted">{{ t('gameMode.hint') }}</p>
        <v-select v-model="settingsStore.gameMode" :items="gameModeOptions" :label="t('gameMode.label')" />

        <h2>{{ t('pages.settings.appearance') }}</h2>
        <v-select v-model="settingsStore.theme" :items="themeOptions" :label="t('theme.label')" />
        <v-select v-model="settingsStore.locale" :items="localeOptions" :label="t('language.label')" />
      </v-card>

      <div>
        <v-btn variant="outlined" prepend-icon="mdi-restore" @click="resetDialog = true">
          {{ t('pages.settings.reset') }}
        </v-btn>
      </div>
    </div>

    <ConfirmDialog
      v-model="resetDialog"
      :title="t('pages.settings.resetTitle')"
      :text="t('pages.settings.resetText')"
      :confirm-label="t('pages.settings.reset')"
      @confirm="onReset"
    />
    <v-snackbar v-model="resetMessage" timeout="3000">{{ t('pages.settings.resetDone') }}</v-snackbar>
  </div>
</template>

<style scoped>
.settings {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 560px;
}

.settings__card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
}

.settings__card p {
  margin: 4px 0 0;
  font-size: 0.875rem;
}
</style>
