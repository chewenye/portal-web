/**
 * 菜单管理 API
 */

import { get, post, put, del } from '@portal-web/shared'
import type { PageResult } from '@portal-web/shared/types/api'
import type { Menu } from '@portal-web/shared/types/menu'

import type { MenuFormData, MenuTableItem } from '@/views/system/menu/types'

// 注意: 不要添加 '/api' 前缀，axios baseURL 已包含 '/api'
const API_PREFIX = '/menu'

/**
 * 获取菜单树
 */
export async function getMenuTree(): Promise<Menu[]> {
  return get<Menu[]>(`${API_PREFIX}/tree`)
}

/**
 * 获取菜单列表（分页）
 */
export async function getMenuList(params?: {
  page?: number
  pageSize?: number
  name?: string
  type?: string
  status?: string
}): Promise<PageResult<MenuTableItem>> {
  return get<PageResult<MenuTableItem>>(`${API_PREFIX}/list`, params)
}

/**
 * 获取菜单详情
 */
export async function getMenuDetail(id: string): Promise<Menu> {
  return get<Menu>(`${API_PREFIX}/${id}`)
}

/**
 * 创建菜单
 */
export async function createMenu(formData: MenuFormData): Promise<Menu> {
  return post<Menu>(API_PREFIX, formData)
}

/**
 * 更新菜单
 */
export async function updateMenu(id: string, formData: Partial<MenuFormData>): Promise<Menu> {
  return put<Menu>(`${API_PREFIX}/${id}`, formData)
}

/**
 * 删除菜单
 */
export async function deleteMenu(id: string): Promise<void> {
  return del<void>(`${API_PREFIX}/${id}`)
}

/**
 * 批量更新排序
 */
export async function updateMenuSort(items: { id: string; sort: number }[]): Promise<void> {
  return put<void>(`${API_PREFIX}/sort`, items)
}

/**
 * 获取菜单版本号
 */
export async function getMenuVersion(): Promise<{ version: string; updatedAt: string }> {
  return get<{ version: string; updatedAt: string }>(`${API_PREFIX}/version`)
}
