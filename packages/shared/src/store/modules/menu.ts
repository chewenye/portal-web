// 菜单状态管理

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

import { fetchUserMenus } from '../../api/menu'
import type { Menu } from '../../types/menu'
import { MenuType, MenuStatus } from '../../types/menu'
import {
  flatToTree,
  transformApiMenus,
  filterHiddenMenus,
  transformMenuToRoutes,
} from '../../utils/menu'
import { filterMenusByPermission as filterByPermission } from '../../utils/permission'

/**
 * 菜单数据结构版本号
 * 当菜单结构发生重大变更时（如新增必填字段），需要更新此版本号
 * 这会导致持久化的旧数据被清除
 */
const MENU_SCHEMA_VERSION = '2.0.0'

export const useMenuStore = defineStore(
  'menu',
  () => {
    // State
    const menuList = ref<Menu[]>([])
    const buttonPermissions = ref<string[]>([]) // 按钮权限列表
    const menuVersion = ref<string>('') // 菜单版本号
    const schemaVersion = ref<string>('') // 数据结构版本号
    const isLoading = ref(false)
    const isLoadedState = ref(false)

    // Getters
    const visibleMenus = computed(() => {
      const filtered = filterHiddenMenus(menuList.value)
      return filtered
    })
    const menuRoutes = computed(() => transformMenuToRoutes(menuList.value))
    const isLoaded = computed(() => isLoadedState.value || menuList.value.length > 0)

    /**
     * 检查持久化数据是否有效
     * 如果 schema version 不匹配，说明数据结构已变更，需要清除
     */
    function isPersistedDataValid(): boolean {
      if (!schemaVersion.value) return false
      return schemaVersion.value === MENU_SCHEMA_VERSION
    }

    /**
     * 验证菜单数据完整性
     * 确保所有菜单类型都有必需的字段
     */
    function validateMenuIntegrity(menus: Menu[]): boolean {
      for (const menu of menus) {
        // MENU 类型必须有 component 字段
        if (menu.type === MenuType.MENU && !menu.component) {
          console.warn(`[MenuStore] 菜单 ${menu.name} 缺少 component 字段`)
          return false
        }
        // 递归检查子菜单
        if (menu.children?.length && !validateMenuIntegrity(menu.children)) {
          return false
        }
      }
      return true
    }

    /**
     * 从菜单中提取按钮权限
     */
    function extractButtonPermissions(menus: Menu[]): string[] {
      const permissions: string[] = []

      const extract = (menuList: Menu[]) => {
        menuList.forEach((menu) => {
          // 按钮类型的权限
          if (menu.type === MenuType.BUTTON && menu.permissions?.length) {
            permissions.push(...menu.permissions)
          }
          // 递归处理子菜单
          if (menu.children?.length) {
            extract(menu.children)
          }
        })
      }

      extract(menus)
      return [...new Set(permissions)] // 去重
    }

    /**
     * 检查是否有按钮权限
     */
    function hasButtonPermission(permission: string | string[]): boolean {
      const check = (p: string) => {
        // 超级管理员
        if (buttonPermissions.value.includes('*')) return true
        // 精确匹配
        if (buttonPermissions.value.includes(p)) return true
        // 通配符匹配
        if (p.includes(':')) {
          const parts = p.split(':')
          for (let i = parts.length - 1; i > 0; i--) {
            const wildcard = [...parts.slice(0, i), '*'].join(':')
            if (buttonPermissions.value.includes(wildcard)) return true
          }
        }
        return false
      }

      if (Array.isArray(permission)) {
        return permission.some(check)
      }
      return check(permission)
    }

    /**
     * 获取用户菜单
     */
    async function loadUserMenus(): Promise<Menu[]> {
      // 检查持久化数据是否有效
      if (isLoaded.value && isPersistedDataValid() && validateMenuIntegrity(menuList.value)) {
        return menuList.value
      }

      // 数据无效，清除旧数据
      if (!isPersistedDataValid() || !validateMenuIntegrity(menuList.value)) {
        menuList.value = []
        buttonPermissions.value = []
        isLoadedState.value = false
      }

      isLoading.value = true
      try {
        const response = await fetchUserMenus()
        const apiMenus = Array.isArray(response) ? response : response.menus || []
        const version = response.version || ''

        const transformedMenus = transformApiMenus(apiMenus)
        menuList.value = flatToTree(transformedMenus)
        menuVersion.value = version
        schemaVersion.value = MENU_SCHEMA_VERSION

        // 提取按钮权限
        buttonPermissions.value = extractButtonPermissions(menuList.value)

        isLoadedState.value = true
        return menuList.value
      } catch (error) {
        console.error('加载菜单失败:', error)
        // 加载失败时使用默认菜单
        menuList.value = getDefaultMenus()
        schemaVersion.value = MENU_SCHEMA_VERSION
        isLoadedState.value = true
        buttonPermissions.value = []
        return menuList.value
      } finally {
        isLoading.value = false
      }
    }

    /**
     * 根据权限过滤菜单
     * 委托给 utils/permission.ts 中的通用实现
     */
    function filterMenusByPermission(permissions: string[]): Menu[] {
      const filtered = filterByPermission(menuList.value, permissions)
      // 递归过滤掉按钮类型（不属于菜单展示）
      return removeButtonMenus(filtered)
    }

    /**
     * 递归移除按钮类型的菜单项
     */
    function removeButtonMenus(menus: Menu[]): Menu[] {
      return menus
        .filter((menu) => menu.type !== MenuType.BUTTON)
        .map((menu) => ({
          ...menu,
          children: menu.children ? removeButtonMenus(menu.children) : [],
        }))
    }

    /**
     * 重置状态
     */
    function resetState(): void {
      menuList.value = []
      buttonPermissions.value = []
      menuVersion.value = ''
      schemaVersion.value = ''
      isLoading.value = false
      isLoadedState.value = false
    }

    /**
     * 设置菜单
     */
    function setMenus(menus: Menu[]): void {
      menuList.value = menus
      buttonPermissions.value = extractButtonPermissions(menus)
      isLoadedState.value = true
    }

    /**
     * 获取所有权限（用于权限指令）
     */
    function getAllPermissions(): string[] {
      return buttonPermissions.value
    }

    return {
      // State
      menuList,
      buttonPermissions,
      menuVersion,
      isLoading,
      isLoaded,

      // Getters
      visibleMenus,
      menuRoutes,

      // Actions
      loadUserMenus,
      filterMenusByPermission,
      hasButtonPermission,
      resetState,
      setMenus,
      getAllPermissions,
    }
  },
  {
    persist: {
      key: 'menu-store',
      paths: ['menuList', 'buttonPermissions', 'menuVersion', 'schemaVersion'],
    },
  },
)

