/**
 * 子应用引导工厂函数
 * 提取三个子应用（sub-user, sub-order, sub-dashboard）共用的引导逻辑
 */

import Antd from 'ant-design-vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { type App as VueApp, createApp } from 'vue'
import type { I18n } from 'vue-i18n'
import type { Router } from 'vue-router'

import { createAppI18n, getStoredLocale, syncLanguage } from '@portal-web/shared/i18n'

import { useThemeStore } from '../store/modules/theme'

// 样式
import 'ant-design-vue/dist/reset.css'
import '@portal-web/shared/src/styles/index.scss'

/**
 * 子应用配置选项
 */
export interface SubAppOptions {
  /** 根组件 */
  App: any
  /** Vue Router 实例 */
  router: Router
  /** 应用专属语言包（可选，子应用 locale 已由 shared 统一管理） */
  messages?: Record<string, Record<string, any>>
}

/**
 * 创建子应用
 * 封装公共的 Pinia、i18n、Router、Ant Design Vue 初始化逻辑
 *
 * @param options - 子应用配置
 * @returns Vue 应用实例
 */
export function createSubApp(options: SubAppOptions): VueApp<Element> {
  const { App, router, messages } = options

  // i18n
  const i18n: I18n = createAppI18n(messages, getStoredLocale())

  // Vue app
  const app = createApp(App)

  // Pinia
  const pinia = createPinia()
  pinia.use(piniaPluginPersistedstate)
  app.use(pinia)

  // i18n
  app.use(i18n)

  // 监听主应用语言变化
  syncLanguage((locale: string) => {
    ;(i18n.global.locale as unknown as { value: string }).value = locale
  })

  // Router
  app.use(router)

  // Ant Design Vue
  app.use(Antd)

  // 初始化子应用主题（从 localStorage 同步主应用的主题设置）
  const themeStore = useThemeStore()
  themeStore.initTheme()

  return app
}
