import type { OrderStatus } from '@portal-web/shared/types/order'

export function getStatusColor(status: OrderStatus): string {
  const map: Record<OrderStatus, string> = {
    pending: 'warning',
    paid: 'processing',
    shipped: 'blue',
    completed: 'success',
    cancelled: 'error',
  }
  return map[status]
}

export function formatAmount(amount: number): string {
  return amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })
}
