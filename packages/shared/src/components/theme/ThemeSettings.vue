<template>
  <a-drawer
    :open="open"
    title="主题设置"
    placement="right"
    :width="300"
    :mask="true"
    @close="handleClose"
  >
    <div :class="$style.settingsContent">
      <!-- 主题模式 -->
      <div :class="$style.section">
        <div :class="$style.sectionTitle" id="theme-mode-label">主题模式</div>
        <a-radio-group
          :value="themeMode"
          button-style="solid"
          size="small"
          aria-labelledby="theme-mode-label"
          @change="handleModeChange"
        >
          <a-radio-button value="light">
            <SunOutlined /> 亮色
          </a-radio-button>
          <a-radio-button value="dark">
            <MoonOutlined /> 暗色
          </a-radio-button>
          <a-radio-button value="auto">
            <DesktopOutlined /> 跟随系统
          </a-radio-button>
        </a-radio-group>
      </div>

      <!-- 主题色 -->
      <div :class="$style.section">
        <div :class="$style.sectionTitle">主题色</div>
        <ColorPicker />
      </div>

      <!-- 圆角 -->
      <div :class="$style.section">
        <div :class="$style.sectionTitle">
          圆角大小 <span :class="$style.sectionValue">{{ borderRadius }}px</span>
        </div>
        <a-slider
          :min="2"
          :max="12"
          :value="borderRadius"
          @change="handleRadiusChange"
        />
      </div>
    </div>
  </a-drawer>
</template>

<script setup lang="ts">
import {
  DesktopOutlined,
  MoonOutlined,
  SunOutlined,
} from '@ant-design/icons-vue'
import {
  Drawer as ADrawer,
  RadioButton as ARadioButton,
  RadioGroup as ARadioGroup,
  Slider as ASlider,
} from 'ant-design-vue'
import { computed } from 'vue'

import { useThemeStore } from '../../store/modules/theme'
import type { ThemeMode } from '../../types/theme'

import ColorPicker from './ColorPicker.vue'

interface Props {
  open: boolean
}

defineProps<Props>()
const emit = defineEmits<{
  close: []
}>()

const themeStore = useThemeStore()

const themeMode = computed(() => themeStore.themeMode)
const borderRadius = computed(() => themeStore.theme.borderRadius)

function handleModeChange(e: { target: { value: ThemeMode } }) {
  themeStore.setThemeMode(e.target.value)
}

function handleRadiusChange(value: number) {
  themeStore.setTheme({ borderRadius: value })
}

function handleClose() {
  emit('close')
}
</script>

<style module lang="scss">
.settingsContent {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg, 24px);
}

.section {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm, 8px);
}

.sectionTitle {
  font-size: var(--font-size-sm, 14px);
  font-weight: 500;
  color: var(--text-primary, rgba(0, 0, 0, 0.88));
}

.sectionValue {
  font-weight: 400;
  color: var(--text-tertiary, rgba(0, 0, 0, 0.45));
}
</style>
