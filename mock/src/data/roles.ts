// 角色模拟数据

const roles = [
  {
    id: '1',
    name: '超级管理员',
    code: 'admin',
    description: '拥有所有权限',
    status: 1,
    permissions: ['*'],
    createdAt: '2026-01-01 00:00:00',
    updatedAt: '2026-01-01 00:00:00',
  },
  {
    id: '2',
    name: '普通用户',
    code: 'user',
    description: '普通用户权限',
    status: 1,
    permissions: ['user:view', 'order:view', 'dashboard:view'],
    createdAt: '2026-01-02 00:00:00',
    updatedAt: '2026-01-02 00:00:00',
  },
  {
    id: '3',
    name: '访客',
    code: 'guest',
    description: '只读权限',
    status: 1,
    permissions: ['dashboard:view'],
    createdAt: '2026-01-03 00:00:00',
    updatedAt: '2026-01-03 00:00:00',
  },
]

export function getRoles() {
  return roles
}
