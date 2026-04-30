<template>
  <a-config-provider
    :locale="antdLocale"
    :theme="themeConfig"
  >
    <router-view />
  </a-config-provider>
</template>

<script setup lang="ts">

import { APP_NAME } from '@portal-web/shared/constants'
import { SUPPORT_LOCALES, syncLanguage } from '@portal-web/shared/i18n'
import { useThemeStore } from '@portal-web/shared/store'
import { theme } from 'ant-design-vue'
import enUS from 'ant-design-vue/es/locale/en_US'
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import { locale as setDayjsLocale } from 'dayjs'
import { computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

const { locale, t, te } = useI18n()
const router = useRouter()
const themeStore = useThemeStore()

// 监听语言变化同步
syncLanguage((newLocale) => {
  locale.value = newLocale
})

// 语言变化时更新 document.title
watch(locale, () => {
  const currentRoute = router.currentRoute.value
  const titleKey = currentRoute.meta?.titleKey as string | undefined
  const rawTitle = currentRoute.meta?.title as string | undefined
  const title = titleKey && te(titleKey) ? t(titleKey) : rawTitle
  document.title = title ? `${title} - ${APP_NAME}` : APP_NAME
})

// Ant Design 语言包映射
const antdLocaleMap: Record<string, any> = {
  zhCN,
  enUS,
}

// 动态获取 Ant Design 语言包
const antdLocale = computed(() => {
  const antdKey = SUPPORT_LOCALES.find((l) => l.code === locale.value)?.antd
  // 同步 dayjs 语言
  if (locale.value === 'zh-CN') {
    setDayjsLocale('zh-cn')
  } else {
    setDayjsLocale('en')
  }
  return antdLocaleMap[antdKey || 'zhCN']
})

const themeConfig = computed(() => ({
  token: {
    colorPrimary: themeStore.primaryColor,
    borderRadius: themeStore.theme.borderRadius,
    ...themeStore.antdBgTokens,
  },
  algorithm: themeStore.isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
}))
</script>

<style lang="scss">
#app {
  width: 100%;
  height: 100%;
}
</style>
