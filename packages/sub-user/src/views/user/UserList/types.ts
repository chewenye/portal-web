/**
 * 用户管理类型定义
 */

import type { UserItem } from '@portal-web/shared/types/user'
import { UserStatus } from '@portal-web/shared/types/user'

/**
 * 用户表单数据
 */
export interface UserFormData {
  id?: string
  username: string
  nickname: string
  email: string
  phone: string
  password?: string
  status: UserStatus
  roleIds: string[]
  deptId?: string
}

/**
 * 用户状态选项
 */
export const USER_STATUS_OPTIONS = [
  { label: '启用', value: UserStatus.ENABLED },
  { label: '禁用', value: UserStatus.DISABLED },
]

/**
 * 默认表单值
 */
export const DEFAULT_USER_FORM: UserFormData = {
  username: '',
  nickname: '',
  email: '',
  phone: '',
  password: '',
  status: UserStatus.ENABLED,
  roleIds: [],
}

/**
 * 编辑时从 UserItem 提取表单数据
 */
export function userInfoToFormData(user: UserItem): UserFormData {
  return {
    id: user.id,
    username: user.username,
    nickname: user.nickname,
    email: user.email,
    phone: user.phone ?? '',
    status: user.status,
    roleIds: [...(user.roles ?? [])],
  }
}
