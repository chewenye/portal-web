<template>
  <div v-if="visible" :class="$style.loading">
    <a-spin :tip="tip" />
  </div>
</template>

<script setup lang="ts">
import { Spin as ASpin } from 'ant-design-vue'
import { onMounted, onUnmounted, ref } from 'vue'

interface Props {
  tip?: string
  delay?: number
}

const props = withDefaults(defineProps<Props>(), {
  tip: '加载中...',
  delay: 200,
})

const visible = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

onMounted(() => {
  timer = setTimeout(() => {
    visible.value = true
  }, props.delay)
})

onUnmounted(() => {
  if (timer) clearTimeout(timer)
})
</script>

<style module lang="scss">
.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  padding: var(--spacing-md);
}
</style>
