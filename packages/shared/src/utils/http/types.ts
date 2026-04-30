// HTTP 类型定义

import type { AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios'

// ApiResponse 类型请从 '@portal-web/shared/types' 导入

/**
 * 扩展请求配置
 */
export interface HttpRequestConfig extends AxiosRequestConfig {
  // 是否显示错误提示
  showErrorMessage?: boolean
  // 是否显示成功提示
  showSuccessMessage?: boolean
  // 成功提示信息
  successMessage?: string
  // 重试次数
  retryCount?: number
  // 重试延迟 (ms)
  retryDelay?: number
  // 是否携带 Token
  withToken?: boolean
  // 是否取消重复请求
  cancelDuplicate?: boolean
}

/**
 * 扩展响应配置
 */
export interface HttpResponseConfig extends InternalAxiosRequestConfig {
  showErrorMessage?: boolean
  showSuccessMessage?: boolean
  successMessage?: string
}

/**
 * 请求队列项
 */
export interface PendingRequest {
  controller: AbortController
  config: InternalAxiosRequestConfig
}

/**
 * 错误响应
 */
export interface ErrorResponse {
  code: number
  message: string
  data: null
  timestamp: number
}
