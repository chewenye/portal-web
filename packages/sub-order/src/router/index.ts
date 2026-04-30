import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/order',
  },
  {
    path: '/order',
    name: 'OrderList',
    component: () => import('@/views/OrderList/index.vue'),
    meta: { title: '订单列表' },
  },
  {
    // 兼容主应用菜单路径 /order/list
    path: '/order/list',
    redirect: '/order',
  },
  {
    path: '/order/detail/:id',
    name: 'OrderDetail',
    component: () => import('@/views/OrderDetail/index.vue'),
    meta: { title: '订单详情' },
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
