<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import ItemIcon from '@/components/ItemIcon.vue'
import MachineBadge from '@/components/MachineBadge.vue'
import { useFormat } from '@/composables/useFormat'
import { useRecipesStore } from '@/stores/recipes'
import { wholeMachines } from '@/utils/calculator'
import type { PlanTreeNode } from '@/types'

// One row of the recipe tree. The component renders itself for the children,
// and only when the row is open, so a big tree costs nothing until expanded.
interface Props {
  node: PlanTreeNode
  depth: number
  /** Rows above this depth start open. */
  openDepth: number
}

const props = defineProps<Props>()

const { t } = useI18n()
const { num } = useFormat()
const recipesStore = useRecipesStore()

const open = ref(props.depth < props.openDepth)
const hasChildren = computed(() => props.node.children.length > 0)
const name = computed(() => recipesStore.itemName(props.node.itemId))
</script>

<template>
  <li class="tree-node">
    <div class="tree-node__row">
      <v-btn
        v-if="hasChildren"
        :icon="open ? 'mdi-chevron-down' : 'mdi-chevron-right'"
        variant="text"
        size="x-small"
        class="tree-node__toggle"
        :aria-expanded="open"
        :aria-label="t(open ? 'tree.collapse' : 'tree.expand', { item: name })"
        @click="open = !open"
      />
      <span v-else class="tree-node__toggle" aria-hidden="true" />

      <ItemIcon :item-id="node.itemId" link />
      <span class="tree-node__rate numeric">{{ t('common.perMinute', { value: num(node.ratePerMinute) }) }}</span>

      <MachineBadge
        v-if="node.machineId"
        :name="recipesStore.itemName(node.machineId)"
        :count="wholeMachines(node.machineCount)"
        :item-id="node.machineId"
      />
      <span v-else class="tree-node__kind text-muted">{{ t(`tree.${node.kind}`) }}</span>
    </div>

    <ul v-if="hasChildren && open" class="tree-node__children">
      <RecipeTreeNode
        v-for="child in node.children"
        :key="child.itemId"
        :node="child"
        :depth="depth + 1"
        :open-depth="openDepth"
      />
    </ul>
  </li>
</template>

<style scoped>
.tree-node__row {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 40px;
  padding: 2px 4px;
  border-radius: var(--radius-control);
  white-space: nowrap;
}

.tree-node__row:hover {
  background: var(--hover-bg);
}

.tree-node__toggle {
  flex: 0 0 28px;
  width: 28px;
}

.tree-node__rate {
  margin-left: auto;
  padding-left: 16px;
}

.tree-node__kind {
  font-size: 0.875rem;
}

/* The guide line shows which rows belong to the same parent. */
.tree-node__children {
  margin: 0 0 0 17px;
  padding: 0 0 0 12px;
  border-left: 1px solid rgba(var(--v-border-color), 0.4);
  list-style: none;
}
</style>
