// 通知状态管理

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

import type { NotificationItem } from '../../utils/websocket/types'

export const useNotificationStore = defineStore(
  'notification',
  () => {
    // State
    const notifications = ref<NotificationItem[]>([])
    const unreadCount = ref(0)

    // Getters
    const allNotifications = computed(() => notifications.value)
    const unreadNotifications = computed(() =>
      notifications.value.filter((n: NotificationItem) => !n.read),
    )
    const hasUnread = computed(() => unreadCount.value > 0)

    /**
     * 添加通知
     */
    function addNotification(notification: Omit<NotificationItem, 'id' | 'createdAt' | 'read'>): void {
      const newNotification: NotificationItem = {
        ...notification,
        id: generateId(),
        createdAt: Date.now(),
        read: false,
      }

      notifications.value = [newNotification, ...notifications.value]
      unreadCount.value++

      // 最多保留 100 条通知
      if (notifications.value.length > 100) {
        notifications.value = notifications.value.slice(0, 100)
      }
    }

    /**
     * 标记为已读
     */
    function markAsRead(id: string): void {
      const prev = notifications.value.find((n: NotificationItem) => n.id === id)
      if (prev && !prev.read) {
        notifications.value = notifications.value.map(n => n.id === id ? { ...n, read: true } : n)
        unreadCount.value = Math.max(0, unreadCount.value - 1)
      }
    }

    /**
     * 标记全部已读
     */
    function markAllAsRead(): void {
      notifications.value = notifications.value.map(n => ({ ...n, read: true }))
      unreadCount.value = 0
    }

    /**
     * 删除通知
     */
    function removeNotification(id: string): void {
      const index = notifications.value.findIndex((n: NotificationItem) => n.id === id)
      if (index !== -1) {
        const notification = notifications.value[index]
        if (!notification.read) {
          unreadCount.value = Math.max(0, unreadCount.value - 1)
        }
        notifications.value = notifications.value.filter(n => n.id !== id)
      }
    }

    /**
     * 清空所有通知
     */
    function clearAll(): void {
      notifications.value = []
      unreadCount.value = 0
    }

    /**
     * 重置状态
     */
    function resetState(): void {
      notifications.value = []
      unreadCount.value = 0
    }

    return {
      // State
      notifications,
      unreadCount,

      // Getters
      allNotifications,
      unreadNotifications,
      hasUnread,

      // Actions
      addNotification,
      markAsRead,
      markAllAsRead,
      removeNotification,
      clearAll,
      resetState,
    }
  },
  {
    persist: {
      key: 'notification-store',
      paths: ['notifications', 'unreadCount'],
    },
  },
)

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}
