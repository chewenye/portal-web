// Vitest 测试环境 Setup
// 用于集成 MSW Mock 服务

import { afterAll, afterEach, beforeAll } from 'vitest'

import { server } from '@portal-web/mock'

// 在所有测试之前启动 Mock Server
beforeAll(() => {
  server.listen({
    onUnhandledRequest: 'warn',
  })
})

// 每个测试后重置 handlers
afterEach(() => {
  server.resetHandlers()
})

// 所有测试结束后关闭 Mock Server
afterAll(() => {
  server.close()
})
