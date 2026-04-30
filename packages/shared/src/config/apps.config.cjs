/**
 * 子应用统一配置 (CommonJS 版本)
 * 供 vue.config.cjs 使用
 * 数据源: apps.data.json（单一数据源，与 .ts 版本共享）
 *
 * @file packages/shared/src/config/apps.config.cjs
 */

'use strict'

// 依赖分类
const DEPENDENCY_CATEGORIES = {
  CORE: 'core',
  SHARED: 'shared',
  OPTIONAL: 'optional',
}

// 从单一数据源导入（与 .ts 版本共享同一份数据）
const appsConfig = require('./apps.data.json')

/**
 * 获取所有启用的子应用
 */
function getSubApps() {
  return appsConfig.subs.filter((app) => app.enabled !== false)
}

/**
 * 根据名称获取子应用配置
 */
function getSubAppByName(name) {
  return appsConfig.subs.find((app) => app.name === name)
}

/**
 * 根据端口获取子应用配置
 */
function getSubAppByPort(port) {
  return appsConfig.subs.find((app) => app.port === port)
}

/**
 * 获取主应用端口
 */
function getMainAppPort() {
  return appsConfig.main.port
}

/**
 * 获取下一个可用端口
 */
function getNextAvailablePort() {
  const ports = appsConfig.subs.map((app) => app.port)
  const mainPort = appsConfig.main.port
  return Math.max(...ports, mainPort) + 1
}

/**
 * 根据环境自动生成子应用远程 URL
 */
function getRemoteUrl(app, environment) {
  const env = environment || process.env.NODE_ENV || 'development'
  const envConfig = appsConfig.env[env]

  if (!envConfig) {
    console.warn(`Unknown environment: ${env}, falling back to development`)
    return `${appsConfig.env.development.baseUrl}:${app.port}`
  }

  if (env === 'development') {
    return `${envConfig.baseUrl}:${app.port}`
  }

  // 生产/UAT 环境使用相对路径
  return `/sub-${app.name.replace('sub_', '')}`
}

/**
 * 生成 Module Federation remotes 配置
 *
 * 使用 external 存根代替 promise-based 脚本注入。
 * 远程组件加载完全由运行时 loader.ts 管理，
 * webpack 只需要 remotes key 存在以通过编译。
 */
function generateRemotesConfig() {
  const remotes = {}

  for (const app of getSubApps()) {
    // external 存根：webpack 编译需要 key 存在，但实际加载由 loader.ts 完成
    remotes[app.name] = `external ${app.name}`
  }

  return remotes
}

module.exports = {
  DEPENDENCY_CATEGORIES,
  appsConfig,
  getSubApps,
  getSubAppByName,
  getSubAppByPort,
  getMainAppPort,
  getNextAvailablePort,
  getRemoteUrl,
  generateRemotesConfig,
}
