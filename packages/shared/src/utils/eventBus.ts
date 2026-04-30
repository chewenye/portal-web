/**
 * 类型安全的事件总线
 * 用于微前端（主应用 <-> 子应用）间通信
 */

type EventHandler<T = unknown> = (data: T) => void
type AnyEventHandler = (data: unknown) => void

export interface EventBus {
  emit<T = unknown>(event: string, data: T): void
  on<T = unknown>(event: string, handler: EventHandler<T>): () => void
  off<T = unknown>(event: string, handler: EventHandler<T>): void
  once<T = unknown>(event: string, handler: EventHandler<T>): void
  clear(): void
}

/**
 * 创建事件总线实例
 */
export function createEventBus(): EventBus {
  const handlers = new Map<string, Set<AnyEventHandler>>()

  return {
    emit(event, data) {
      handlers.get(event)?.forEach((h) => h(data))
    },
    on(event, handler) {
      if (!handlers.has(event)) {
        handlers.set(event, new Set())
      }
      handlers.get(event)!.add(handler as AnyEventHandler)
      return () => this.off(event, handler)
    },
    off(event, handler) {
      handlers.get(event)?.delete(handler as AnyEventHandler)
    },
    once(event, handler) {
      const wrapper: AnyEventHandler = (data) => {
        this.off(event, handler)
        handler(data as Parameters<typeof handler>[0])
      }
      this.on(event, handler)
      handlers.get(event)?.delete(handler as AnyEventHandler)
      handlers.get(event)?.add(wrapper)
    },
    clear() {
      handlers.clear()
    },
  }
}
