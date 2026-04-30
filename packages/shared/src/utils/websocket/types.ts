// WebSocket 类型定义

export type WebSocketStatus = 'connecting' | 'connected' | 'disconnecting' | 'disconnected'

export interface WebSocketOptions {
  url: string
  protocols?: string | string[]
  reconnect?: boolean
  reconnectInterval?: number
  reconnectAttempts?: number
  heartbeatInterval?: number
  onOpen?: (event: Event) => void
  onClose?: (event: CloseEvent) => void
  onError?: (event: Event) => void
  onMessage?: (data: any) => void
  onReconnect?: (attempt: number) => void
  onStatusChange?: (status: WebSocketStatus) => void
}

export interface WebSocketMessage<T = any> {
  type: string
  payload: T
  timestamp: number
}

export type NotificationType = 'info' | 'success' | 'warning' | 'error'

export interface NotificationItem {
  id: string
  title: string
  content: string
  type: NotificationType
  read: boolean
  createdAt: number
  extra?: Record<string, any>
}
