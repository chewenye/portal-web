/**
 * apps.config.cjs 类型声明
 */

export interface SubAppConfig {
  name: string
  displayName: string
  port: number
  npmName: string
  directory: string
  enabled: boolean
  preload: boolean
  exposes: Record<string, string>
  routes: {
    path: string
    name: string
    componentName: string
    meta: {
      title: string
      icon?: string
      hideMenu?: boolean
      permissions?: string[]
    }
  }[]
}

export interface MainAppConfig {
  name: string
  port: number
  npmName: string
}

export interface AppsConfig {
  main: MainAppConfig
  subs: SubAppConfig[]
  env: {
    development: { baseUrl: string; remoteEntry: string }
    production: { baseUrl: string; remoteEntry: string }
    uat: { baseUrl: string; remoteEntry: string }
  }
}

export const DEPENDENCY_CATEGORIES: {
  CORE: string
  SHARED: string
  OPTIONAL: string
}

export const appsConfig: AppsConfig

export function getSubApps(): SubAppConfig[]
export function getSubAppByName(name: string): SubAppConfig | undefined
export function getSubAppByPort(port: number): SubAppConfig | undefined
export function getMainAppPort(): number
export function getNextAvailablePort(): number
export function getRemoteUrl(app: SubAppConfig, environment?: string): string
export function generateRemotesConfig(environment?: string): Record<string, string>
