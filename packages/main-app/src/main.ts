// 主应用入口

// 样式 (首先加载)
import '@portal-web/shared/src/styles/index.scss'
import 'ant-design-vue/dist/reset.css'

import { setAuthEventBus, setupPermissionDirectives } from '@portal-web/shared/auth'
import { createAppI18n, getStoredLocale, setGlobalEventBus } from '@portal-web/shared/i18n'
import { createEventBus } from '@portal-web/shared/utils'
import Antd from 'ant-design-vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
// 子应用 locale（通过 workspace 依赖导入）
import { enUSDashboard, zhCNDashboard } from 'sub-dashboard/locales'
import { enUSOrder, zhCNOrder } from 'sub-order/locales'
import { enUSUser, zhCNUser } from 'sub-user/locales'
import { createApp } from 'vue'

import App from './App.vue'
import { setI18n } from './i18n'
import enUSLayout from './locales/en-US/layout'
import enUSMenu from './locales/en-US/menu'
import zhCNLayout from './locales/zh-CN/layout'
import zhCNMenu from './locales/zh-CN/menu'
import router from './router'
import { setupRouterGuard } from './router/guard'

// 抑制 ResizeObserver 循环警告 (良性错误，常见于 Ant Design Vue 等库)
if (typeof window.ResizeObserver === 'function') {
  const _ResizeObserver = window.ResizeObserver
  window.ResizeObserver = class ResizeObserver extends _ResizeObserver {
    constructor(callback: ResizeObserverCallback) {
      super((entries, observer) => {
        requestAnimationFrame(() => callback(entries, observer))
      })
    }
  }
}

// i18n

// 主应用语言包 (menu + 子应用 locale 聚合)
const appMessages = {
  'zh-CN': { menu: zhCNMenu, layout: zhCNLayout, order: zhCNOrder, user: zhCNUser, dashboard: zhCNDashboard },
  'en-US': { menu: enUSMenu, layout: enUSLayout, order: enUSOrder, user: enUSUser, dashboard: enUSDashboard },
}

async function bootstrap() {
  // 开发环境启动 Mock 服务
  if (process.env.NODE_ENV === 'development') {
    console.log(
      '[Bootstrap] MOCK_ENABLED:',
      process.env.MOCK_ENABLED,
      typeof process.env.MOCK_ENABLED,
    )
    if (process.env.MOCK_ENABLED) {
      console.log('[Bootstrap] Starting mock service...')
      const { startMockService } = await import('@portal-web/mock/browser')
      await startMockService({ onUnhandledRequest: 'bypass' })
      console.log('[Bootstrap] Mock service started')
    } else {
      console.log('[Bootstrap] Mock service disabled')
    }
  }

  // 创建 i18n 实例
  const i18n = createAppI18n(appMessages, getStoredLocale())
  setI18n(i18n)

  const app = createApp(App)

  // Pinia
  const pinia = createPinia()
  pinia.use(piniaPluginPersistedstate)
  app.use(pinia)

  // 初始化主题
  const { useThemeStore: initThemeStore } = await import('@portal-web/shared/store')
  initThemeStore().initTheme()

  // i18n
  app.use(i18n)

  // Router guards (必须在 Pinia 之后设置)
  setupRouterGuard(router)

  // Router
  app.use(router)

  // Ant Design Vue
  app.use(Antd)

  // 权限指令
  const { useUserStore } = await import('@portal-web/shared/store')
  setupPermissionDirectives(app, {
    getPermissions: () => useUserStore().permissions,
    getRoles: () => useUserStore().roles.map((r) => r.code),
  })

  // 全局错误处理
  app.config.errorHandler = (err, _instance, info) => {
    console.error('Global Error:', err)
    console.error('Error Info:', info)
  }

  // 设置全局事件总线（用于微前端通信）
  const eventBus = createEventBus()
  setGlobalEventBus(eventBus as any)
  setAuthEventBus(eventBus as any)

  // 挂载
  app.mount('#app')
}

bootstrap().catch((err) => {
  console.error('Application bootstrap failed:', err)
})
