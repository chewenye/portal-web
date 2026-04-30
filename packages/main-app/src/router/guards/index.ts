import { useAppStore } from '@portal-web/shared/store'
import type { Router } from 'vue-router'

import { scheduleRoutePrefetch } from '@/micro/prefetch'

import { checkAuth } from './auth'
import { checkPermission } from './permission'
import { handleRouteError, startProgress, stopProgress } from './progress'

export { resetRouteRegistration } from './auth'

export function setupRouterGuard(router: Router) {
  let firstNavigationDone = false
  const appStore = useAppStore()

  router.beforeEach(async (to, _from, next) => {
    startProgress()

    // 1. 认证 + 动态路由注册
    const authResult = await checkAuth(to, router)
    if (!authResult.proceed) {
      next(authResult.redirect!)
      return
    }

    // 2. 权限校验
    const permResult = checkPermission(to)
    if (!permResult.allowed) {
      next(permResult.redirect!)
      return
    }

    next()
  })

  router.afterEach((to) => {
    stopProgress()

    // 自动添加标签页（跳过无组件的目录路由）
    if (to.name && !to.meta?.hideTab && to.matched.some((r) => r.components?.default)) {
      appStore.addTab({
        name: String(to.name),
        path: to.fullPath,
        title: (to.meta?.title as string) || String(to.name),
        cache: to.meta?.cache !== false,
      })
    }

    // 首次导航完成后触发预加载
    if (!firstNavigationDone) {
      firstNavigationDone = true
      scheduleRoutePrefetch()
    }
  })

  router.onError((error) => {
    handleRouteError(error)
  })
}
