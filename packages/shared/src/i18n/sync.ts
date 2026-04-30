// 微前端语言同步

import type { EventBus } from '../utils/eventBus'

import type { LocaleCode } from './index'
import { setStoredLocale } from './index'

// 使用 shared/utils/eventBus 中的 EventBus 类型

const LANGUAGE_CHANGE_EVENT = 'language:change'

// 全局事件总线（用于微前端通信）
let globalEventBus: EventBus | null = null

/**
 * 设置全局事件总线
 */
export function setGlobalEventBus(bus: EventBus): void {
  globalEventBus = bus
}

/**
 * 主应用：广播语言变更事件
 */
export function broadcastLanguageChange(locale: LocaleCode): void {
  // 存储到 localStorage
  setStoredLocale(locale)

  // 通过事件总线广播
  if (globalEventBus) {
    globalEventBus.emit(LANGUAGE_CHANGE_EVENT, { locale })
  }

  // 通过 CustomEvent 广播（备用方案）
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(LANGUAGE_CHANGE_EVENT, { detail: { locale } }))
  }
}

/**
 * 子应用：监听语言变更
 */
export function syncLanguage(setLocale: (locale: LocaleCode) => void): () => void {
  // 通过事件总线监听
  const handleBusChange = ({ locale }: { locale: string }) => {
    setLocale(locale as LocaleCode)
    setStoredLocale(locale as LocaleCode)
  }

  if (globalEventBus) {
    globalEventBus.on(LANGUAGE_CHANGE_EVENT, handleBusChange)
  }

  // 通过 CustomEvent 监听（备用方案）
  const handleWindowChange = (event: Event) => {
    const customEvent = event as CustomEvent<{ locale: string }>
    const { locale } = customEvent.detail
    setLocale(locale as LocaleCode)
    setStoredLocale(locale as LocaleCode)
  }

  if (typeof window !== 'undefined') {
    window.addEventListener(LANGUAGE_CHANGE_EVENT, handleWindowChange)
  }

  // 返回清理函数
  return () => {
    if (globalEventBus) {
      globalEventBus.off(LANGUAGE_CHANGE_EVENT, handleBusChange)
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener(LANGUAGE_CHANGE_EVENT, handleWindowChange)
    }
  }
}
