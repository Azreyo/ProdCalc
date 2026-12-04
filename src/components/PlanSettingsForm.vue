<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconSelect from '@/components/IconSelect.vue'
import {
  ASSEMBLERS,
  ASSEMBLER_TIERS,
  BELTS,
  beltTiersFor,
  FURNACES,
  FURNACE_TIERS,
  MODULE_ICON_IDS,
  MODULE_TYPES,
} from '@/data/machines'
import { useRecipesStore } from '@/stores/recipes'
import { useSettingsStore } from '@/stores/settings'
import type { PlanSettings } from '@/types'

// Icon selects editing one PlanSettings object through v-model. The form
// never changes the object it received: every change emits a new copy, so the
// data keeps flowing one way (props down, events up).
const model = defineModel<PlanSettings>({ required: true })

const { t } = useI18n()
const recipesStore = useRecipesStore()
const settingsStore = useSettingsStore()

// One writable computed per field keeps the template a plain v-model.
const assemblerTier = computed({
  get: () => model.value.assemblerTier,
  set: (value) => {
    model.value = { ...model.value, assemblerTier: value }
  },
})

const furnaceTier = computed({
  get: () => model.value.furnaceTier,
  set: (value) => {
    model.value = { ...model.value, furnaceTier: value }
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

// Every option carries the id of the item whose game icon represents it.
const assemblerOptions = computed(() =>
  ASSEMBLER_TIERS.map((tier) => ({
    value: tier,
    title: t('planSettings.assemblerTier', { tier }),
    iconId: ASSEMBLERS[tier].id,
  })),
)
const furnaceOptions = computed(() =>
  FURNACE_TIERS.map((tier) => ({
    value: tier,
    title: recipesStore.itemName(FURNACES[tier].id),
    iconId: FURNACES[tier].id,
  })),
)
const beltOptions = computed(() =>
  beltTiersFor(settingsStore.gameMode).map((tier) => ({ value: tier, title: t(`belt.${tier}`), iconId: BELTS[tier].itemId })),
)
const moduleOptions = computed(() =>
  MODULE_TYPES.map((type) => ({ value: type, title: t(`module.${type}`), iconId: MODULE_ICON_IDS[type] })),
)
</script>

<template>
  <div class="plan-settings">
    <IconSelect v-model="assemblerTier" :items="assemblerOptions" :label="t('planSettings.assembler')" />
    <IconSelect v-model="furnaceTier" :items="furnaceOptions" :label="t('planSettings.furnace')" />
    <IconSelect v-model="beltTier" :items="beltOptions" :label="t('planSettings.belt')" />
    <IconSelect v-model="moduleType" :items="moduleOptions" :label="t('planSettings.modules')" />
  </div>
</template>

<style scoped>
.plan-settings {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
