// 菜单 API

import type { MenuApiItem, MenuApiResponse } from '../types/menu'
import { get } from '../utils/http'

/**
 * 获取用户菜单
 */
export async function fetchUserMenus(): Promise<{ menus: MenuApiItem[]; version: string }> {
  const response = await get<MenuApiResponse['data']>('/menu/user')
  return {
    menus: response.menus || [],
    version: response.version || '',
  }
}

/**
 * 获取所有菜单
 */
export async function fetchAllMenus(): Promise<MenuApiItem[]> {
  return get<MenuApiItem[]>('/menu/all')
}

/**
 * 获取菜单详情
 */
export async function fetchMenuDetail(id: string): Promise<MenuApiItem> {
  return get<MenuApiItem>(`/menu/${id}`)
}
