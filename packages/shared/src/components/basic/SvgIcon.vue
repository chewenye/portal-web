<template>
  <svg
    :class="[$attrs.class, 'svg-icon']"
    :style="getStyle"
    aria-hidden="true"
  >
    <use :xlink:href="symbolId" />
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  name: string
  size?: number | string
  color?: string
}

const props = withDefaults(defineProps<Props>(), {
  size: 16,
})

const symbolId = computed(() => `#icon-${props.name}`)

const getStyle = computed(() => {
  const { size, color } = props
  let s = `${size}`
  s = `${s.replace('px', '')}px`
  return {
    width: s,
    height: s,
    color: color || 'currentColor',
  }
})
</script>

<style scoped lang="scss">
.svg-icon {
  display: inline-block;
  overflow: hidden;
  fill: currentColor;
  vertical-align: -0.15em;
}
</style>
