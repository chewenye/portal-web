import type { OrderItem, OrderStatus } from '@portal-web/shared/types/order'

export interface OrderFormData {
  id?: string
  orderNo?: string
  customer: string
  amount: number
  status: OrderStatus
  address: string
}

export const DEFAULT_ORDER_FORM: OrderFormData = {
  customer: '',
  amount: 0,
  status: 'pending',
  address: '',
}

export function orderToFormData(item: OrderItem): OrderFormData {
  return {
    id: item.id,
    orderNo: item.orderNo,
    customer: item.customer,
    amount: item.amount,
    status: item.status,
    address: item.address ?? '',
  }
}
