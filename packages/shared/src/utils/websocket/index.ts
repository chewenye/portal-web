// WebSocket 工具类

import { wsConfig } from '../../config/project.config'

import type { WebSocketOptions, WebSocketStatus, WebSocketMessage } from './types'

const DEFAULT_OPTIONS: Partial<WebSocketOptions> = {
  reconnect: wsConfig.reconnect,
  reconnectInterval: wsConfig.reconnectInterval,
  reconnectAttempts: wsConfig.reconnectAttempts,
  heartbeatInterval: wsConfig.heartbeatInterval,
}

export class WebSocketClient {
  private ws: WebSocket | null = null
  private options: WebSocketOptions
  private status: WebSocketStatus = 'disconnected'
  private reconnectCount = 0
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null
  private messageQueue: string[] = []

  constructor(options: WebSocketOptions) {
    this.options = { ...DEFAULT_OPTIONS, ...options }
  }

  /**
   * 连接 WebSocket
   */
  connect(): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      return
    }

    this.setStatus('connecting')

    try {
      this.ws = new WebSocket(this.options.url, this.options.protocols)
      this.setupEventListeners()
    } catch (error) {
      console.error('WebSocket connection error:', error)
      this.handleReconnect()
    }
  }

  /**
   * 断开连接
   */
  disconnect(): void {
    this.setStatus('disconnecting')
    this.clearTimers()

    if (this.ws) {
      this.ws.close()
      this.ws = null
    }

    this.setStatus('disconnected')
    this.reconnectCount = 0
    this.messageQueue = []
  }

  /**
   * 发送消息
   */
  send<T>(data: T): boolean {
    const message = JSON.stringify(data)

    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(message)
      return true
    }

    // 连接未就绪，加入队列
    this.messageQueue.push(message)
    return false
  }

  /**
   * 获取当前状态
   */
  getStatus(): WebSocketStatus {
    return this.status
  }

  /**
   * 是否已连接
   */
  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN
  }

  /**
   * 设置事件监听
   */
  private setupEventListeners(): void {
    if (!this.ws) return

    this.ws.onopen = (event: Event) => {
      this.setStatus('connected')
      this.reconnectCount = 0
      this.startHeartbeat()
      this.flushMessageQueue()
      this.options.onOpen?.(event)
    }

    this.ws.onclose = (event: CloseEvent) => {
      this.clearTimers()
      this.setStatus('disconnected')
      this.options.onClose?.(event)

      if (this.options.reconnect && !event.wasClean) {
        this.handleReconnect()
      }
    }

    this.ws.onerror = (event: Event) => {
      console.error('WebSocket error:', event)
      this.options.onError?.(event)
    }

    this.ws.onmessage = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data) as WebSocketMessage
        this.options.onMessage?.(data)

        // 处理心跳响应
        if (data.type === 'pong') {
          return
        }
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error)
      }
    }
  }

  /**
   * 设置状态
   */
  private setStatus(status: WebSocketStatus): void {
    this.status = status
    this.options.onStatusChange?.(status)
  }

  /**
   * 处理重连
   */
  private handleReconnect(): void {
    if (!this.options.reconnect) return

    const maxAttempts = this.options.reconnectAttempts || 5
    if (this.reconnectCount >= maxAttempts) {
      console.warn('Max reconnect attempts reached')
      return
    }

    this.reconnectCount++
    this.options.onReconnect?.(this.reconnectCount)

    this.reconnectTimer = setTimeout(() => {
      this.connect()
    }, this.options.reconnectInterval)
  }

  /**
   * 启动心跳
   */
  private startHeartbeat(): void {
    this.heartbeatTimer = setInterval(() => {
      if (this.isConnected()) {
        this.send({ type: 'ping', timestamp: Date.now() })
      }
    }, this.options.heartbeatInterval)
  }

  /**
   * 清除定时器
   */
  private clearTimers(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }
  }

  /**
   * 发送队列中的消息
   */
  private flushMessageQueue(): void {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift()
      if (message && this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(message)
      }
    }
  }
}

/**
 * 创建 WebSocket 客户端
 */
export function createWebSocketClient(options: WebSocketOptions): WebSocketClient {
  return new WebSocketClient(options)
}
