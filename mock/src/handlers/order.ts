// 订单相关 Mock

import { delay, http, HttpResponse } from 'msw'

import { getOrders } from '../data/orders'
import { SUCCESS_CODE } from '../utils/constants'

const API_BASE = '/api'

export const orderHandlers = [
  // 获取订单列表
  http.get(`${API_BASE}/orders`, async ({ request }) => {
    await delay(400)
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '1')
    const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
    const orderNo = url.searchParams.get('orderNo')
    const status = url.searchParams.get('status')

    let filtered = [...getOrders()]
    if (orderNo) {
      filtered = filtered.filter((o) => o.orderNo.includes(orderNo))
    }
    if (status) {
      filtered = filtered.filter((o) => o.status === status)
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

  // 获取订单详情
  http.get(`${API_BASE}/orders/:id`, async ({ params }) => {
    await delay(300)
    const order = getOrders().find((o) => o.id === params.id)
    if (!order) {
      return HttpResponse.json({ code: 404, message: '订单不存在', data: null }, { status: 404 })
    }
    return HttpResponse.json({ code: SUCCESS_CODE, message: 'success', data: order, timestamp: Date.now() })
  }),

  // 创建订单
  http.post(`${API_BASE}/orders`, async ({ request }) => {
    await delay(500)
    const body = (await request.json()) as Record<string, unknown>
    const orders = getOrders()
    const newOrder = {
      id: String(orders.length + 1),
      orderNo: `ORD-2026-${String(orders.length + 1).padStart(3, '0')}`,
      customer: (body.customer as string) ?? '',
      amount: (body.amount as number) ?? 0,
      status: (body.status as string) ?? 'pending',
      address: (body.address as string) ?? '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      goods: [],
      logs: [{ type: 'default' as const, action: '订单创建', operator: '用户', time: new Date().toISOString() }],
    }
    orders.push(newOrder)
    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: newOrder,
      timestamp: Date.now(),
    })
  }),

  // 更新订单
  http.put(`${API_BASE}/orders/:id`, async ({ params, request }) => {
    await delay(500)
    const orders = getOrders()
    const index = orders.findIndex((o) => o.id === params.id)
    if (index === -1) {
      return HttpResponse.json({ code: 404, message: '订单不存在', data: null }, { status: 404 })
    }
    const body = (await request.json()) as Record<string, unknown>
    orders[index] = { ...orders[index], ...body, updatedAt: new Date().toISOString() }
    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: orders[index],
      timestamp: Date.now(),
    })
  }),

  // 删除订单
  http.delete(`${API_BASE}/orders/:id`, async ({ params }) => {
    await delay(300)
    const orders = getOrders()
    const index = orders.findIndex((o) => o.id === params.id)
    if (index === -1) {
      return HttpResponse.json({ code: 404, message: '订单不存在', data: null }, { status: 404 })
    }
    orders.splice(index, 1)
    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: null,
      timestamp: Date.now(),
    })
  }),

  // 更新订单状态（状态流转）
  http.put(`${API_BASE}/orders/:id/status`, async ({ params, request }) => {
    await delay(300)
    const orders = getOrders()
    const index = orders.findIndex((o) => o.id === params.id)
    if (index === -1) {
      return HttpResponse.json({ code: 404, message: '订单不存在', data: null }, { status: 404 })
    }
    const body = (await request.json()) as { status: string }
    const currentStatus = orders[index].status
    const newStatus = body.status

    // 合法状态流转校验
    const validTransitions: Record<string, string[]> = {
      pending: ['paid', 'cancelled'],
      paid: ['shipped', 'cancelled'],
      shipped: ['completed'],
      completed: [],
      cancelled: [],
    }
    const allowed = validTransitions[currentStatus]
    if (!allowed || !allowed.includes(newStatus)) {
      return HttpResponse.json(
        { code: 400, message: `不允许从 ${currentStatus} 转换到 ${newStatus}`, data: null },
        { status: 400 },
      )
    }

    orders[index] = {
      ...orders[index],
      status: newStatus,
      updatedAt: new Date().toISOString(),
    }
    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: orders[index],
      timestamp: Date.now(),
    })
  }),
]
