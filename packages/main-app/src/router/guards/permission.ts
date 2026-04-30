import { useUserStore } from '@portal-web/shared/store'
import type {} from '@portal-web/shared/types/router'
import type { RouteLocationNormalized } from 'vue-router'

interface PermissionResult {
  allowed: boolean
  redirect?: string
}

export function checkPermission(to: RouteLocationNormalized): PermissionResult {
  const requiredPermissions = to.meta?.permissions
  if (!requiredPermissions?.length) {
    return { allowed: true }
  }

  const userStore = useUserStore()
  const hasPermission = requiredPermissions.some((p) => userStore.hasPermission(p))

  if (!hasPermission) {
    return { allowed: false, redirect: '/403' }
  }

  return { allowed: true }
}
