// 消息提示 Hook

import { message, notification } from 'ant-design-vue'

/**
 * 消息参数类型
 */
interface MessageArgsProps {
  content?: string
  duration?: number
  onClose?: () => void
  key?: string | number
}

// 使用 ant-design-vue 的通知参数类型
type NotificationArgsProps = Parameters<typeof notification.success>[0]

/**
 * 消息提示 Hook
 */
export function useMessage() {
  return {
    // 消息
    success: (content: string, options?: Omit<MessageArgsProps, 'content'>) => {
      return message.success({ content, ...options })
    },
    error: (content: string, options?: Omit<MessageArgsProps, 'content'>) => {
      return message.error({ content, ...options })
    },
    info: (content: string, options?: Omit<MessageArgsProps, 'content'>) => {
      return message.info({ content, ...options })
    },
    warning: (content: string, options?: Omit<MessageArgsProps, 'content'>) => {
      return message.warning({ content, ...options })
    },
    loading: (content: string, options?: Omit<MessageArgsProps, 'content'>) => {
      return message.loading({ content, ...options })
    },

    // 通知
    notify: {
      success: (options: NotificationArgsProps) => {
        return notification.success(options)
      },
      error: (options: NotificationArgsProps) => {
        return notification.error(options)
      },
      info: (options: NotificationArgsProps) => {
        return notification.info(options)
      },
      warning: (options: NotificationArgsProps) => {
        return notification.warning(options)
      },
      open: (options: NotificationArgsProps) => {
        return notification.open(options)
      },
    },

    // 销毁
    destroy: () => {
      message.destroy()
      notification.destroy()
    },
  }
}

/**
 * 创建消息实例
 */
export function createMessage() {
  return useMessage()
}
