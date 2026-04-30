const orders = [
  {
    id: '1',
    orderNo: 'ORD-2026-001',
    customer: '张三',
    amount: 1200.0,
    status: 'completed',
    address: '北京市朝阳区xxx街道',
    createdAt: '2026-01-01 10:00',
    updatedAt: '2026-01-03 15:30',
    goods: [
      { name: '商品A', price: 200, quantity: 3, subtotal: 600 },
      { name: '商品B', price: 300, quantity: 2, subtotal: 600 },
    ],
    logs: [
      { type: 'success', action: '订单完成', operator: '系统', time: '2026-01-03 15:30:00' },
      { type: 'info', action: '订单发货', operator: '管理员', time: '2026-01-02 10:00:00' },
      { type: 'info', action: '订单支付', operator: '用户', time: '2026-01-01 10:05:00' },
      { type: 'default', action: '订单创建', operator: '用户', time: '2026-01-01 10:00:00' },
    ],
  },
  {
    id: '2',
    orderNo: 'ORD-2026-002',
    customer: '李四',
    amount: 800.0,
    status: 'shipped',
    address: '上海市浦东新区xxx路',
    createdAt: '2026-01-02 14:30',
    updatedAt: '2026-01-02 14:30',
    goods: [{ name: '商品C', price: 400, quantity: 2, subtotal: 800 }],
    logs: [
      { type: 'info', action: '订单发货', operator: '管理员', time: '2026-01-02 16:00:00' },
      { type: 'info', action: '订单支付', operator: '用户', time: '2026-01-02 14:35:00' },
      { type: 'default', action: '订单创建', operator: '用户', time: '2026-01-02 14:30:00' },
    ],
  },
  {
    id: '3',
    orderNo: 'ORD-2026-003',
    customer: '王五',
    amount: 2500.0,
    status: 'pending',
    address: '广州市天河区xxx大道',
    createdAt: '2026-01-03 09:15',
    updatedAt: '2026-01-03 09:15',
    goods: [{ name: '商品D', price: 500, quantity: 5, subtotal: 2500 }],
    logs: [
      { type: 'default', action: '订单创建', operator: '用户', time: '2026-01-03 09:15:00' },
    ],
  },
  {
    id: '4',
    orderNo: 'ORD-2026-004',
    customer: '赵六',
    amount: 3600.0,
    status: 'paid',
    address: '深圳市南山区xxx路',
    createdAt: '2026-01-04 11:20',
    updatedAt: '2026-01-04 11:25',
    goods: [
      { name: '商品E', price: 1800, quantity: 2, subtotal: 3600 },
    ],
    logs: [
      { type: 'info', action: '订单支付', operator: '用户', time: '2026-01-04 11:25:00' },
      { type: 'default', action: '订单创建', operator: '用户', time: '2026-01-04 11:20:00' },
    ],
  },
  {
    id: '5',
    orderNo: 'ORD-2026-005',
    customer: '孙七',
    amount: 980.0,
    status: 'cancelled',
    address: '成都市武侯区xxx街',
    createdAt: '2026-01-05 16:00',
    updatedAt: '2026-01-05 16:30',
    goods: [{ name: '商品F', price: 980, quantity: 1, subtotal: 980 }],
    logs: [
      { type: 'warning', action: '订单取消', operator: '用户', time: '2026-01-05 16:30:00' },
      { type: 'default', action: '订单创建', operator: '用户', time: '2026-01-05 16:00:00' },
    ],
  },
]

export function getOrders() {
  return orders
}
