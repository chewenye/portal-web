/**
 * 角色管理 API
 */

import { get, post, put, del } from '@portal-web/shared'
import type { PageResult } from '@portal-web/shared/types/api'
import type { RoleItem, RoleListParams } from '@portal-web/shared/types/role'

import type { RoleFormData } from '@/views/role/RoleManage/types'

// 注意: 不要添加 '/api' 前缀，axios baseURL 已包含 '/api'
const API_PREFIX = '/roles'

/**
 * 获取角色列表
 */
export async function getRoleList(params?: RoleListParams): Promise<PageResult<RoleItem>> {
  return get<PageResult<RoleItem>>(API_PREFIX, params)
}

/**
 * 创建角色
 */
export async function createRole(data: RoleFormData): Promise<RoleItem> {
  return post<RoleItem>(API_PREFIX, data)
}

/**
 * 更新角色
 */
export async function updateRole(id: string, data: Partial<RoleFormData>): Promise<RoleItem> {
  return put<RoleItem>(`${API_PREFIX}/${id}`, data)
}

/**
 * 删除角色
 */
export async function deleteRole(id: string): Promise<void> {
  return del<void>(`${API_PREFIX}/${id}`)
}

/**
 * 更新角色权限
 */
export async function updateRolePermissions(id: string, permissions: string[]): Promise<void> {
  return put<void>(`${API_PREFIX}/${id}/permissions`, { permissions })
}
