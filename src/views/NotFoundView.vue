<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'

const { t } = useI18n()
</script>

<template>
  <div>
    <PageHeader :title="t('pages.notFound.title')" />
    <EmptyState :title="t('pages.notFound.title')" :text="t('pages.notFound.text')" icon="mdi-map-marker-question-outline">
      <v-btn color="primary" :to="{ name: 'home' }">{{ t('pages.notFound.home') }}</v-btn>
    </EmptyState>
  </div>
</template>
