// 路由相关类型

import type { RouteRecordRaw } from 'vue-router'

import type { AppRouteMeta } from './menu'

// vue-router RouteMeta 类型增强
// 使 to.meta.title / to.meta.permissions 等字段在全局获得类型推导
import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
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
}

/**
 * 应用路由记录
 */
export interface AppRouteRecordRaw extends Omit<RouteRecordRaw, 'children' | 'meta'> {
  meta?: AppRouteMeta
  children?: AppRouteRecordRaw[]
}

/**
 * 子应用路由配置（运行时子集）
 *
 * 仅包含路由生成所需的最小字段，完整配置见 config/apps.config.ts 中的 SubAppConfig
 */
export interface SubAppRouteConfig {
  name: string
  displayName: string
  enabled: boolean
  preload: boolean
  routes: SubAppRoute[]
}

/**
 * 子应用路由
 */
export interface SubAppRoute {
  path: string
  name: string
  componentName: string
  meta?: AppRouteMeta
}

/**
 * 路由状态
 */
export interface RouterState {
  isReady: boolean
  currentRoute: string
  previousRoute: string | null
}
