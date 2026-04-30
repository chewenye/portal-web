// 订单相关类型

import type { PageParams } from './api'

/**
 * 订单状态
 */
export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'completed' | 'cancelled'

/**
 * 订单列表项
 */
export interface OrderItem {
  id: string
  orderNo: string
  customer: string
  amount: number
  status: OrderStatus
  address?: string
  createdAt: string
}

/**
 * 订单商品
 */
export interface OrderGoods {
  name: string
  price: number
  quantity: number
  subtotal: number
}

/**
 * 订单操作日志
 */
export interface OrderLog {
  type: 'success' | 'info' | 'warning' | 'error' | 'default'
  action: string
  operator: string
  time: string
}

/**
 * 订单详情
 */
export interface OrderDetail extends OrderItem {
  address: string
  updatedAt: string
  goods: OrderGoods[]
  logs: OrderLog[]
}

/**
 * 订单列表查询参数
 */
export interface OrderListParams extends PageParams {
  orderNo?: string
  status?: OrderStatus
}
