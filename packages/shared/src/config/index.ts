/**
 * @portal-web/config 统一导出
 *
 * 供 TypeScript/ESM 环境使用
 */

// 项目配置
export {
  projectConfig,
  httpConfig,
  themeDefaults,
  layoutDefaults,
  presetColors,
  wsConfig,
  paginationDefaults,
  featureDefaults,
  microFrontendDefaults,
  dateFormats,
  routeDefaults,
  errorMessages,
} from './project.config'

// 应用配置
export { appsConfig, DEPENDENCY_CATEGORIES } from './apps.config'
export type {
  AppsConfig,
  SubAppConfig,
  MainAppConfig,
  EnvConfig,
  RouteConfig,
  RouteMeta,
} from './apps.config'

// 共享依赖配置
export {
  sharedDependencies,
  getSharedConfig,
  getMainAppSharedConfig,
  getSubAppSharedConfig,
  VERSIONS,
} from './shared-dependencies'
export type { SharedDependencyConfig } from './shared-dependencies'

// 从 CJS 模块导入（构建时使用）
// eslint-disable-next-line @typescript-eslint/no-var-requires
const appsConfigCjs = require('./apps.config.cjs')

export const getSubApps = appsConfigCjs.getSubApps
export const getSubAppByName = appsConfigCjs.getSubAppByName
export const getSubAppByPort = appsConfigCjs.getSubAppByPort
export const getMainAppPort = appsConfigCjs.getMainAppPort
export const getNextAvailablePort = appsConfigCjs.getNextAvailablePort
export const getRemoteUrl = appsConfigCjs.getRemoteUrl
export const generateRemotesConfig = appsConfigCjs.generateRemotesConfig

// 别名导出
export const getEnabledApps = getSubApps
