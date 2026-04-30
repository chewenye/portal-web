// API 响应格式

/**
 * 标准API响应格式
 */
export interface ApiResponse<T = unknown> {
  code: number
  data: T
  message: string
  timestamp: number
}

/**
 * 分页请求参数
 */
export interface PageParams {
  page: number
  pageSize: number
  sortField?: string
  sortOrder?: 'asc' | 'desc'
}

/**
 * 分页响应数据
 */
export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

/**
 * 列表响应数据
 */
export interface ListResult<T> {
  list: T[]
  total: number
}

/**
 * ID参数
 */
export interface IdParams {
  id: string | number
}

/**
 * 批量操作参数
 */
export interface BatchParams {
  ids: (string | number)[]
}

/**
 * 删除结果
 */
export interface DeleteResult {
  success: boolean
  count: number
}
