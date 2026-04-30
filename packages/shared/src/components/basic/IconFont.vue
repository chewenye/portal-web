<template>
  <span :class="['iconfont', `icon-${name}`]" :style="getStyle" />
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  name: string
  size?: number | string
  color?: string
}

const props = withDefaults(defineProps<Props>(), {
  size: 14,
})

const getStyle = computed(() => {
  const { size, color } = props
  let s = `${size}`
  s = `${s.replace('px', '')}px`
  return {
    fontSize: s,
    color: color || 'inherit',
  }
})
</script>

<style scoped lang="scss">
.iconfont {
  display: inline-block;
  line-height: 1;
}
</style>
