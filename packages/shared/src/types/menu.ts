// 菜单相关类型

import type { RouteMeta } from 'vue-router'

/**
 * 菜单类型
 */
export enum MenuType {
  DIRECTORY = 'directory', // 目录
  MENU = 'menu', // 菜单
  BUTTON = 'button', // 按钮
}

/**
 * 菜单状态
 */
export enum MenuStatus {
  DISABLED = 0, // 禁用
  ENABLED = 1, // 启用
}

/**
 * 菜单数据结构（前端使用）
 */
export interface Menu {
  id: string
  parentId: string | null
  name: string // 路由 name
  path: string // 路由 path
  title: string // 显示标题
  icon?: string // 图标名称
  component?: string // 远程组件 "appName/componentName"
  redirect?: string // 重定向路径
  sort: number // 排序
  type: MenuType // 类型：目录/菜单/按钮
  visible: boolean // 是否显示
  status: MenuStatus // 状态：启用/禁用
  externalLink?: string // 外链地址
  cache?: boolean // 是否缓存
  affix?: boolean // 是否固定
  permissions?: string[] // 权限标识数组
  children?: Menu[] // 子菜单
}

/**
 * 后端返回的扁平菜单项
 */
export interface MenuApiItem {
  id: string
  parentId: string | null
  name: string
  path: string
  title: string
  icon?: string
  component?: string
  redirect?: string
  sort: number
  type: 'menu' | 'button' | 'directory'
  visible: number // 0: 隐藏, 1: 显示
  status: number // 0: 禁用, 1: 启用
  externalLink?: string
  cache: number // 0: 不缓存, 1: 缓存
  affix: number // 0: 不固定, 1: 固定
  permissions: string // 逗号分隔的权限标识
}

/**
 * 菜单 API 响应
 */
export interface MenuApiResponse {
  code: number
  message: string
  data: {
    menus: MenuApiItem[]
    version: string // 菜单版本号，用于缓存校验
  }
  timestamp: number
}

/**
 * 菜单树响应（管理后台用）
 */
export interface MenuTreeResponse {
  code: number
  message: string
  data: Menu[]
  timestamp: number
}

/**
 * 菜单表单（新增/编辑）
 */
export interface MenuForm {
  id?: string
  parentId: string | null
  name: string
  path: string
  title: string
  icon?: string
  component?: string
  redirect?: string
  sort: number
  type: MenuType
  visible: boolean
  status: MenuStatus
  externalLink?: string
  cache: boolean
  affix: boolean
  permissions: string[]
}

/**
 * 路由元信息扩展
 */
export interface AppRouteMeta extends RouteMeta {
  title: string
  titleKey?: string
  icon?: string
  cache?: boolean
  affix?: boolean
  permissions?: string[]
  externalLink?: string
  hideMenu?: boolean
  hideBreadcrumb?: boolean
  hideTab?: boolean
  hideChildrenInMenu?: boolean
  currentActiveMenu?: string
  ignoreRoute?: boolean
  remote?: boolean
  moduleName?: string
  componentName?: string
}

/**
 * 面包屑项
 */
export interface BreadcrumbItem {
  name: string
  title: string
  path?: string
  icon?: string
}

/**
 * 标签页项
 */
export interface TabItem {
  name: string
  title: string
  path: string
  icon?: string
  cache?: boolean
  affix?: boolean
}
