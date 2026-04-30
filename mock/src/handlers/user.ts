// 用户相关 Mock

import { delay, http, HttpResponse } from 'msw'

import { getRoles } from '../data/roles'
import { SUCCESS_CODE } from '../utils/constants'

const API_BASE = '/api'

const users = [
  {
    id: '1',
    username: 'admin',
    nickname: '管理员',
    email: 'admin@example.com',
    phone: '13800138000',
    status: 1,
    deptId: '1',
    deptName: '技术部',
    createdAt: '2026-01-01',
    roles: ['1'],
  },
  {
    id: '2',
    username: 'zhangsan',
    nickname: '张三',
    email: 'zhangsan@example.com',
    phone: '13800138001',
    status: 1,
    deptId: '2',
    deptName: '销售部',
    createdAt: '2026-01-02',
    roles: ['2'],
  },
  {
    id: '3',
    username: 'lisi',
    nickname: '李四',
    email: 'lisi@example.com',
    phone: '13800138002',
    status: 0,
    deptId: '3',
    deptName: '市场部',
    createdAt: '2026-01-03',
    roles: ['2'],
  },
]

export const userHandlers = [
  // 获取当前用户信息
  http.get(`${API_BASE}/user/info`, async () => {
    await delay(300)
    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: users[0],
      timestamp: Date.now(),
    })
  }),

  // 获取用户列表
  http.get(`${API_BASE}/users`, async ({ request }) => {
    await delay(400)
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '1')
    const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
    const username = url.searchParams.get('username')
    const status = url.searchParams.get('status')

    let filtered = [...users]
    if (username) {
      filtered = filtered.filter((u) => u.username.includes(username))
    }
    if (status !== null && status !== '') {
      const statusCode = parseInt(status, 10)
      if (!isNaN(statusCode)) {
        filtered = filtered.filter((u) => u.status === statusCode)
      }
    }

    const total = filtered.length
    const start = (page - 1) * pageSize
    const list = filtered.slice(start, start + pageSize)

    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: {
        list,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
      timestamp: Date.now(),
    })
  }),

  // 获取用户详情
  http.get(`${API_BASE}/users/:id`, async ({ params }) => {
    await delay(300)
    const user = users.find((u) => u.id === params.id)
    if (!user) {
      return HttpResponse.json({ code: 404, message: '用户不存在', data: null }, { status: 404 })
    }
    const allRoles = getRoles()
    const roleInfos = user.roles
      .map((roleId) => allRoles.find((r) => r.id === roleId))
      .filter((r): r is (typeof allRoles)[number] => r !== undefined)
      .map(({ id, name, code, permissions }) => ({ id, name, code, permissions }))
    const { roles: _roleIds, ...rest } = user
    const permissions = roleInfos.flatMap((r) => r.permissions ?? [])
    return HttpResponse.json({ code: SUCCESS_CODE, message: 'success', data: { ...rest, roles: roleInfos, permissions }, timestamp: Date.now() })
  }),

  // 创建用户
  http.post(`${API_BASE}/users`, async ({ request }) => {
    await delay(500)
    const body = (await request.json()) as Record<string, unknown>
    const { roleIds, ...rest } = body
    const newUser = { id: String(users.length + 1), ...rest, roles: (roleIds as string[]) ?? [], createdAt: new Date().toISOString() } as (typeof users)[number]
    users.push(newUser)
    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: newUser,
      timestamp: Date.now(),
    })
  }),

  // 更新用户
  http.put(`${API_BASE}/users/:id`, async ({ params, request }) => {
    await delay(500)
    const index = users.findIndex((u) => u.id === params.id)
    if (index === -1) {
      return HttpResponse.json({ code: 404, message: '用户不存在', data: null }, { status: 404 })
    }
    const body = (await request.json()) as Record<string, unknown>
    const { roleIds, ...rest } = body
    users[index] = { ...users[index], ...rest, roles: (roleIds as string[]) ?? users[index].roles }
    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: users[index],
      timestamp: Date.now(),
    })
  }),

  // 删除用户
  http.delete(`${API_BASE}/users/:id`, async ({ params }) => {
    await delay(300)
    const index = users.findIndex((u) => u.id === params.id)
    if (index === -1) {
      return HttpResponse.json({ code: 404, message: '用户不存在', data: null }, { status: 404 })
    }
    users.splice(index, 1)
    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: null,
      timestamp: Date.now(),
    })
  }),
]
