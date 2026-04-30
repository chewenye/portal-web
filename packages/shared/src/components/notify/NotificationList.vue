<template>
  <div :class="$style.list">
    <div v-if="notifications.length === 0" :class="$style.empty">
      <InboxOutlined :class="$style.emptyIcon" />
      <span>暂无通知</span>
    </div>

    <div
      v-for="notification in notifications"
      :key="notification.id"
      :class="[$style.item, { [$style.unread]: !notification.read }]"
      @click="handleClick(notification)"
    >
      <div :class="[$style.icon, $style[notification.type]]">
        <InfoCircleOutlined v-if="notification.type === 'info'" />
        <CheckCircleOutlined v-else-if="notification.type === 'success'" />
        <ExclamationCircleOutlined v-else-if="notification.type === 'warning'" />
        <CloseCircleOutlined v-else-if="notification.type === 'error'" />
      </div>

      <div :class="$style.content">
        <div :class="$style.title">{{ notification.title }}</div>
        <div :class="$style.desc">{{ notification.content }}</div>
        <div :class="$style.time">{{ formatTime(notification.createdAt) }}</div>
      </div>

      <a-button
        type="text"
        size="small"
        :class="$style.closeBtn"
        @click.stop="handleClear(notification.id)"
      >
        <CloseOutlined />
      </a-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { InboxOutlined, CloseOutlined,
  InfoCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons-vue'
import { Button as AButton } from 'ant-design-vue'

import { formatRelativeTime } from '../../utils/date'
import type { NotificationItem } from '../../utils/websocket/types'

interface Props {
  notifications: NotificationItem[]
}

defineProps<Props>()

const emit = defineEmits<{
  read: [id: string]
  clear: [id: string]
}>()

function handleClick(notification: NotificationItem) {
  if (!notification.read) {
    emit('read', notification.id)
  }
}

function handleClear(id: string) {
  emit('clear', id)
}

function formatTime(timestamp: number): string {
  return formatRelativeTime(timestamp)
}
</script>

<style module lang="scss">
.list {
  min-height: 100px;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100px;
  color: var(--text-tertiary);
}

.emptyIcon {
  font-size: 32px;
  margin-bottom: 8px;
}

.item {
  position: relative;
  display: flex;
  gap: 12px;
  padding: 12px 16px;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background-color: var(--bg-hover);

    .closeBtn {
      opacity: 1;
    }
  }

  &.unread {
    background-color: var(--primary-color-bg);
  }
}

.icon {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  font-size: 16px;
  border-radius: 50%;

  &.info {
    color: var(--color-info);
    background-color: var(--color-info-bg);
  }

  &.success {
    color: var(--color-success);
    background-color: var(--color-success-bg);
  }

  &.warning {
    color: var(--color-warning);
    background-color: var(--color-warning-bg);
  }

  &.error {
    color: var(--color-error);
    background-color: var(--color-error-bg);
  }
}

.content {
  flex: 1;
  min-width: 0;
}

.title {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.desc {
  margin-top: 4px;
  font-size: 13px;
  color: var(--text-secondary);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.time {
  margin-top: 4px;
  font-size: 12px;
  color: var(--text-tertiary);
}

.closeBtn {
  position: absolute;
  top: 8px;
  right: 8px;
  opacity: 0;
  transition: opacity 0.2s;
}
</style>
