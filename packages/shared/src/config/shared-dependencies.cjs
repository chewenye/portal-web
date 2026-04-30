/**
 * Module Federation 共享依赖配置 (CommonJS 版本)
 * 供 vue.config.cjs 使用
 * 版本号从 versions.json 读取（单一数据源，与 .ts 版本共享）
 *
 * @file packages/shared/src/config/shared-dependencies.cjs
 */

'use strict'

const { DEPENDENCY_CATEGORIES } = require('./apps.config.cjs')
const versions = require('./versions.json')

/**
 * Module Federation 共享依赖配置
 */
const sharedDependencies = [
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
 */
function getSharedConfig(options = {}) {
  const { includeEager = true, excludePackages = [] } = options

  return sharedDependencies
    .filter((dep) => !excludePackages.includes(dep.name))
    .reduce((acc, dep) => {
      acc[dep.name] = {
        singleton: dep.singleton,
        eager: includeEager ? dep.eager : false,
        strictVersion: false,
        ...(dep.requiredVersion && { requiredVersion: dep.requiredVersion }),
      }
      return acc
    }, {})
}

/**
 * 主应用共享配置 (全部 eager)
 */
function getMainAppSharedConfig() {
  return getSharedConfig({ includeEager: true })
}

/**
 * 子应用共享配置
 */
function getSubAppSharedConfig() {
  return getSharedConfig({ includeEager: false })
}

module.exports = {
  DEPENDENCY_CATEGORIES,
  sharedDependencies,
  getSharedConfig,
  getMainAppSharedConfig,
  getSubAppSharedConfig,
  VERSIONS: versions,
}
