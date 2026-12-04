<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import RecipeTreeNode from '@/components/RecipeTreeNode.vue'
import type { PlanTreeNode } from '@/types'

// The recipe tree of a plan: what the target is made of, level by level.
// The nodes keep their own open/closed state; "expand all" and "collapse all"
// change the starting depth and remount them through `:key`.
interface Props {
  root: PlanTreeNode
}

defineProps<Props>()

const DEFAULT_DEPTH = 2

const { t } = useI18n()
const openDepth = ref(DEFAULT_DEPTH)
const version = ref(0)

function setDepth(depth: number): void {
  openDepth.value = depth
  version.value += 1
}
</script>

<template>
  <v-card class="recipe-tree">
    <div class="recipe-tree__actions">
      <v-btn variant="text" size="small" prepend-icon="mdi-unfold-more-horizontal" @click="setDepth(Infinity)">
        {{ t('tree.expandAll') }}
      </v-btn>
      <v-btn variant="text" size="small" prepend-icon="mdi-unfold-less-horizontal" @click="setDepth(1)">
        {{ t('tree.collapseAll') }}
      </v-btn>
    </div>
    <ul class="recipe-tree__list">
      <RecipeTreeNode :key="version" :node="root" :depth="0" :open-depth="openDepth" />
    </ul>
  </v-card>
</template>

<style scoped>
.recipe-tree {
  padding: 12px 16px 16px;
  overflow-x: auto;
}

.recipe-tree__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
}

.recipe-tree__list {
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
