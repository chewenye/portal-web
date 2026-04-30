/**
 * 角色管理类型定义
 */

import { RoleStatus } from '@portal-web/shared/types/role'

/**
 * 角色表单数据
 */
export interface RoleFormData {
  id?: string
  name: string
  code: string
  description: string
  status: RoleStatus
}

/**
 * 角色状态选项
 */
export const ROLE_STATUS_OPTIONS = [
  { label: '启用', value: RoleStatus.ENABLED },
  { label: '禁用', value: RoleStatus.DISABLED },
]

/**
 * 默认表单值
 */
export const DEFAULT_ROLE_FORM: RoleFormData = {
  name: '',
  code: '',
  description: '',
  status: RoleStatus.ENABLED,
}

/**
 * 编辑时从 RoleItem 提取表单数据
 */
export function roleToFormData(
  item: import('@portal-web/shared/types/role').RoleItem,
): RoleFormData {
  return {
    id: item.id,
    name: item.name,
    code: item.code,
    description: item.description,
    status: item.status,
  }
}
