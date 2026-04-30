/**
 * 子应用统一配置
 * 数据源: apps.data.json（单一数据源）
 * 新增子应用只需修改 apps.data.json
 *
 * @file packages/shared/src/config/apps.config.ts
 */

// 依赖分类
// 从单一数据源导入
import appsData from './apps.data.json'

export const DEPENDENCY_CATEGORIES = {
  CORE: 'core', // 核心依赖，必须 singleton + eager
  SHARED: 'shared', // 共享依赖，singleton
  OPTIONAL: 'optional', // 可选共享
} as const

// 路由元信息接口
export interface RouteMeta {
  title: string
  icon?: string
  hideMenu?: boolean
  permissions?: string[]
}

// 路由配置接口
export interface RouteConfig {
  path: string
  name: string
  componentName: string
  meta: RouteMeta
}

// 子应用配置接口
export interface SubAppConfig {
  /** 子应用名称 (如 sub_user) */
  name: string
  /** 显示名称 (如 用户中心) */
  displayName: string
  /** 端口号 */
  port: number
  /** npm 包名 */
  npmName: string
  /** 目录名 */
  directory: string
  /** 是否启用 */
  enabled: boolean
  /** 是否预加载 */
  preload: boolean
  /** Module Federation 暴露模块 */
  exposes: Record<string, string>
  /** 路由配置 */
  routes: RouteConfig[]
}

// 主应用配置接口
export interface MainAppConfig {
  name: string
  port: number
  npmName: string
}

// 环境配置接口
export interface EnvConfig {
  baseUrl: string
  remoteEntry: string
}

// 完整配置接口
export interface AppsConfig {
  main: MainAppConfig
  subs: SubAppConfig[]
  env: {
    development: EnvConfig
    production: EnvConfig
    uat: EnvConfig
  }
}

/**
 * 子应用统一配置
 * 数据来自 apps.data.json，本文件仅添加类型和行为
 */
export const appsConfig = appsData as unknown as AppsConfig

export default appsConfig
