// Axios 实例封装

import axios, { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios'

import { clearToken, getToken } from '../../auth/token'
import { httpConfig } from '../../config/project.config'
import { ERROR_MESSAGES, LOGIN_ROUTE, REQUEST_TIMEOUT } from '../../constants'
import { useMessage } from '../../hooks/core/useMessage'
import type { ApiResponse } from '../../types/api'

import type { HttpRequestConfig } from './types'


// 创建 axios 实例
const instance: AxiosInstance = axios.create({
  baseURL: process.env.API_URL || httpConfig.baseURL,
  timeout: REQUEST_TIMEOUT,
  headers: {
    'Content-Type': 'application/json;charset=UTF-8',
  },
})

// 请求队列 (用于取消重复请求)
const pendingRequests = new Map<string, AbortController>()

// 退出登录状态标志（防止被取消请求的 401 响应抢占重定向）
let isLoggingOut = false

export function setLoggingOut(value: boolean): void {
  isLoggingOut = value
}

export function cancelAllPendingRequests(): void {
  pendingRequests.forEach((controller) => controller.abort())
  pendingRequests.clear()
}

/**
 * 生成请求唯一标识（对请求体进行哈希，避免内存中保留敏感数据）
 */
function generateRequestKey(config: InternalAxiosRequestConfig): string {
  const { method, url, params, data } = config
  const dataKey = data ? hashString(JSON.stringify(data)) : ''
  return [method, url, JSON.stringify(params), dataKey].join('&')
}

function hashString(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0
  }
  return hash.toString(36)
}

/**
 * 校验 URL 路径安全性，防止路径遍历注入
 */
function validateUrl(url: string): void {
  if (/[/\\]\.\.|%2e%2e/i.test(url)) {
    throw new Error(`Invalid URL path: ${url}`)
  }
}

/**
 * 添加请求到队列
 */
function addPendingRequest(config: InternalAxiosRequestConfig): void {
  const key = generateRequestKey(config)
  if (pendingRequests.has(key)) {
    pendingRequests.get(key)?.abort()
  }
  const controller = new AbortController()
  config.signal = controller.signal
  pendingRequests.set(key, controller)
}

/**
 * 移除请求从队列
 */
function removePendingRequest(config: InternalAxiosRequestConfig): void {
  const key = generateRequestKey(config)
  pendingRequests.delete(key)
}

/**
 * 请求拦截器
 */
instance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const customConfig = config as HttpRequestConfig

    // 添加请求到队列 (取消重复请求)
    if (customConfig.cancelDuplicate !== false) {
      addPendingRequest(config)
    }

    // 注入 Token
    const token = getToken()
    if (token && customConfig.withToken !== false) {
      config.headers.Authorization = `Bearer ${token}`
    }

    // 添加时间戳防止缓存
    if (config.method === 'get') {
      config.params = { ...config.params, _t: Date.now() }
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

/**
 * 响应拦截器
 */
instance.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    // 移除请求队列
    removePendingRequest(response.config)

    const { data, config } = response
    const customConfig = config as HttpRequestConfig

    // 业务状态码判断 (支持 200 和 0 作为成功码)
    if (data.code === 200 || data.code === 0) {
      // 显示成功提示
      if (customConfig.showSuccessMessage && customConfig.successMessage) {
        useMessage().success(customConfig.successMessage)
      }
      // 解包 ApiResponse 信封，返回业务数据
      // 类型边界：此处用 unknown 断言替代 any，request<T> 提供泛型安全保障
      return (data.data !== undefined ? data.data : data) as unknown as AxiosResponse<ApiResponse>
    }

    // 业务错误处理
    handleBusinessError(data.code, data.message, customConfig)
    return Promise.reject(new Error(data.message))
  },
  (error) => {
    // 移除请求队列
    if (error.config) {
      removePendingRequest(error.config)
    }

    // HTTP 错误处理
    handleHttpError(error)
    return Promise.reject(error)
  },
)

/**
 * 业务错误处理
 */
function handleBusinessError(
  code: number,
  message: string,
  config: HttpRequestConfig,
): void {
  const { showErrorMessage = true } = config

  switch (code) {
    case 401: {
      // 退出流程中跳过 401 处理，避免竞态重定向
      if (isLoggingOut) break

      // Token 过期，同步清理并跳转登录页（保留当前路径作为 redirect 参数）
      clearToken()
      if (typeof window !== 'undefined') {
        // 整体移除 Pinia 持久化 store，重新登录时从 API 重建
        try {
          localStorage.removeItem('user-store')
          localStorage.removeItem('menu-store')
          localStorage.removeItem('app-store')
          localStorage.removeItem('notification-store')
        } catch { /* ignore */ }

        const currentPath = window.location.pathname + window.location.search
        const redirectPath = currentPath !== LOGIN_ROUTE ? currentPath : ''
        const loginUrl = redirectPath
          ? `${LOGIN_ROUTE}?redirect=${encodeURIComponent(redirectPath)}`
          : LOGIN_ROUTE
        window.location.href = loginUrl
      }
      break
    }
    case 403:
      // 无权限
      window.location.href = '/403'
      break
    default:
      if (showErrorMessage && message) {
        useMessage().error(message)
      }
  }
}

/**
 * HTTP 错误处理
 */
function handleHttpError(error: unknown): void {
  if (axios.isCancel(error)) {
    console.warn('请求被取消:', (error as Error).message)
    return
  }

  const axiosError = error as { response?: { status: number }; message?: string }
  const { response } = axiosError

  if (response) {
    const { status } = response
    const message = ERROR_MESSAGES[status] || `请求失败 (${status})`
    useMessage().error(message)
  } else if (axiosError.message?.includes('timeout')) {
    useMessage().error('请求超时，请稍后重试')
  } else if (axiosError.message?.includes('Network Error')) {
    useMessage().error('网络异常，请检查网络连接')
  } else {
    useMessage().error('请求失败')
  }
}

/**
 * 通用请求方法
 */
export async function request<T = unknown>(config: HttpRequestConfig): Promise<T> {
  return instance.request(config) as Promise<T>
}

/**
 * GET 请求
 */
export async function get<T = unknown>(
  url: string,
  params?: unknown,
  config?: HttpRequestConfig,
): Promise<T> {
  validateUrl(url)
  return request<T>({
    method: 'GET',
    url,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- axios params 接受任意对象
    params: params as any,
    ...config,
  })
}

/**
 * POST 请求
 */
export async function post<T = unknown>(url: string, data?: unknown, config?: HttpRequestConfig): Promise<T> {
  validateUrl(url)
  return request<T>({
    method: 'POST',
    url,
    data,
    ...config,
  })
}

/**
 * PUT 请求
 */
export async function put<T = unknown>(url: string, data?: unknown, config?: HttpRequestConfig): Promise<T> {
  validateUrl(url)
  return request<T>({
    method: 'PUT',
    url,
    data,
    ...config,
  })
}

/**
 * DELETE 请求
 */
export async function del<T = unknown>(
  url: string,
  config?: HttpRequestConfig,
): Promise<T> {
  validateUrl(url)
  return request<T>({
    method: 'DELETE',
    url,
    ...config,
  })
}

/**
 * PATCH 请求
 */
export async function patch<T = unknown>(url: string, data?: unknown, config?: HttpRequestConfig): Promise<T> {
  validateUrl(url)
  return request<T>({
    method: 'PATCH',
    url,
    data,
    ...config,
  })
}

// 导出实例
export { instance as axios }
