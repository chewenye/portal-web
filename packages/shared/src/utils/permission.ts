// 权限工具函数

import type { Menu } from '../types/menu'

/**
 * 检查是否有权限
 */
export function hasPermission(
  permissions: string[],
  permission: string | string[],
): boolean {
  // 超级管理员拥有所有权限
  if (permissions.includes('*')) {
    return true
  }

  if (Array.isArray(permission)) {
    return permission.some((p) => permissions.includes(p))
  }

  return permissions.includes(permission)
}

/**
 * 检查是否有任一权限
 */
export function hasAnyPermission(
  permissions: string[],
  requiredPermissions: string[],
): boolean {
  if (permissions.includes('*')) {
    return true
  }
  return requiredPermissions.some((p) => permissions.includes(p))
}

/**
 * 检查是否有所有权限
 */
export function hasAllPermissions(
  permissions: string[],
  requiredPermissions: string[],
): boolean {
  if (permissions.includes('*')) {
    return true
  }
  return requiredPermissions.every((p) => permissions.includes(p))
}

/**
 * 根据权限过滤菜单
 */
export function filterMenusByPermission(
  menus: Menu[],
  permissions: string[],
): Menu[] {
  // 超级管理员拥有所有权限
  if (permissions.includes('*')) {
    return menus
  }

  return menus
    .filter((menu) => {
      // 无权限要求的菜单保留
      if (!menu.permissions?.length) return true
      // 检查是否有任一权限
      return menu.permissions.some((p) => permissions.includes(p))
    })
    .map((menu) => ({
      ...menu,
      children: menu.children
        ? filterMenusByPermission(menu.children, permissions)
        : [],
    }))
}

/**
 * 权限字符串匹配
 */
export function matchPermission(
  userPermission: string,
  requiredPermission: string,
): boolean {
  // 完全匹配
  if (userPermission === requiredPermission) {
    return true
  }

  // 通配符匹配
  if (userPermission.endsWith(':*')) {
    const prefix = userPermission.slice(0, -2)
    return requiredPermission.startsWith(prefix + ':')
  }

  return false
}

/**
 * 从路由元信息获取权限
 */
export function getRoutePermission(meta: any): string[] {
  if (!meta?.permissions) return []
  return Array.isArray(meta.permissions) ? meta.permissions : [meta.permissions]
}
