// WebSocket Hook

import { ref, onMounted, onUnmounted } from 'vue'

import type { WebSocketOptions, WebSocketStatus } from './types'

import { WebSocketClient, createWebSocketClient } from './index'

export interface UseWebSocketReturn {
  status: ReturnType<typeof ref<WebSocketStatus>>
  isConnected: ReturnType<typeof ref<boolean>>
  connect: () => void
  disconnect: () => void
  send: <T>(data: T) => boolean
  client: WebSocketClient | null
}

export function useWebSocket(options: WebSocketOptions): UseWebSocketReturn {
  const status = ref<WebSocketStatus>('disconnected')
  const isConnected = ref(false)
  let client: WebSocketClient | null = null

  const connect = () => {
    if (!client) {
      client = createWebSocketClient({
        ...options,
        onStatusChange: (newStatus) => {
          status.value = newStatus
          isConnected.value = newStatus === 'connected'
          options.onStatusChange?.(newStatus)
        },
        onMessage: (data) => {
          options.onMessage?.(data)
        },
      })
    }
    client.connect()
  }

  const disconnect = () => {
    client?.disconnect()
    client = null
  }

  const send = <T>(data: T): boolean => {
    if (!client) return false
    return client.send(data)
  }

  onMounted(() => {
    if (options.url) {
      connect()
    }
  })

  onUnmounted(() => {
    disconnect()
  })

  return {
    status,
    isConnected,
    connect,
    disconnect,
    send,
    client,
  }
}
