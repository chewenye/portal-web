/**
 * 订单 API
 */

import { get, post, put, del } from '@portal-web/shared'
import type { PageResult } from '@portal-web/shared/types/api'
import type { OrderDetail, OrderItem, OrderListParams, OrderStatus } from '@portal-web/shared/types/order'

import type { OrderFormData } from '@/views/OrderList/types'

// 注意: 不要添加 '/api' 前缀，axios baseURL 已包含 '/api'
const API_PREFIX = '/orders'

export async function getOrderList(params?: OrderListParams): Promise<PageResult<OrderItem>> {
  return get<PageResult<OrderItem>>(API_PREFIX, params)
}

export async function getOrderDetail(id: string): Promise<OrderDetail> {
  return get<OrderDetail>(`${API_PREFIX}/${id}`)
}

export async function createOrder(data: OrderFormData): Promise<OrderDetail> {
  return post<OrderDetail>(API_PREFIX, data)
}

export async function updateOrder(id: string, data: Partial<OrderFormData>): Promise<OrderDetail> {
  return put<OrderDetail>(`${API_PREFIX}/${id}`, data)
}

export async function deleteOrder(id: string): Promise<void> {
  return del<void>(`${API_PREFIX}/${id}`)
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<OrderDetail> {
  return put<OrderDetail>(`${API_PREFIX}/${id}/status`, { status })
}
