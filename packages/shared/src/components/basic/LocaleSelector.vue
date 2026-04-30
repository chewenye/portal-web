<template>
  <a-dropdown :trigger="['click']">
    <a-button type="text" class="locale-selector">
      <GlobalOutlined />
      <span class="locale-name">{{ currentLocaleName }}</span>
    </a-button>
    <template #overlay>
      <a-menu @click="handleLocaleChange">
        <a-menu-item
          v-for="loc in SUPPORT_LOCALES"
          :key="loc.code"
          :class="{
            'ant-dropdown-menu-item-selected': loc.code === currentLocale,
          }"
        >
          {{ loc.name }}
        </a-menu-item>
      </a-menu>
    </template>
  </a-dropdown>
</template>

<script setup lang="ts">
import { GlobalOutlined } from '@ant-design/icons-vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import {
  SUPPORT_LOCALES,
  LocaleCode,
  broadcastLanguageChange,
} from '../../i18n'

const { locale } = useI18n()

const currentLocale = computed(() => locale.value as LocaleCode)

const currentLocaleName = computed(() => {
  return (
    SUPPORT_LOCALES.find((l) => l.code === currentLocale.value)?.name ||
    '简体中文'
  )
})

const handleLocaleChange = ({ key }: { key: string }) => {
  const newLocale = key as LocaleCode
  locale.value = newLocale
  broadcastLanguageChange(newLocale)
}
</script>

<style scoped lang="scss">
.locale-selector {
  display: flex;
  align-items: center;
  gap: 4px;

  .locale-name {
    @media (width <= 768px) {
      display: none;
    }
  }
}
</style>
