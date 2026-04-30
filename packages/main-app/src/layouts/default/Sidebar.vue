<template>
  <a-layout-sider
    :class="$style.sidebar"
    :collapsed="collapsed"
    :width="sidebarWidth"
    :collapsed-width="collapsedWidth"
    :trigger="null"
    collapsible
    :theme="theme"
  >
    <!-- Logo -->
    <div :class="$style.logo">
      <img src="@/assets/logo.svg" alt="Logo" :class="$style.logoImg" />
      <span v-if="!collapsed" :class="$style.logoText">{{ APP_TITLE }}</span>
    </div>

    <!-- 加载状态 -->
    <div v-if="menuStore.isLoading" :class="$style.loading">
      <a-spin />
    </div>

    <!-- 菜单 -->
    <a-menu
      v-else
      v-model:selected-keys="selectedKeys"
      v-model:open-keys="openKeys"
      mode="inline"
      :theme="theme"
      :class="$style.menu"
    >
      <template v-for="menu in menuStore.visibleMenus" :key="menu.id">
        <SidebarItem :menu="menu" :collapsed="collapsed" />
      </template>
    </a-menu>

    <!-- 折叠按钮 -->
    <div :class="$style.collapseBtn" @click="$emit('toggle')">
      <MenuFoldOutlined v-if="!collapsed" />
      <MenuUnfoldOutlined v-else />
    </div>
  </a-layout-sider>
</template>

<script setup lang="ts">
import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons-vue'
import { APP_NAME } from '@portal-web/shared/constants'
import { useThemeStore, useMenuStore } from '@portal-web/shared/store'
import type { Menu } from '@portal-web/shared/types/menu'
import { LayoutSider as ALayoutSider, Menu as AMenu, Spin as ASpin } from 'ant-design-vue'
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'

import SidebarItem from './SidebarItem.vue'

interface Props {
  collapsed: boolean
}

defineProps<Props>()
defineEmits<{
  toggle: []
}>()

const route = useRoute()
const themeStore = useThemeStore()
const menuStore = useMenuStore()

// 导出给模板使用
const APP_TITLE = APP_NAME

const sidebarWidth = computed(() => themeStore.layout.sidebarWidth)
const collapsedWidth = computed(() => themeStore.layout.collapsedWidth)
const theme = computed(() => (themeStore.isDark ? 'dark' : 'light'))

const selectedKeys = ref<string[]>([])
const openKeys = ref<string[]>([])

// 根据当前路由更新选中状态
watch(
  () => route.name,
  (name) => {
    if (name) {
      selectedKeys.value = [name as string]
    }
  },
  { immediate: true },
)

// 根据路由自动展开父菜单
watch(
  () => route.path,
  (path) => {
    // 找到当前菜单的父级并展开
    const findParentKeys = (menus: Menu[], targetPath: string, parents: string[] = []): string[] => {
      for (const menu of menus) {
        if (menu.path === targetPath) {
          return parents
        }
        if (menu.children?.length) {
          const found = findParentKeys(menu.children, targetPath, [...parents, menu.id])
          if (found.length) return found
        }
      }
      return []
    }

    const parentKeys = findParentKeys(menuStore.visibleMenus, path)
    if (parentKeys.length) {
      openKeys.value = parentKeys
    }
  },
  { immediate: true },
)
</script>

<style module lang="scss">
.sidebar {
  position: fixed !important;
  top: 0;
  left: 0;
  z-index: var(--z-fixed);
  height: 100vh;
  overflow: hidden;
  background-color: var(--bg-primary) !important;
  border-right: 1px solid var(--border-color-secondary);
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  height: var(--header-height);
  padding: 0 var(--spacing-md);
  overflow: hidden;
  border-bottom: 1px solid var(--border-color-secondary);
}

.logoImg {
  width: 32px;
  height: 32px;
}

.logoText {
  margin-left: var(--spacing-sm);
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
}

.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
}

.menu {
  height: calc(100vh - var(--header-height) - 48px);
  overflow-y: auto;
  background-color: transparent !important;
  border-right: none !important;
}

.collapseBtn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 48px;
  color: var(--text-secondary);
  cursor: pointer;
  border-top: 1px solid var(--border-color-secondary);

  &:hover {
    color: var(--primary-color);
    background-color: var(--bg-hover);
  }
}

// 覆盖 Ant Design Menu dark 模式默认背景色，统一使用项目 CSS 变量
:global {
  .dark .ant-menu-dark,
  .dark .ant-menu-dark .ant-menu-sub {
    background: transparent !important;
  }
}
</style>
