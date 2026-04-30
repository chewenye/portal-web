<template>
  <template v-if="!menu.children?.length">
    <a-menu-item
      :key="menu.name"
      :class="$style.menuItem"
    >
      <router-link
        :to="menu.path"
        :class="$style.link"
      >
        <component
          :is="getIcon(menu.icon)"
          v-if="menu.icon"
        />
        <span>{{ menuTitle }}</span>
      </router-link>
    </a-menu-item>
  </template>

  <a-sub-menu
    v-else
    :key="menu.id"
    :class="$style.subMenu"
  >
    <template #icon>
      <component
        :is="getIcon(menu.icon)"
        v-if="menu.icon"
      />
    </template>
    <template #title>{{ menuTitle }}</template>
    <template
      v-for="child in menu.children"
      :key="child.id"
    >
      <SidebarItem
        :menu="child"
        :collapsed="collapsed"
      />
    </template>
  </a-sub-menu>
</template>

<script setup lang="ts">
import type { Menu } from '@portal-web/shared/types/menu'
import { menuNameToI18nKey } from '@portal-web/shared/utils'
import { MenuItem as AMenuItem, SubMenu as ASubMenu } from 'ant-design-vue'
import { defineAsyncComponent, computed } from 'vue'
import { useI18n } from 'vue-i18n'

interface Props {
  menu: Menu
  collapsed?: boolean
}

const props = defineProps<Props>()
const { t, te } = useI18n()

const menuTitle = computed(() => {
  const key = menuNameToI18nKey(props.menu.name)
  return te(key) ? t(key) : props.menu.title
})

// 图标缓存
const iconCache = new Map<string, any>()

/**
 * 动态加载图标组件
 * @param iconName 图标名称（如 DashboardOutlined）
 */
function getIcon(iconName?: string): any {
  if (!iconName) return null

  // 检查缓存
  if (iconCache.has(iconName)) {
    return iconCache.get(iconName)
  }

  // 创建动态组件
  const DynamicIcon = defineAsyncComponent({
    loader: async () => {
      try {
        // 动态导入图标
        const module = await import(
          /* webpackChunkName: "icons" */
          `@ant-design/icons-vue/es/icons/${iconName}`
        )
        return module.default
      } catch {
        console.warn(`[Icon] Failed to load icon: ${iconName}, using fallback`)
        // 加载默认图标
        const fallback = await import('@ant-design/icons-vue/es/icons/AppstoreOutlined')
        return fallback.default
      }
    },
    delay: 0,
  })

  // 缓存组件
  iconCache.set(iconName, DynamicIcon)
  return DynamicIcon
}
</script>

<style module lang="scss">
.menuItem {
  margin: 0 !important;
  padding: 0 !important;
  line-height: 40px !important;
}

.link {
  display: flex;
  align-items: center;
  width: 100%;
  height: 100%;
  padding: 0 16px;
  color: inherit;
  text-decoration: none;

  &:hover {
    color: var(--primary-color);
  }
}

.subMenu {
  :global {
    .ant-menu-submenu-title {
      margin: 0 !important;
    }
  }
}
</style>
