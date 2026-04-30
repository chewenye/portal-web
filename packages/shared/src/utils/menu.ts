// 菜单工具函数

import type { RouteRecordRaw } from 'vue-router'

import type { Menu, MenuApiItem, AppRouteMeta } from '../types/menu'
import { MenuStatus, MenuType } from '../types/menu'

/**
 * 扁平菜单转树形
 */
export function flatToTree(items: Menu[]): Menu[] {
  const map = new Map<string, Menu>()
  const roots: Menu[] = []

  // 先建立映射
  items.forEach((item) => {
    map.set(item.id, { ...item, children: [] })
  })

  // 构建树
  items.forEach((item) => {
    const node = map.get(item.id)!
    if (item.parentId === null || item.parentId === '0') {
      roots.push(node)
    } else {
      const parent = map.get(item.parentId)
      if (parent) {
        parent.children = parent.children || []
        parent.children.push(node)
      }
    }
  })

  // 按 sort 排序
  const sortChildren = (nodes: Menu[]) => {
    nodes.sort((a, b) => a.sort - b.sort)
    nodes.forEach((node) => {
      if (node.children?.length) {
        sortChildren(node.children)
      }
    })
  }
  sortChildren(roots)

  return roots
}

/**
 * 转换后端数据格式
 */
export function transformApiMenus(items: MenuApiItem[]): Menu[] {
  return items.map((item) => ({
    id: item.id,
    parentId: item.parentId,
    name: item.name,
    path: item.path,
    title: item.title,
    icon: item.icon,
    component: item.component,
    redirect: item.redirect,
    sort: item.sort,
    type: item.type as MenuType,
    visible: item.visible === 1,
    status: item.status === 1 ? MenuStatus.ENABLED : MenuStatus.DISABLED,
    externalLink: item.externalLink,
    cache: item.cache === 1,
    affix: item.affix === 1,
    // 兼容 string 和 string[] 两种格式
    permissions: Array.isArray(item.permissions)
      ? item.permissions
      : (item.permissions ? item.permissions.split(',').filter(Boolean) : []),
  }))
}

/**
 * 菜单转路由
 */
export function transformMenuToRoutes(menus: Menu[]): RouteRecordRaw[] {
  return menus.map((menu) => {
    const meta: AppRouteMeta = {
      title: menu.title,
      icon: menu.icon,
      cache: menu.cache,
      affix: menu.affix,
      permissions: menu.permissions,
      hideMenu: !menu.visible,
    }

    if (menu.externalLink) {
      meta.externalLink = menu.externalLink
    }

    const route = {
      path: menu.path,
      name: menu.name,
      meta,
      ...(menu.redirect ? { redirect: menu.redirect } : {}),
      ...(menu.children?.length ? { children: transformMenuToRoutes(menu.children) } : {}),
    } as RouteRecordRaw

    return route
  })
}

/**
 * 过滤隐藏菜单
 */
export function filterHiddenMenus(menus: Menu[]): Menu[] {
  return menus
    .filter((menu) => menu.visible)
    .map((menu) => ({
      ...menu,
      children: menu.children ? filterHiddenMenus(menu.children) : [],
    }))
}

/**
 * 查找菜单父级 ID
 */
export function findParentIds(
  menus: Menu[],
  targetName: string,
  parents: string[] = [],
): string[] {
  for (const menu of menus) {
    if (menu.name === targetName) {
      return parents
    }
    if (menu.children?.length) {
      const found = findParentIds(menu.children, targetName, [...parents, menu.id])
      if (found.length) return found
    }
  }
  return []
}

/**
 * 获取所有菜单名称
 */
export function getAllMenuNames(menus: Menu[]): string[] {
  const names: string[] = []
  const traverse = (items: Menu[]) => {
    items.forEach((item) => {
      if (item.name) {
        names.push(item.name)
      }
      if (item.children?.length) {
        traverse(item.children)
      }
    })
  }
  traverse(menus)
  return names
}

/**
 * 获取缓存菜单名称
 */
export function getCacheMenuNames(menus: Menu[]): string[] {
  const names: string[] = []
  const traverse = (items: Menu[]) => {
    items.forEach((item) => {
      if (item.cache && item.name) {
        names.push(item.name)
      }
      if (item.children?.length) {
        traverse(item.children)
      }
    })
  }
  traverse(menus)
  return names
}

/**
 * 根据路径查找菜单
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
