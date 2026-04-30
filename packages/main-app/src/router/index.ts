// 路由配置

import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

// 静态路由
// 注意: path '/' 的动态路由（Layout + 子路由）由 guard.ts 在登录后注册，
// 静态路由中不定义 '/' 路由，避免冲突导致匹配混乱
export const constantRoutes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: {
      title: '登录',
      titleKey: 'layout.route.login',
      hideMenu: true,
      hideTab: true,
    },
  },
  {
    path: '/redirect/:path(.*)',
    name: 'Redirect',
    component: () => import('@/views/redirect/index.vue'),
    meta: {
      title: '重定向',
      titleKey: 'layout.route.redirect',
      hideMenu: true,
      hideTab: true,
    },
  },
  {
    path: '/403',
    name: '403',
    component: () => import('@/views/error/403.vue'),
    meta: {
      title: '无权限',
      titleKey: 'layout.route.forbidden',
      hideMenu: true,
      hideTab: true,
    },
  },
  {
    path: '/404',
    name: '404',
    component: () => import('@/views/error/404.vue'),
    meta: {
      title: '页面不存在',
      titleKey: 'layout.route.notFound',
      hideMenu: true,
      hideTab: true,
    },
  },
  {
    path: '/500',
    name: '500',
    component: () => import('@/views/error/500.vue'),
    meta: {
      title: '服务器错误',
      titleKey: 'layout.route.serverError',
      hideMenu: true,
      hideTab: true,
    },
  },
]

// 创建路由实例
const router = createRouter({
  history: createWebHistory(),
  routes: constantRoutes,
  scrollBehavior: () => ({ left: 0, top: 0 }),
})

export default router
