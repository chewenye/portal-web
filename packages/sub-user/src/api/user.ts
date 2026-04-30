/**
 * 用户管理 API
 */

import { get, post, put, del } from '@portal-web/shared'
import type { PageResult } from '@portal-web/shared/types/api'
import type { UserInfo, UserItem, UserListParams } from '@portal-web/shared/types/user'

import type { UserFormData } from '@/views/user/UserList/types'

// 注意: 不要添加 '/api' 前缀，axios baseURL 已包含 '/api'
const API_PREFIX = '/users'

/**
 * 获取用户列表
 */
export async function getUserList(params?: UserListParams): Promise<PageResult<UserItem>> {
  return get<PageResult<UserItem>>(API_PREFIX, params)
}

/**
 * 获取用户详情
 */
export async function getUserDetail(id: string): Promise<UserInfo> {
  return get<UserInfo>(`${API_PREFIX}/${id}`)
}

/**
 * 创建用户
 */
export async function createUser(data: UserFormData): Promise<UserInfo> {
  return post<UserInfo>(API_PREFIX, data)
}

/**
 * 更新用户
 */
export async function updateUser(id: string, data: Partial<UserFormData>): Promise<UserInfo> {
  return put<UserInfo>(`${API_PREFIX}/${id}`, data)
}

/**
 * 删除用户
 */
export async function deleteUser(id: string): Promise<void> {
  return del<void>(`${API_PREFIX}/${id}`)
}
