// 认证相关 Mock

import { http, HttpResponse, delay } from 'msw'

import { SUCCESS_CODE } from '../utils/constants'

const API_BASE = '/api'

// 模拟用户数据
const users = [
  { id: '1', username: 'admin', password: '123456', nickname: '管理员', email: 'admin@example.com' },
  { id: '2', username: 'user', password: '123456', nickname: '普通用户', email: 'user@example.com' },
]

// Token 存储
const tokens = new Map<string, { userId: string; expiresAt: number }>()

export const authHandlers = [
  // 登录
  http.post(`${API_BASE}/auth/login`, async ({ request }) => {
    await delay(500)

    const body = await request.json() as { username: string; password: string }
    const user = users.find((u) => u.username === body.username && u.password === body.password)

    if (!user) {
      return HttpResponse.json(
        { code: 401, message: '用户名或密码错误', data: null },
        { status: 401 },
      )
    }

    const token = `mock-token-${Date.now()}`
    const refreshToken = `mock-refresh-${Date.now()}`

    tokens.set(token, { userId: user.id, expiresAt: Date.now() + 3600000 })

    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: {
        token,
        refreshToken,
        expiresIn: 3600,
        user: {
          id: user.id,
          username: user.username,
          nickname: user.nickname,
          email: user.email,
          avatar: null,
          status: 1,
          roles: [{ id: '1', name: '管理员', code: 'admin' }],
          permissions: ['*'],
        },
      },
      timestamp: Date.now(),
    })
  }),

  // 登出
  http.post(`${API_BASE}/auth/logout`, async () => {
    await delay(200)
    return HttpResponse.json({ code: SUCCESS_CODE, message: 'success', data: null, timestamp: Date.now() })
  }),

  // 刷新 Token
  http.post(`${API_BASE}/auth/refresh`, async ({ request }) => {
    await delay(300)

    const body = await request.json() as { refreshToken: string }
    const newToken = `mock-token-${Date.now()}`

    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: {
        token: newToken,
        refreshToken: body.refreshToken,
        expiresIn: 3600,
      },
      timestamp: Date.now(),
    })
  }),
]
