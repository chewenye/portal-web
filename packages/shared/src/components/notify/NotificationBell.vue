<template>
  <a-popover
    v-model:open="visible"
    trigger="click"
    placement="bottomRight"
    :overlay-class-name="$style.popover"
  >
    <template #content>
      <div :class="$style.dropdown">
        <div :class="$style.header">
          <span :class="$style.title">通知</span>
          <a-button
            type="link"
            size="small"
            :disabled="!hasUnread"
            @click="handleMarkAllRead"
          >
            全部已读
          </a-button>
        </div>

        <a-tabs
          v-model:active-key="activeTab"
          :class="$style.tabs"
        >
          <a-tab-pane
            key="all"
            tab="全部"
          >
            <NotificationList
              :notifications="notifications"
              @read="handleRead"
              @clear="handleClear"
            />
          </a-tab-pane>
          <a-tab-pane
            key="unread"
            tab="未读"
          >
            <NotificationList
              :notifications="unreadNotifications"
              @read="handleRead"
              @clear="handleClear"
            />
          </a-tab-pane>
        </a-tabs>

        <div :class="$style.footer">
          <a-button
            type="link"
            @click="handleViewAll"
          >
            查看全部
          </a-button>
          <a-button
            type="link"
            danger
            @click="handleClearAll"
          >
            清空
          </a-button>
        </div>
      </div>
    </template>

    <a-badge
      :count="unreadCount"
      :offset="[-5, 5]"
      :class="$style.badge"
    >
      <span :class="$style.trigger">
        <BellOutlined />
      </span>
    </a-badge>
  </a-popover>
</template>

<script setup lang="ts">
import { BellOutlined } from '@ant-design/icons-vue'
import {
  Badge as ABadge,
  Button as AButton,
  Popover as APopover,
  TabPane as ATabPane,
  Tabs as ATabs,
} from 'ant-design-vue'
import { computed, ref } from 'vue'

import { useNotificationStore } from '../../store/modules/notification'

import NotificationList from './NotificationList.vue'

const visible = ref(false)
const activeTab = ref('all')

const notificationStore = useNotificationStore()

const notifications = computed(() => notificationStore.allNotifications)
const unreadNotifications = computed(() => notificationStore.unreadNotifications)
const unreadCount = computed(() => notificationStore.unreadCount)
const hasUnread = computed(() => notificationStore.hasUnread)

function handleRead(id: string) {
  notificationStore.markAsRead(id)
}

function handleClear(id: string) {
  notificationStore.removeNotification(id)
}

function handleMarkAllRead() {
  notificationStore.markAllAsRead()
}

function handleClearAll() {
  notificationStore.clearAll()
}

function handleViewAll() {
  visible.value = false
  // Navigate to notification page
}
</script>

<style module lang="scss">
.popover {
  :global {
    .ant-popover-inner-content {
      padding: 0;
    }
  }
}

.badge {
  display: flex;
  align-items: center;
}

.trigger {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  font-size: 16px;
  color: var(--text-secondary);
  cursor: pointer;
  border-radius: var(--border-radius-sm);

  &:hover {
    color: var(--text-primary);
    background-color: var(--bg-hover);
  }
}

.dropdown {
  width: 360px;
  max-height: 480px;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-color-secondary);
}

.title {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary);
}

.tabs {
  :global {
    .ant-tabs-nav {
      margin: 0 16px;
    }

    .ant-tabs-content {
      max-height: 320px;
      overflow-y: auto;
    }
  }
}

.footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 16px;
  border-top: 1px solid var(--border-color-secondary);
}
</style>
