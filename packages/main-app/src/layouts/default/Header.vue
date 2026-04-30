<template>
  <a-layout-header :class="$style.header">
    <div :class="$style.left">
      <button
        :class="$style.toggle"
        :aria-label="collapsed ? t('layout.header.expandMenu') : t('layout.header.collapseMenu')"
        @click="$emit('toggle')"
      >
        <MenuFoldOutlined v-if="!collapsed" />
        <MenuUnfoldOutlined v-else />
      </button>
      <a-breadcrumb :class="$style.breadcrumb">
        <a-breadcrumb-item v-for="item in breadcrumbs" :key="item.name">
          {{ item.title }}
        </a-breadcrumb-item>
      </a-breadcrumb>
    </div>

    <div :class="$style.right">
      <!-- 主题切换 -->
      <a-tooltip :title="t('layout.header.toggleTheme')">
        <button
          :class="$style.action"
          :aria-label="t('layout.header.toggleTheme')"
          @click="toggleTheme"
        >
          <BulbOutlined v-if="isDark" />
          <BulbFilled v-else />
        </button>
      </a-tooltip>

      <!-- 主题设置 -->
      <a-tooltip :title="t('layout.header.themeSettings')">
        <button
          :class="$style.action"
          :aria-label="t('layout.header.themeSettings')"
          @click="$emit('open-settings')"
        >
          <SettingOutlined />
        </button>
      </a-tooltip>

      <!-- 全屏 -->
      <a-tooltip :title="fullScreen ? t('layout.header.exitFullscreen') : t('layout.header.fullscreen')">
        <button
          :class="$style.action"
          :aria-label="fullScreen ? t('layout.header.exitFullscreen') : t('layout.header.fullscreen')"
          @click="toggleFullScreen"
        >
          <FullscreenOutlined v-if="!fullScreen" />
          <FullscreenExitOutlined v-else />
        </button>
      </a-tooltip>

      <!-- 语言切换 -->
      <LocaleSelector />

      <!-- 用户菜单 -->
      <a-dropdown>
        <button data-test="user-menu" :class="$style.user" :aria-label="t('layout.header.userMenu')">
          <a-avatar :size="28" :src="avatar">
            <template #icon><UserOutlined /></template>
          </a-avatar>
          <span :class="$style.nickname">{{ nickname }}</span>
        </button>
        <template #overlay>
          <a-menu>
            <a-menu-item key="profile">
              <UserOutlined />
              <span>{{ t('layout.header.profile') }}</span>
            </a-menu-item>
            <a-menu-item key="settings">
              <SettingOutlined />
              <span>{{ t('layout.header.settings') }}</span>
            </a-menu-item>
            <a-menu-divider />
            <a-menu-item key="logout" data-test="logout" @click="handleLogout">
              <LogoutOutlined />
              <span>{{ t('layout.header.logout') }}</span>
            </a-menu-item>
          </a-menu>
        </template>
      </a-dropdown>
    </div>
  </a-layout-header>
</template>

<script setup lang="ts">
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  BulbOutlined,
  BulbFilled,
  FullscreenOutlined,
  FullscreenExitOutlined,
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
} from '@ant-design/icons-vue'
import { broadcastLogout } from '@portal-web/shared/auth/sync'
import { LocaleSelector } from '@portal-web/shared/components'
import { useUserStore, useThemeStore, useAppStore } from '@portal-web/shared/store'
import { cancelAllPendingRequests, setLoggingOut } from '@portal-web/shared/utils/http'
import {
  LayoutHeader as ALayoutHeader,
  Breadcrumb as ABreadcrumb,
  BreadcrumbItem as ABreadcrumbItem,
  Tooltip as ATooltip,
  Dropdown as ADropdown,
  Menu as AMenu,
  MenuItem as AMenuItem,
  MenuDivider as AMenuDivider,
  Avatar as AAvatar,
  Modal as AModal,
} from 'ant-design-vue'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

