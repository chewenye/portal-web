// Auth 事件同步（微前端通信）
// 用于主应用广播 auth 相关事件（如退出登录），子应用可订阅进行清理

import type { EventBus } from '../utils/eventBus'

const LOGOUT_EVENT = 'auth:logout'

type LogoutHandler = () => void

let globalEventBus: EventBus | null = null
let eventBusSet = false

export function setAuthEventBus(bus: EventBus): void {
  if (eventBusSet) return
  globalEventBus = bus
  eventBusSet = true
}

export function broadcastLogout(): void {
  // 双通道广播：EventBus（主应用内）+ CustomEvent（跨 MF 边界备用）
  if (globalEventBus) {
    globalEventBus.emit(LOGOUT_EVENT, undefined)
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(LOGOUT_EVENT))
  }
}

/**
 * 子应用：监听退出登录事件
 * 仅注册一个通道（EventBus 优先，CustomEvent 备用），避免双触发
 * @returns 清理函数，用于移除监听
 */
export function onAuthLogout(handler: LogoutHandler): () => void {
  // 优先使用 EventBus（主应用内通信更高效）
  if (globalEventBus) {
    return globalEventBus.on(LOGOUT_EVENT, () => handler())
  }

  // 备用：通过 CustomEvent 监听（跨 MF 容器边界）
  if (typeof window !== 'undefined') {
    const handleWindowEvent = () => handler()
    window.addEventListener(LOGOUT_EVENT, handleWindowEvent)
    return () => window.removeEventListener(LOGOUT_EVENT, handleWindowEvent)
  }

  return () => {}
}
