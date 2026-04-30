// Token 管理模块

import { CacheKey } from '../enums/cacheEnum'
import { local, session } from '../utils/storage'

const MAIN_TOKEN_KEY = CacheKey.TOKEN
const REFRESH_TOKEN_KEY = CacheKey.REFRESH_TOKEN
const SUB_TOKEN_KEY = CacheKey.SUB_ACCOUNT_TOKEN

/**
 * 获取 Token
 */
export function getToken(): string {
  return getSubAccountToken() || getMainToken()
}

/**
 * 获取主账号 Token
 */
export function getMainToken(): string {
  return local.get<string>(MAIN_TOKEN_KEY) || ''
}

/**
 * 设置主账号 Token
 */
export function setMainToken(token: string): void {
  local.set(MAIN_TOKEN_KEY, token)
}

/**
 * 获取刷新 Token
 */
export function getRefreshToken(): string {
  return local.get<string>(REFRESH_TOKEN_KEY) || ''
}

/**
 * 设置刷新 Token
 */
export function setRefreshToken(token: string): void {
  local.set(REFRESH_TOKEN_KEY, token)
}

/**
 * 清除所有 Token
 */
export function clearToken(): void {
  local.remove(MAIN_TOKEN_KEY)
  local.remove(REFRESH_TOKEN_KEY)
  session.remove(SUB_TOKEN_KEY)
}

/**
 * 获取子账号 Token
 */
export function getSubAccountToken(): string | null {
  return session.get<string>(SUB_TOKEN_KEY)
}

/**
 * 设置子账号 Token
 */
export function setSubAccountToken(token: string): void {
  session.set(SUB_TOKEN_KEY, token)
}

/**
 * 清除子账号 Token
 */
export function clearSubAccountToken(): void {
  session.remove(SUB_TOKEN_KEY)
}

/**
 * 判断是否是子账号模式
 */
export function isSubAccountMode(): boolean {
  return !!getSubAccountToken()
}

/**
 * 检查 Token 是否存在
 */
export function hasToken(): boolean {
  return !!getToken()
}

/**
 * 解析 JWT Token
 */
export function parseJwt<T = any>(token: string): T | null {
  try {
    const base64Payload = token.split('.')[1]
    const payload = atob(base64Payload.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(payload)
  } catch {
    return null
  }
}

/**
 * 检查 Token 是否过期
 */
export function isTokenExpired(token: string): boolean {
  const payload = parseJwt<{ exp?: number }>(token)
  if (!payload?.exp) return true
  return payload.exp * 1000 < Date.now()
}

/**
 * 获取 Token 过期时间
 */
export function getTokenExpiration(token: string): Date | null {
  const payload = parseJwt<{ exp?: number }>(token)
  if (!payload?.exp) return null
  return new Date(payload.exp * 1000)
}
