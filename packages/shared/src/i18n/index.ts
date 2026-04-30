// i18n 国际化配置

import type { I18n, I18nOptions } from 'vue-i18n'
import { createI18n } from 'vue-i18n'

// 共享基础语言包
import enUSCommon from '../locales/en-US/common'
import enUSError from '../locales/en-US/error'
import enUSValidation from '../locales/en-US/validation'
import zhCNCommon from '../locales/zh-CN/common'
import zhCNError from '../locales/zh-CN/error'
import zhCNValidation from '../locales/zh-CN/validation'

// 共享基础语言包（common/validation/error），子应用 locale 由各子应用独立维护
const sharedMessages = {
  'zh-CN': {
    common: zhCNCommon,
    validation: zhCNValidation,
    error: zhCNError,
  },
  'en-US': {
    common: enUSCommon,
    validation: enUSValidation,
    error: enUSError,
  },
}

// 支持的语言列表
export const SUPPORT_LOCALES = [
  { code: 'zh-CN', name: '简体中文', antd: 'zhCN' },
  { code: 'en-US', name: 'English', antd: 'enUS' },
] as const

export type LocaleCode = (typeof SUPPORT_LOCALES)[number]['code']

/**
 * 创建 i18n 实例（供主应用和子应用使用）
 * @param appMessages 应用专属语言包
 * @param locale 默认语言
 */
export function createAppI18n(
  appMessages: Record<string, any> = {},
  locale: LocaleCode = 'zh-CN',
): I18n {
  const messages: I18nOptions['messages'] = {}

  // 合并共享语言包和应用专属语言包
  const langs = Object.keys(sharedMessages) as (keyof typeof sharedMessages)[]
  for (const lang of langs) {
    messages[lang] = {
      ...sharedMessages[lang],
      ...(appMessages[lang] || {}),
    }
  }

  return createI18n({
    legacy: false, // 使用 Composition API 模式
    locale,
    fallbackLocale: 'zh-CN',
    messages,
    missingWarn: typeof process !== 'undefined' && process.env?.NODE_ENV === 'development',
    fallbackWarn: false,
  })
}

/**
 * 获取共享语言包（供 Module Federation 远程使用）
 */
export const getSharedMessages = () => sharedMessages

/**
 * 获取存储的语言偏好
 */
export function getStoredLocale(): LocaleCode {
  if (typeof window === 'undefined') return 'zh-CN'
  const stored = localStorage.getItem('locale') as LocaleCode
  const isValid = SUPPORT_LOCALES.some((l) => l.code === stored)
  return isValid ? stored : 'zh-CN'
}

/**
 * 设置语言偏好
 */
export function setStoredLocale(locale: LocaleCode): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('locale', locale)
  }
}

/**
 * 获取语言配置信息
 */
export function getLocaleConfig(code: LocaleCode) {
  return SUPPORT_LOCALES.find((l) => l.code === code)
}

// 重新导出 sync.ts 中的函数
export { broadcastLanguageChange, setGlobalEventBus, syncLanguage } from './sync'
