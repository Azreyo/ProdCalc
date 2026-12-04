<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ASSEMBLER_TIERS, BELT_TIERS, MODULE_TYPES } from '@/data/machines'
import type { PlanSettings } from '@/types'

// Three selects editing one PlanSettings object through v-model. The form
// never changes the object it received: every change emits a new copy, so the
// data keeps flowing one way (props down, events up).
const model = defineModel<PlanSettings>({ required: true })

const { t } = useI18n()

// One writable computed per field keeps the template a plain v-model.
const assemblerTier = computed({
  get: () => model.value.assemblerTier,
  set: (value) => {
    model.value = { ...model.value, assemblerTier: value }
  },
})

const beltTier = computed({
  get: () => model.value.beltTier,
  set: (value) => {
    model.value = { ...model.value, beltTier: value }
  },
})

const moduleType = computed({
  get: () => model.value.moduleType,
  set: (value) => {
    model.value = { ...model.value, moduleType: value }
  },
})

const assemblerOptions = computed(() =>
  ASSEMBLER_TIERS.map((tier) => ({ value: tier, title: t('planSettings.assemblerTier', { tier }) })),
)
const beltOptions = computed(() => BELT_TIERS.map((tier) => ({ value: tier, title: t(`belt.${tier}`) })))
const moduleOptions = computed(() => MODULE_TYPES.map((type) => ({ value: type, title: t(`module.${type}`) })))
</script>

<template>
  <div class="plan-settings">
    <v-select v-model="assemblerTier" :items="assemblerOptions" :label="t('planSettings.assembler')" />
    <v-select v-model="beltTier" :items="beltOptions" :label="t('planSettings.belt')" />
    <v-select v-model="moduleType" :items="moduleOptions" :label="t('planSettings.modules')" />
  </div>
</template>

<style scoped>
.plan-settings {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
