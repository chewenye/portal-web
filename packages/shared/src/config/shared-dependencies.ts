/**
 * Module Federation 共享依赖配置
 * 版本号从 versions.json 读取（单一数据源）
 *
 * @file packages/shared/src/config/shared-dependencies.ts
 */

import { DEPENDENCY_CATEGORIES } from './apps.config'
import versions from './versions.json'

// 依赖配置接口
export interface SharedDependencyConfig {
  name: string
  category: (typeof DEPENDENCY_CATEGORIES)[keyof typeof DEPENDENCY_CATEGORIES]
  singleton: boolean
  eager: boolean
  requiredVersion?: string
}

/**
 * Module Federation 共享依赖配置
 * 主应用和子应用都使用此配置
 */
export const sharedDependencies: SharedDependencyConfig[] = [
  // === 核心依赖 (singleton + eager) ===
  {
    name: 'vue',
    category: DEPENDENCY_CATEGORIES.CORE,
    singleton: true,
    eager: true,
    requiredVersion: `^${versions.vue}`,
  },
  {
    name: 'vue-router',
    category: DEPENDENCY_CATEGORIES.CORE,
    singleton: true,
    eager: true,
    requiredVersion: `^${versions['vue-router']}`,
  },
  {
    name: 'pinia',
    category: DEPENDENCY_CATEGORIES.CORE,
    singleton: true,
    eager: true,
    requiredVersion: `^${versions.pinia}`,
  },
  {
    name: 'ant-design-vue',
    category: DEPENDENCY_CATEGORIES.CORE,
    singleton: true,
    eager: true,
    requiredVersion: `^${versions['ant-design-vue']}`,
  },
  {
    name: 'vue-i18n',
    category: DEPENDENCY_CATEGORIES.CORE,
    singleton: true,
    eager: true,
    requiredVersion: `^${versions['vue-i18n']}`,
  },
  {
    name: 'axios',
    category: DEPENDENCY_CATEGORIES.CORE,
    singleton: true,
    eager: true,
    requiredVersion: `^${versions.axios}`,
  },
  // === 共享依赖 (singleton) ===
  {
    name: '@ant-design/icons-vue',
    category: DEPENDENCY_CATEGORIES.CORE,
    singleton: true,
    eager: true,
    requiredVersion: `^${versions['@ant-design/icons-vue']}`,
  },
  {
    name: 'dayjs',
    category: DEPENDENCY_CATEGORIES.CORE,
    singleton: true,
    eager: true,
    requiredVersion: `^${versions.dayjs}`,
  },
  {
    name: '@portal-web/shared',
    category: DEPENDENCY_CATEGORIES.SHARED,
    singleton: true,
    eager: false,
  },
]

/**
 * 生成 Webpack Module Federation shared 配置
 * @param options 配置选项
 */
export function getSharedConfig(
  options: {
    includeEager?: boolean
    excludePackages?: string[]
  } = {}
): Record<string, object> {
  const { includeEager = true, excludePackages = [] } = options

  return sharedDependencies
    .filter((dep) => !excludePackages.includes(dep.name))
    .reduce(
      (acc, dep) => {
        acc[dep.name] = {
          singleton: dep.singleton,
          eager: includeEager ? dep.eager : false,
          strictVersion: false,
          ...(dep.requiredVersion && { requiredVersion: dep.requiredVersion }),
        }
        return acc
      },
      {} as Record<string, object>
    )
}

/**
 * 主应用共享配置 (全部 eager)
 */
export function getMainAppSharedConfig(): Record<string, object> {
  return getSharedConfig({ includeEager: true })
}

/**
 * 子应用共享配置
 *
 * 关键: 子应用作为 MF Remote 时，共享依赖不能 eager: true
 * - eager: true → webpack 将共享模块打包到 remoteEntry.js，IIFE 执行时立即初始化
 *   但此时宿主的 share scope 尚未传入 → 初始化失败 → remoteEntry.js 抛异常
 *   → window.sub_dashboard = undefined（var 声明了但赋值未完成）
 * - eager: false → 共享模块延迟加载，等宿主通过 container.init(shareScope) 传入后再解析
 *   这是 MF Remote 的标准模式
 */
export function getSubAppSharedConfig(): Record<string, object> {
  return getSharedConfig({ includeEager: false })
}

/**
 * 导出所有版本号，供同步脚本使用
 */
export const VERSIONS = versions

export default sharedDependencies
