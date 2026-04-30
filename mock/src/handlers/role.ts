// 角色相关 Mock

import { delay, http, HttpResponse } from 'msw'

import { getRoles } from '../data/roles'
import { SUCCESS_CODE } from '../utils/constants'

const API_BASE = '/api'

export const roleHandlers = [
  // 获取角色列表
  http.get(`${API_BASE}/roles`, async ({ request }) => {
    await delay(400)
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '1')
    const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
    const name = url.searchParams.get('name')
    const code = url.searchParams.get('code')
    const status = url.searchParams.get('status')

    let filtered = [...getRoles()]
    if (name) {
      filtered = filtered.filter((r) => r.name.includes(name))
    }
    if (code) {
      filtered = filtered.filter((r) => r.code.includes(code))
    }
    if (status !== null && status !== '') {
      filtered = filtered.filter((r) => r.status === Number(status))
    }

    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: {
        list: filtered,
        total: filtered.length,
        page,
        pageSize,
        totalPages: Math.ceil(filtered.length / pageSize),
      },
      timestamp: Date.now(),
    })
  }),

  // 获取角色详情
  http.get(`${API_BASE}/roles/:id`, async ({ params }) => {
    await delay(300)
    const role = getRoles().find((r) => r.id === params.id)
    if (!role) {
      return HttpResponse.json({ code: 404, message: '角色不存在', data: null }, { status: 404 })
    }
    return HttpResponse.json({ code: SUCCESS_CODE, message: 'success', data: role, timestamp: Date.now() })
  }),

  // 创建角色
  http.post(`${API_BASE}/roles`, async ({ request }) => {
    await delay(500)
    const body = (await request.json()) as Record<string, unknown>
    const roles = getRoles()
    const newRole = {
      id: String(roles.length + 1),
      name: (body.name as string) ?? '',
      code: (body.code as string) ?? '',
      description: (body.description as string) ?? '',
      status: (body.status as number) ?? 1,
      permissions: [] as string[],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    roles.push(newRole)
    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: newRole,
      timestamp: Date.now(),
    })
  }),

  // 更新角色
  http.put(`${API_BASE}/roles/:id`, async ({ params, request }) => {
    await delay(500)
    const roles = getRoles()
    const index = roles.findIndex((r) => r.id === params.id)
    if (index === -1) {
      return HttpResponse.json({ code: 404, message: '角色不存在', data: null }, { status: 404 })
    }
    const body = (await request.json()) as Record<string, unknown>
    roles[index] = { ...roles[index], ...body, updatedAt: new Date().toISOString() }
    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: roles[index],
      timestamp: Date.now(),
    })
  }),

  // 删除角色
  http.delete(`${API_BASE}/roles/:id`, async ({ params }) => {
    await delay(300)
    const roles = getRoles()
    const index = roles.findIndex((r) => r.id === params.id)
    if (index === -1) {
      return HttpResponse.json({ code: 404, message: '角色不存在', data: null }, { status: 404 })
    }
    roles.splice(index, 1)
    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: null,
      timestamp: Date.now(),
    })
  }),

  // 更新角色权限
  http.put(`${API_BASE}/roles/:id/permissions`, async ({ params, request }) => {
    await delay(500)
    const roles = getRoles()
    const role = roles.find((r) => r.id === params.id)
    if (!role) {
      return HttpResponse.json({ code: 404, message: '角色不存在', data: null }, { status: 404 })
    }
    const body = (await request.json()) as { permissions: string[] }
    role.permissions = body.permissions
    role.updatedAt = new Date().toISOString()
    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: role,
      timestamp: Date.now(),
    })
  }),
]