/**
 * 默认菜单（备用）
 * component 格式: "子应用名/组件名"，如 "sub_dashboard/Dashboard"
 */
function getDefaultMenus(): Menu[] {
  return [
    {
      id: '1',
      parentId: null,
      name: 'Dashboard',
      path: '/dashboard',
      title: '工作台',
      icon: 'DashboardOutlined',
      visible: true,
      status: MenuStatus.ENABLED,
      sort: 1,
      type: MenuType.MENU,
      component: 'sub_dashboard/Dashboard',
      cache: false,
      affix: false,
      children: [],
    },
    {
      id: '2',
      parentId: null,
      name: 'UserCenter',
      path: '/user',
      title: '用户中心',
      icon: 'UserOutlined',
      visible: true,
      status: MenuStatus.ENABLED,
      sort: 2,
      type: MenuType.DIRECTORY,
      cache: false,
      affix: false,
      children: [
        {
          id: '2-1',
          parentId: '2',
          name: 'UserList',
          path: '/user/list',
          title: '用户管理',
          icon: '',
          visible: true,
          status: MenuStatus.ENABLED,
          sort: 1,
          type: MenuType.MENU,
          component: 'sub_user/UserList',
          cache: false,
          affix: false,
          children: [],
        },
        {
          id: '2-2',
          parentId: '2',
          name: 'RoleManage',
          path: '/user/role',
          title: '角色管理',
          icon: '',
          visible: true,
          status: MenuStatus.ENABLED,
          sort: 2,
          type: MenuType.MENU,
          component: 'sub_user/RoleManage',
          cache: false,
          affix: false,
          children: [],
        },
      ],
    },
    {
      id: '3',
      parentId: null,
      name: 'OrderCenter',
      path: '/order',
      title: '订单管理',
      icon: 'FileTextOutlined',
      visible: true,
      status: MenuStatus.ENABLED,
      sort: 3,
      type: MenuType.DIRECTORY,
      cache: false,
      affix: false,
      children: [
        {
          id: '3-1',
          parentId: '3',
          name: 'OrderList',
          path: '/order/list',
          title: '订单列表',
          icon: '',
          visible: true,
          status: MenuStatus.ENABLED,
          sort: 1,
          type: MenuType.MENU,
          component: 'sub_order/OrderList',
          cache: false,
          affix: false,
          children: [],
        },
      ],
    },
    {
      id: '4',
      parentId: null,
      name: 'DataAnalysis',
      path: '/dashboard/analysis',
      title: '数据分析',
      icon: 'BarChartOutlined',
      visible: true,
      status: MenuStatus.ENABLED,
      sort: 4,
      type: MenuType.MENU,
      component: 'sub_dashboard/Dashboard',
      cache: false,
      affix: false,
      children: [],
    },
  ]
}
