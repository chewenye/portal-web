// Mock 服务入口

import { setupServer } from 'msw/node'

import { authHandlers } from './handlers/auth.js'
import { menuHandlers } from './handlers/menu.js'
import { orderHandlers } from './handlers/order.js'
import { roleHandlers } from './handlers/role.js'
import { userHandlers } from './handlers/user.js'

// 合并所有 handlers
const handlers = [...authHandlers, ...userHandlers, ...menuHandlers, ...orderHandlers, ...roleHandlers]

// 创建 server
export const server = setupServer(...handlers)

// 启动 Mock 服务 (仅 Node.js 环境)
// 注意：此文件用于 Vitest/Node.js 环境，浏览器环境使用 browser.ts
export function startServer() {
  server.listen({
    onUnhandledRequest: 'warn',
  })
  console.log('🔶 Mock Server started')
}

export { handlers }

// 直接运行时自动启动
startServer()
