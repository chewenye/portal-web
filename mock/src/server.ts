// Mock HTTP 服务器 - Express 实现
// 复用 handlers/ 中的 MSW handler，避免数据/路由重复
// @ts-ignore - CJS 模块
import { requireNumberEnv } from '@portal-web/shared/config/env.cjs'
import cors from 'cors'
import express from 'express'

import { authHandlers } from './handlers/auth'
import { menuHandlers } from './handlers/menu'
import { orderHandlers } from './handlers/order'
import { roleHandlers } from './handlers/role'
import { userHandlers } from './handlers/user'
import { registerMswHandlers } from './utils/msw-to-express'

// 获取端口配置 (严格验证，不存在则抛出错误)
const PORT = requireNumberEnv('MOCK_PORT')

const app = express()

// 中间件
app.use(cors())
app.use(express.json())

// 将所有 MSW handler 注册为 Express 路由
const allHandlers = [...authHandlers, ...userHandlers, ...menuHandlers, ...orderHandlers, ...roleHandlers]
registerMswHandlers(app, allHandlers)

// 错误处理
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Mock Server Error:', err)
  res.status(500).json({ code: 500, message: err.message, data: null })
})

// 启动服务器
app.listen(PORT, () => {
  console.log(`🔶 Mock Server running at http://localhost:${PORT}`)
  console.log(`   API Base: http://localhost:${PORT}/api`)
  console.log(`   Registered ${allHandlers.length} routes from MSW handlers`)
})
