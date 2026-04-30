// 角色相关类型

import type { PageParams } from './api'

/**
 * 角色状态
 */
export enum RoleStatus {
  ENABLED = 1,
  DISABLED = 0,
}

/**
 * 角色列表项
 */
export interface RoleItem {
  id: string
  name: string
  code: string
  description: string
  status: RoleStatus
  permissions: string[]
  createdAt: string
  updatedAt: string
}

/**
 * 角色列表查询参数
 */
export interface RoleListParams extends PageParams {
  name?: string
  code?: string
  status?: RoleStatus
}
