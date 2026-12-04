<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

// Dialog asking for a plan name. Used for saving a new plan and for renaming
// an existing one; the parent only gets a valid, trimmed name.
interface Props {
  title: string
  initialName?: string
}

const props = withDefaults(defineProps<Props>(), {
  initialName: '',
})

const emit = defineEmits<{
  submit: [name: string]
}>()

const MAX_LENGTH = 60

const model = defineModel<boolean>({ default: false })
const { t } = useI18n()

const name = ref(props.initialName)
const touched = ref(false)

// Start from the suggested name every time the dialog opens.
watch(model, (open) => {
  if (open) {
    name.value = props.initialName
    touched.value = false
  }
})

const error = computed(() => {
  const trimmed = name.value.trim()
  if (trimmed === '') {
    return t('planName.required')
  }
  if (trimmed.length > MAX_LENGTH) {
    return t('planName.tooLong', { max: MAX_LENGTH })
  }
  return null
})

function onSubmit(): void {
  touched.value = true
  if (error.value !== null) {
    return
  }
  emit('submit', name.value.trim())
  model.value = false
}
</script>

<template>
  <v-dialog v-model="model" max-width="440">
    <v-card class="name-dialog">
      <h2>{{ title }}</h2>
      <form class="name-dialog__form" novalidate @submit.prevent="onSubmit">
        <v-text-field
          v-model="name"
          :label="t('planName.label')"
          :error-messages="touched && error ? [error] : []"
          autofocus
          @blur="touched = true"
        />
        <div class="name-dialog__actions">
          <v-btn variant="text" @click="model = false">{{ t('common.cancel') }}</v-btn>
          <v-btn color="primary" type="submit">{{ t('common.save') }}</v-btn>
        </div>
      </form>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.name-dialog {
  padding: 24px;
}

.name-dialog__form {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-top: 16px;
}

.name-dialog__actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
