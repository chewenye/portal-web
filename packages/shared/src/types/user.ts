// 用户相关类型

import type { PageParams } from './api'

/**
 * 用户信息
 */
export interface UserInfo {
  id: string
  username: string
  nickname: string
  email: string
  phone?: string
  avatar?: string
  status: UserStatus
  roles: RoleInfo[]
  permissions: string[]
  deptId?: string
  deptName?: string
  createdAt: string
  updatedAt?: string
}

/**
 * 用户状态
 */
export enum UserStatus {
  ENABLED = 1,
  DISABLED = 0,
}

/**
 * 角色信息
 */
export interface RoleInfo {
  id: string
  name: string
  code: string
  description?: string
  permissions?: string[]
}

/**
 * 登录参数
 */
export interface LoginParams {
  username: string
  password: string
  captcha?: string
  captchaKey?: string
  rememberMe?: boolean
}

/**
 * 登录结果
 */
export interface LoginResult {
  token: string
  refreshToken: string
  expiresIn: number
  user: UserInfo
}

/**
 * 修改密码参数
 */
export interface ChangePasswordParams {
  oldPassword: string
  newPassword: string
  confirmPassword: string
}

/**
 * 用户列表项
 */
export interface UserItem {
  id: string
  username: string
  nickname: string
  email: string
  phone?: string
  status: UserStatus
  deptName?: string
  roles: string[]
  createdAt: string
}

/**
 * 用户列表查询参数
 */
export interface UserListParams extends PageParams {
  username?: string
  nickname?: string
  status?: UserStatus
  deptId?: string
}
