// 子应用路由配置

import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/user',
  },
  {
    path: '/user',
    name: 'UserList',
    component: () => import('@/views/user/UserList/index.vue'),
    meta: {
      title: '用户列表',
    },
  },
  {
    // 兼容主应用菜单路径 /user/list
    path: '/user/list',
    redirect: '/user',
  },
  {
    path: '/user/detail/:id',
    name: 'UserDetail',
    component: () => import('@/views/user/UserDetail/index.vue'),
    meta: {
      title: '用户详情',
    },
  },
  {
    path: '/user/role',
    name: 'RoleManage',
    component: () => import('@/views/role/RoleManage/index.vue'),
    meta: {
      title: '角色管理',
    },
  },
  {
    path: '/system/menu',
    name: 'MenuManage',
    component: () => import('@/views/system/menu/index.vue'),
    meta: {
      title: '菜单管理',
    },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
