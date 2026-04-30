// 浏览器端 Mock Service Worker

import { setupWorker } from 'msw/browser'

import { authHandlers } from './handlers/auth'
import { menuHandlers } from './handlers/menu'
import { orderHandlers } from './handlers/order'
import { roleHandlers } from './handlers/role'
import { userHandlers } from './handlers/user'

const handlers = [...authHandlers, ...userHandlers, ...menuHandlers, ...orderHandlers, ...roleHandlers]

export const worker = setupWorker(...handlers)

// 启动浏览器 Mock 服务的辅助函数
export async function startMockService(options?: {
  onUnhandledRequest?: 'bypass' | 'warn' | 'error'
}) {
  await worker.start({
    onUnhandledRequest: options?.onUnhandledRequest ?? 'bypass',
    serviceWorker: {
      url: '/mockServiceWorker.js',
    },
  })
  console.log('🔶 Mock Service Worker started')
}
