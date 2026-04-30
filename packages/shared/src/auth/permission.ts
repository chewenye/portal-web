// 权限指令

import type { Directive, DirectiveBinding } from 'vue'

/**
 * 权限检查函数
 */
let getPermissions: () => string[] = () => []

/**
 * 设置权限获取函数
 */
export function setPermissionGetter(fn: () => string[]): void {
  getPermissions = fn
}

/**
 * 权限指令
 * 使用方式: v-permission="'user:delete'" 或 v-permission="['user:edit', 'user:admin']"
 */
export const vPermission: Directive = {
  mounted(el: HTMLElement, binding: DirectiveBinding<string | string[]>) {
    const permissions = getPermissions()
    const value = binding.value

    if (!value) return

    const hasPermission = Array.isArray(value)
      ? value.some((p) => permissions.includes(p))
      : permissions.includes(value)

    if (!hasPermission) {
      el.parentNode?.removeChild(el)
    }
  },
}

/**
 * 角色检查函数
 */
let getRoles: () => string[] = () => []

/**
 * 设置角色获取函数
 */
export function setRoleGetter(fn: () => string[]): void {
  getRoles = fn
}

/**
 * 角色指令
 * 使用方式: v-role="'admin'" 或 v-role="['admin', 'manager']"
 */
export const vRole: Directive = {
  mounted(el: HTMLElement, binding: DirectiveBinding<string | string[]>) {
    const roles = getRoles()
    const value = binding.value

    if (!value) return

    const hasRole = Array.isArray(value)
      ? value.some((r) => roles.includes(r))
      : roles.includes(value)

    if (!hasRole) {
      el.parentNode?.removeChild(el)
    }
  },
}

/**
 * 安装权限指令
 */
export function setupPermissionDirectives(app: any, options: {
  getPermissions: () => string[]
  getRoles: () => string[]
}): void {
  setPermissionGetter(options.getPermissions)
  setRoleGetter(options.getRoles)

  app.directive('permission', vPermission)
  app.directive('role', vRole)
}
