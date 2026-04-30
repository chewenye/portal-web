/**
 * 应用全局配置
 *
 * 所有常量统一在此定义，禁止在其他地方硬编码默认值
 * - 构建时：vue.config.cjs 直接 require 使用
 * - 运行时：通过 DefinePlugin 注入到 process.env
 */

// 应用名称 - 唯一定义点
const APP_NAME = 'Portal Web'

// 应用版本 - 唯一定义点
const APP_VERSION = '1.0.0'

// 从环境变量读取标题（必须通过 .env.* 文件配置）
const APP_TITLE = process.env.APP_TITLE

module.exports = {
  APP_NAME,
  APP_VERSION,
  APP_TITLE,
}
