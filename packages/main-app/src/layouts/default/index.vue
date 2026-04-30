<template>
  <a-layout :class="[$style.layout, { [$style.collapsed]: sidebarCollapsed }]">
    <!-- 侧边栏 -->
    <Sidebar
      :collapsed="sidebarCollapsed"
      @toggle="toggleSidebar"
    />

    <a-layout :class="$style.main">
      <!-- 头部 -->
      <Header
        :collapsed="sidebarCollapsed"
        @toggle="toggleSidebar"
        @open-settings="settingsVisible = true"
      />

      <!-- 标签页 -->
      <Tabs v-if="showTab" />

      <!-- 内容区 -->
      <a-layout-content :class="$style.content">
        <router-view #default="{ Component, route }">
          <template v-if="capturedError">
            <RemoteError
              :component-name="(route.meta?.title as string)"
              :error="capturedError"
              :on-retry="handleRetry"
            />
          </template>
          <template v-else>
            <keep-alive :include="cachedViews">
              <component
                :is="Component"
                :key="(route.name as string) || route.fullPath"
              />
            </keep-alive>
          </template>
        </router-view>
      </a-layout-content>

      <!-- 底部 -->
      <a-layout-footer
        v-if="showFooter"
        :class="$style.footer"
      >
        <span>{{ APP_NAME }} © 2026 - 企业级门户管理系统</span>
      </a-layout-footer>
    </a-layout>
  </a-layout>

    <!-- 主题设置抽屉 -->
    <ThemeSettings :open="settingsVisible" @close="settingsVisible = false" />
</template>

<script setup lang="ts">
import { ThemeSettings } from '@portal-web/shared/components'
import { APP_NAME } from '@portal-web/shared/constants'
import { useAppStore, useThemeStore } from '@portal-web/shared/store'
import {
  Layout as ALayout,
  LayoutContent as ALayoutContent,
  LayoutFooter as ALayoutFooter,
} from 'ant-design-vue'
import { computed, onErrorCaptured, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import RemoteError from '@/components/RemoteError.vue'
import { clearRemoteCache } from '@/micro/loader'

import Header from './Header.vue'
import Sidebar from './Sidebar.vue'
import Tabs from './Tabs.vue'

const route = useRoute()
const appStore = useAppStore()
const themeStore = useThemeStore()

const settingsVisible = ref(false)

const sidebarCollapsed = computed(() => appStore.sidebarCollapsed)
const showTab = computed(() => themeStore.layout.showTab)
const showFooter = computed(() => themeStore.layout.showFooter)

const cachedViews = computed(() => {
  return appStore.tabs.filter((tab) => tab.cache).map((tab) => tab.name)
})

// 远程组件错误边界
const capturedError = ref<unknown>(null)

// 路由变化时重置错误状态，允许新页面正常渲染
watch(
  () => route.fullPath,
  () => {
    capturedError.value = null
  },
)

onErrorCaptured((err) => {
  if (capturedError.value === err) return false
  console.error('[Layout] Remote component error:', err)
  capturedError.value = err
  return false
})

function handleRetry() {
  capturedError.value = null
  clearRemoteCache()
}

function toggleSidebar() {
  appStore.toggleSidebar()
}
</script>

<style module lang="scss">
.layout {
  height: 100vh;
  overflow: hidden;
}

.main {
  display: flex;
  flex-direction: column;
  height: 100vh;
  margin-left: var(--sidebar-width);
  overflow: hidden;
  transition: margin-left var(--transition-duration) var(--transition-timing);
}

.collapsed {
  .main {
    margin-left: var(--sidebar-collapsed-width);
  }
}

.content {
  flex: 1;
  padding: var(--spacing-md);
  overflow: auto;
  background-color: var(--bg-secondary);
}

.footer {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  height: var(--footer-height);
  padding: 0 var(--spacing-md);
  color: var(--text-secondary);
  background-color: var(--bg-primary);
  border-top: 1px solid var(--border-color-secondary);
}
</style>
