import { clearToken, getToken } from '@portal-web/shared/auth'
import { APP_NAME, DEFAULT_ROUTE, LOGIN_ROUTE, WHITE_LIST } from '@portal-web/shared/constants'
import { useMenuStore, useUserStore } from '@portal-web/shared/store'
import type { RouteLocationNormalized, RouteLocationRaw, Router } from 'vue-router'

import { useI18nGlobal } from '@/i18n'
import Layout from '@/layouts/default/index.vue'
import { transformMenusToRoutes } from '@/micro/routeGenerator'

const DYNAMIC_ROOT_ROUTE_NAME = 'DynamicRoot'
const CATCH_ALL_ROUTE_NAME = 'CatchAll'
let isRoutesRegistered = false

export function resetRouteRegistration(router?: Router): void {
  if (router && isRoutesRegistered) {
    try {
      router.removeRoute(DYNAMIC_ROOT_ROUTE_NAME)
      router.removeRoute(CATCH_ALL_ROUTE_NAME)
    } catch {
      // 路由可能不存在，忽略
    }
  }
  isRoutesRegistered = false
}

interface AuthResult {
  proceed: boolean
  redirect?: RouteLocationRaw
}

export async function checkAuth(to: RouteLocationNormalized, router: Router): Promise<AuthResult> {
  // 设置页面标题
  const i18n = useI18nGlobal()
  const titleKey = to.meta?.titleKey
  const rawTitle = to.meta?.title as string | undefined
  const title = (i18n && titleKey && i18n.te(titleKey)) ? i18n.t(titleKey) : rawTitle
  document.title = title ? `${title} - ${APP_NAME}` : APP_NAME

  // 1. 白名单直接放行
  if (WHITE_LIST.includes(to.path)) {
    return { proceed: true }
  }

  // 2. 未登录跳转登录页
  if (!getToken()) {
    return { proceed: false, redirect: { path: LOGIN_ROUTE, query: { redirect: to.fullPath } } }
  }

  // 3. 获取用户信息
  const userStore = useUserStore()
  if (!userStore.userInfo) {
    try {
      await userStore.getUserInfo()
    } catch (error) {
      console.error('获取用户信息失败:', error)
      userStore.resetState()
      clearToken()
      resetRouteRegistration(router)
      return { proceed: false, redirect: { path: LOGIN_ROUTE, query: { redirect: to.fullPath } } }
    }
  }

  // 4. 加载菜单并注册动态路由（仅首次）
  if (!isRoutesRegistered) {
    const menuStore = useMenuStore()

    try {
      await menuStore.loadUserMenus()
    } catch (error) {
      console.error('加载菜单失败:', error)
    }

    if (menuStore.menuList.length > 0) {
      const dynamicRoutes = transformMenusToRoutes(menuStore.menuList)

      // 注册根路由
      router.addRoute({
        path: '/',
        name: DYNAMIC_ROOT_ROUTE_NAME,
        component: Layout,
        redirect: DEFAULT_ROUTE,
        children: dynamicRoutes,
      })

      // 注册 404 兜底路由（必须在最后）
      router.addRoute({
        path: '/:pathMatch(.*)*',
        name: CATCH_ALL_ROUTE_NAME,
        component: () => import('@/views/error/404.vue'),
        meta: { title: '页面不存在', titleKey: 'layout.route.notFound', hideMenu: true, hideTab: true },
      })

      isRoutesRegistered = true
      return { proceed: false, redirect: { path: to.fullPath, replace: true } }
    } else {
      if (to.path !== DEFAULT_ROUTE) {
        return { proceed: false, redirect: { path: DEFAULT_ROUTE, replace: true } }
      }
      return { proceed: true }
    }
  }

  return { proceed: true }
}
