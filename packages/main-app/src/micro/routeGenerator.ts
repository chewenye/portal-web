// 动态路由生成器 - 将菜单转换为路由配置

import type { Menu } from '@portal-web/shared/types/menu'
import { MenuType } from '@portal-web/shared/types/menu'
import { menuNameToI18nKey } from '@portal-web/shared/utils'
import type { RouteRecordRaw } from 'vue-router'

import { createRemoteAsyncComponent } from './loader'

/**
 * 菜单转路由配置
 * @param menus 菜单列表
 * @param parentPath 父路径
 * @returns 路由配置数组
 */
export function transformMenusToRoutes(menus: Menu[], parentPath = ''): RouteRecordRaw[] {
  const routes: RouteRecordRaw[] = []

  for (const menu of menus) {
    const fullPath = parentPath ? `${parentPath}${menu.path}` : menu.path

    const meta = {
      title: menu.title,
      titleKey: menu.name ? menuNameToI18nKey(menu.name) : undefined,
      icon: menu.icon,
      cache: menu.cache,
      affix: menu.affix,
      permissions: menu.permissions,
      hideMenu: !menu.visible,
      externalLink: menu.externalLink,
    }

    // 目录类型菜单 - 不加载组件，只作为路由容器
    if (menu.type === MenuType.DIRECTORY) {
      routes.push({
        path: menu.path,
        name: menu.name,
        meta,
        children: menu.children?.length
          ? transformMenusToRoutes(menu.children, fullPath)
          : undefined,
      } as RouteRecordRaw)
    }
    // 菜单类型 - 需要加载远程组件
    else if (menu.type === MenuType.MENU) {
      // 解析组件路径，格式: sub_user/UserList
      const [appName, compName] = menu.component?.split('/') || []

      if (!appName || !compName) {
        console.warn(`[RouteGenerator] Menu "${menu.name}" has invalid component: "${menu.component}"`)
      }

      routes.push({
        path: menu.path,
        name: menu.name,
        meta: {
          ...meta,
          remote: true,
          moduleName: appName,
          componentName: compName,
        },
        component: appName && compName ? createRemoteAsyncComponent(appName, compName) : undefined,
        children: menu.children?.length
          ? transformMenusToRoutes(menu.children, fullPath)
          : undefined,
      } as RouteRecordRaw)
    }
  }

  return routes
}

/**
 * 获取扁平路由列表
 * @param routes 路由配置
 * @returns 扁平化的路由列表
 */
export function flattenRoutes(routes: RouteRecordRaw[]): RouteRecordRaw[] {
  const result: RouteRecordRaw[] = []

  const flatten = (routeList: RouteRecordRaw[]) => {
    for (const route of routeList) {
      result.push(route)
      if (route.children?.length) {
        flatten(route.children)
      }
    }
  }

  flatten(routes)
  return result
}

/**
 * 过滤有组件的路由
 * @param routes 路由配置
 * @returns 有组件的路由列表
 */
export function filterRoutesWithComponent(routes: RouteRecordRaw[]): RouteRecordRaw[] {
  return routes.filter((route) => {
    // 目录类型可以有子路由但没有自己的组件
    if (route.children?.length) {
      return true
    }
    // 菜单类型必须有组件
    return !!route.component
  })
}

/**
 * 根据路径查找路由
 * @param routes 路由列表
 * @param path 路径
 * @returns 路由配置
 */
export function findRouteByPath(routes: RouteRecordRaw[], path: string): RouteRecordRaw | null {
  for (const route of routes) {
    if (route.path === path) {
      return route
    }
    if (route.children?.length) {
      const found = findRouteByPath(route.children, path)
      if (found) return found
    }
  }
  return null
}

/**
 * 获取所有路由名称
 * @param routes 路由列表
 * @returns 路由名称列表
 */
export function getAllRouteNames(routes: RouteRecordRaw[]): string[] {
  const names: string[] = []

  const traverse = (routeList: RouteRecordRaw[]) => {
    for (const route of routeList) {
      if (route.name) {
        names.push(route.name as string)
      }
      if (route.children?.length) {
        traverse(route.children)
      }
    }
  }

  traverse(routes)
  return names
}

/**
 * 根据路径查找菜单
 * @param menus 菜单列表
 * @param path 路径
 * @returns 菜单配置
 */
export function findMenuByPath(menus: Menu[], path: string): Menu | null {
  for (const menu of menus) {
    if (menu.path === path) {
      return menu
    }
    if (menu.children?.length) {
      const found = findMenuByPath(menu.children, path)
      if (found) return found
    }
  }
  return null
}
