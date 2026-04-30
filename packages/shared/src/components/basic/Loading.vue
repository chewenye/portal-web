<template>
  <div :class="[$style.loading, { [$style.fullscreen]: fullscreen }]">
    <a-spin :size="size" :tip="tip" />
  </div>
</template>

<script setup lang="ts">
import { Spin as ASpin } from 'ant-design-vue'

interface Props {
  size?: 'small' | 'default' | 'large'
  tip?: string
  fullscreen?: boolean
}

withDefaults(defineProps<Props>(), {
  size: 'default',
  fullscreen: false,
})
</script>

<style module lang="scss">
.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-md);

  &.fullscreen {
    position: fixed;
    inset: 0;
    z-index: var(--z-modal);
    background-color: rgba(255, 255, 255, 0.8);
  }
}
</style>

<style scoped lang="scss">
.dark {
  .loading.fullscreen {
    background-color: rgba(0, 0, 0, 0.8);
  }
}
</style>