import { clearRemoteCache } from '@/micro/loader'
import { resetRouteRegistration } from '@/router/guard'

interface Props {
  collapsed: boolean
}

defineProps<Props>()
defineEmits<{
  toggle: []
  'open-settings': []
}>()

const router = useRouter()
const { t, te } = useI18n()
const userStore = useUserStore()
const themeStore = useThemeStore()
const appStore = useAppStore()

const nickname = computed(() => userStore.nickname || t('layout.header.defaultNickname'))
const avatar = computed(() => userStore.avatar)
const isDark = computed(() => themeStore.isDark)
const fullScreen = computed(() => appStore.fullScreen)

const breadcrumbs = computed(() => {
  const route = router.currentRoute.value
  const matched = route.matched.filter((item) => item.meta?.title)
  return matched.map((item) => {
    const titleKey = item.meta?.titleKey as string | undefined
    const rawTitle = item.meta?.title as string
    const title = titleKey && te(titleKey) ? t(titleKey) : rawTitle
    return {
      name: item.name as string,
      title,
    }
  })
})

const logoutPending = ref(false)

function toggleTheme() {
  themeStore.toggleTheme()
}

function toggleFullScreen() {
  appStore.toggleFullScreen()
}

async function handleLogout() {
  // 防止重复触发确认弹框
  if (logoutPending.value) return
  logoutPending.value = true
  AModal.confirm({
    title: t('layout.header.logoutConfirmTitle'),
    content: t('layout.header.logoutConfirmContent'),
    okText: t('layout.header.confirm'),
    cancelText: t('layout.header.cancel'),
    onOk: doLogout,
    onCancel: () => { logoutPending.value = false },
    afterClose: () => { logoutPending.value = false },
  })
}

async function doLogout() {
  // 重入守卫：防止快速双击退出
  setLoggingOut(true)

  try {
    // 1. 取消所有 pending 请求
    cancelAllPendingRequests()

    // 2. 广播退出事件，通知子应用清理
    broadcastLogout()

    // 3. 清理动态路由和远程组件缓存
    resetRouteRegistration(router)
    clearRemoteCache()

    // 4. 执行完整退出（token/userInfo/menu/app 全部重置）
    await userStore.logout()

    // 5. 跳转登录页，保留 redirect 参数
    const currentPath = router.currentRoute.value.fullPath
    router.push({ path: '/login', query: currentPath !== '/login' ? { redirect: currentPath } : {} })
  } catch (error) {
    console.error('Logout failed:', error)
    router.push('/login')
  } finally {
    setLoggingOut(false)
    logoutPending.value = false
  }
}
</script>

<style module lang="scss">
.header {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  height: var(--header-height);
  padding: 0 var(--spacing-md) !important;
  background-color: var(--bg-primary) !important;
  border-bottom: 1px solid var(--border-color-secondary);
}

.left {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  font: inherit;
  font-size: 16px;
  color: var(--text-secondary);
  cursor: pointer;
  border: none;
  background: none;
  padding: 0;
  border-radius: var(--border-radius-sm);

  &:hover {
    color: var(--text-primary);
    background-color: var(--bg-hover);
  }

  &:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }
}

.breadcrumb {
  :global {
    .ant-breadcrumb-link {
      color: var(--text-secondary);
    }
  }
}

.right {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.action {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  font: inherit;
  font-size: 16px;
  color: var(--text-secondary);
  cursor: pointer;
  border: none;
  background: none;
  padding: 0;
  border-radius: var(--border-radius-sm);

  &:hover {
    color: var(--text-primary);
    background-color: var(--bg-hover);
  }

  &:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }
}

.user {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  padding: 4px 8px;
  font: inherit;
  color: inherit;
  cursor: pointer;
  border: none;
  background: none;
  border-radius: var(--border-radius);

  &:hover {
    background-color: var(--bg-hover);
  }

  &:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }
}

.nickname {
  max-width: 100px;
  overflow: hidden;
  color: var(--text-primary);
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
