<script setup lang="ts">
import { itemIconUrl } from '@/utils/icons'

// A bare game icon without a slot or a name. Used inside other components
// (badges, select options, belt and module labels) where the text is already
// next to it, so the image itself is decorative for screen readers.
interface Props {
  itemId: string
  /** Width and height in pixels. */
  size?: number
}

withDefaults(defineProps<Props>(), {
  size: 24,
})
</script>

<template>
  <img :src="itemIconUrl(itemId)" alt="" :width="size" :height="size" loading="lazy" class="game-icon" />
</template>

<style scoped>
.game-icon {
  flex: none;
  vertical-align: middle;
}
</style>
