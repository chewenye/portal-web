<template>
  <div :class="$style.colorPicker" role="radiogroup" aria-label="选择主题色">
    <div
      v-for="(item, index) in presetColors"
      :key="item.color"
      role="radio"
      :aria-checked="item.color === primaryColor"
      :aria-label="item.name"
      :tabindex="item.color === primaryColor ? 0 : -1"
      :class="[$style.colorItem, { [$style.active]: item.color === primaryColor }]"
      :style="{ backgroundColor: item.color }"
      @click="handleSelect(item.color)"
      @keydown="handleKeydown($event, index)"
    >
      <CheckOutlined v-if="item.color === primaryColor" :class="$style.checkIcon" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { CheckOutlined } from '@ant-design/icons-vue'
import { computed, nextTick } from 'vue'

import { useThemeStore } from '../../store/modules/theme'
import { presetColors } from '../../types/theme'

const themeStore = useThemeStore()
const primaryColor = computed(() => themeStore.primaryColor)

function handleSelect(color: string) {
  themeStore.setPrimaryColor(color)
}

function handleKeydown(event: KeyboardEvent, index: number) {
  let nextIndex: number | null = null

  switch (event.key) {
    case 'ArrowRight':
    case 'ArrowDown':
      nextIndex = (index + 1) % presetColors.length
      break
    case 'ArrowLeft':
    case 'ArrowUp':
      nextIndex = (index - 1 + presetColors.length) % presetColors.length
      break
    case 'Home':
      nextIndex = 0
      break
    case 'End':
      nextIndex = presetColors.length - 1
      break
    case 'Enter':
    case ' ':
      event.preventDefault()
      handleSelect(presetColors[index].color)
      return
    default:
      return
  }

  event.preventDefault()
  handleSelect(presetColors[nextIndex].color)

  nextTick(() => {
    const parent = (event.currentTarget as HTMLElement).parentElement
    if (parent) {
      const target = parent.children[nextIndex!] as HTMLElement
      target?.focus()
    }
  })
}
</script>

<style module lang="scss">
.colorPicker {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 8px 0;
}

.colorItem {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  font-size: 14px;
  color: #fff;
  cursor: pointer;
  border-radius: 50%;
  transition: transform var(--transition-duration, 0.2s) var(--transition-timing, ease);

  &:hover {
    transform: scale(1.15);
  }

  &:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }
}

.active {
  box-shadow: 0 0 0 2px var(--bg-primary, #fff), 0 0 0 4px var(--primary-color, #1890ff);
}

.checkIcon {
  font-size: 14px;
  color: #fff;
}
</style>
