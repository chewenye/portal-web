// 应用状态管理

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

import type { TabItem } from '../../types/menu'

export const useAppStore = defineStore(
  'app',
  () => {
    // State
    const sidebarCollapsed = ref(false)
    const loading = ref(false)
    const tabs = ref<TabItem[]>([])
    const activeTab = ref<string>('')
    const fullScreen = ref(false)

    // Getters
    const isSidebarCollapsed = computed(() => sidebarCollapsed.value)
    const isLoading = computed(() => loading.value)
    const activeTabs = computed(() => tabs.value)

    /**
     * 切换侧边栏
     */
    function toggleSidebar(): void {
      sidebarCollapsed.value = !sidebarCollapsed.value
    }

    /**
     * 设置侧边栏状态
     */
    function setSidebarCollapsed(collapsed: boolean): void {
      sidebarCollapsed.value = collapsed
    }

    /**
     * 设置加载状态
     */
    function setLoading(status: boolean): void {
      loading.value = status
    }

    /**
     * 添加标签页
     */
    function addTab(tab: TabItem): void {
      const exists = tabs.value.find((t) => t.name === tab.name)
      if (!exists) {
        tabs.value.push(tab)
      }
      activeTab.value = tab.name
    }

    /**
     * 关闭标签页
     */
    function closeTab(name: string): void {
      const index = tabs.value.findIndex((t) => t.name === name)
      if (index > -1) {
        tabs.value.splice(index, 1)
        if (activeTab.value === name && tabs.value.length > 0) {
          activeTab.value = tabs.value[Math.max(0, index - 1)].name
        }
      }
    }

    /**
     * 关闭其他标签页
     */
    function closeOtherTabs(name: string): void {
      tabs.value = tabs.value.filter((t) => t.name === name || t.affix)
      if (tabs.value.length > 0) {
        activeTab.value = tabs.value[0].name
      }
    }

    /**
     * 关闭所有标签页
     */
    function closeAllTabs(): void {
      tabs.value = tabs.value.filter((t) => t.affix)
      if (tabs.value.length > 0) {
        activeTab.value = tabs.value[0].name
      }
    }

    /**
     * 关闭右侧标签页
     */
    function closeRightTabs(name: string): void {
      const index = tabs.value.findIndex((t) => t.name === name)
      if (index > -1) {
        tabs.value = tabs.value.slice(0, index + 1)
      }
    }

    /**
     * 设置活动标签页
     */
    function setActiveTab(name: string): void {
      activeTab.value = name
    }

    /**
     * 切换全屏
     */
    function toggleFullScreen(): void {
      fullScreen.value = !fullScreen.value
      if (fullScreen.value) {
        document.documentElement.requestFullscreen()
      } else {
        document.exitFullscreen()
      }
    }

    /**
     * 重置状态
     */
    function resetState(): void {
      sidebarCollapsed.value = false
      loading.value = false
      tabs.value = []
      activeTab.value = ''
      fullScreen.value = false
    }

    return {
      // State
      sidebarCollapsed,
      loading,
      tabs,
      activeTab,
      fullScreen,

      // Getters
      isSidebarCollapsed,
      isLoading,
      activeTabs,

      // Actions
      toggleSidebar,
      setSidebarCollapsed,
      setLoading,
      addTab,
      closeTab,
      closeOtherTabs,
      closeAllTabs,
      closeRightTabs,
      setActiveTab,
      toggleFullScreen,
      resetState,
    }
  },
  {
    persist: {
      key: 'app-store',
      paths: ['sidebarCollapsed', 'tabs', 'activeTab'],
    },
  },
)
