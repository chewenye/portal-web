/**
 * 共享环境变量加载模块
 * 所有子应用统一使用，从 monorepo 根目录加载 .env 文件
 */
const fs = require('fs')
const path = require('path')

// 缓存标志，避免重复加载
let loaded = false

/**
 * 获取 monorepo 根目录
 * packages/shared/src/config -> packages/shared/src -> packages/shared -> packages -> root
 */
function getRootDir() {
  return path.resolve(__dirname, '..', '..', '..', '..')
}

/**
 * 加载环境变量文件
 * 优先级: 命令行 > .env.local > .env.[NODE_ENV] > .env
 */
function loadEnv() {
  if (loaded) return

  const nodeEnv = process.env.NODE_ENV || 'development'
  const rootDir = getRootDir()

  // 按优先级排序的环境文件列表
  const envFiles = [`.env.${nodeEnv}.local`, `.env.${nodeEnv}`, '.env.local', '.env']

  for (const file of envFiles) {
    const filePath = path.join(rootDir, file)
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8')
      parseEnvContent(content)
    }
  }

  loaded = true
}

/**
 * 解析 env 文件内容并设置环境变量
 * 只设置未定义的环境变量（命令行优先级最高）
 */
function parseEnvContent(content) {
  content.split('\n').forEach((line) => {
    const trimmed = line.trim()
    // 跳过空行和注释
    if (!trimmed || trimmed.startsWith('#')) return

    const [key, ...valueParts] = trimmed.split('=')
    const value = valueParts.join('=').trim()

    // 只设置未定义的环境变量
    if (process.env[key] === undefined && value) {
      // 移除引号
      process.env[key] = value.replace(/^["']|["']$/g, '')
    }
  })
}

/**
 * 获取必填环境变量，不存在则抛出错误
 * @param {string} key 环境变量名
 * @returns {string}
 * @throws {Error} 环境变量未定义
 */
function requireEnv(key) {
  loadEnv()
  const value = process.env[key]
  if (value === undefined) {
    throw new Error(`环境变量 ${key} 未定义，请检查 .env 文件`)
  }
  return value
}

/**
 * 获取环境变量值，可选
 * @param {string} key 环境变量名
 * @returns {string|undefined}
 */
function getEnv(key) {
  loadEnv()
  return process.env[key]
}

/**
 * 获取布尔类型环境变量，不存在则抛出错误
 * @param {string} key 环境变量名
 * @returns {boolean}
 * @throws {Error} 环境变量未定义
 */
function requireBoolEnv(key) {
  loadEnv()
  const value = process.env[key]
  if (value === undefined) {
    throw new Error(`环境变量 ${key} 未定义，请检查 .env 文件`)
  }
  return value === 'true' || value === '1'
}

/**
 * 获取数字类型环境变量，不存在则抛出错误
 * @param {string} key 环境变量名
 * @returns {number}
 * @throws {Error} 环境变量未定义或格式无效
 */
function requireNumberEnv(key, defaultValue) {
  var value = getEnv(key)
  if (value === undefined || value === '') {
    if (defaultValue !== undefined) return defaultValue
    throw new Error('Missing required number environment variable: ' + key)
  }
  var num = Number(value)
  if (Number.isNaN(num) || !Number.isFinite(num)) {
    throw new Error('Environment variable ' + key + '="' + value + '" is not a valid number')
  }
  return num
}

module.exports = {
  loadEnv,
  getEnv,
  requireEnv,
  requireBoolEnv,
  requireNumberEnv,
}
