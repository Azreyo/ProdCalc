<script setup lang="ts">
import { useI18n } from 'vue-i18n'

// Reusable "are you sure" dialog. v-model opens and closes it; the parent
// reacts to the `confirm` event. Vuetify keeps focus inside the dialog and
// closes it on Esc.
interface Props {
  title: string
  text: string
  confirmLabel?: string
  /** Use the error colour for actions that cannot be undone. */
  destructive?: boolean
}

withDefaults(defineProps<Props>(), {
  confirmLabel: undefined,
  destructive: false,
})

const emit = defineEmits<{
  confirm: []
}>()

const model = defineModel<boolean>({ default: false })
const { t } = useI18n()

function onConfirm(): void {
  emit('confirm')
  model.value = false
}
</script>

<template>
  <v-dialog v-model="model" max-width="440">
    <v-card class="confirm-dialog">
      <h2 class="confirm-dialog__title">{{ title }}</h2>
      <p class="confirm-dialog__text">{{ text }}</p>
      <div class="confirm-dialog__actions">
        <v-btn variant="text" @click="model = false">{{ t('common.cancel') }}</v-btn>
        <v-btn :color="destructive ? 'error' : 'primary'" @click="onConfirm">
          {{ confirmLabel ?? t('common.confirm') }}
        </v-btn>
      </div>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.confirm-dialog {
  padding: 24px;
}

.confirm-dialog__text {
  margin: 12px 0 24px;
}

.confirm-dialog__actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
