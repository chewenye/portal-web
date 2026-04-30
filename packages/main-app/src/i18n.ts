import type { Composer, I18n } from 'vue-i18n'

let i18nInstance: I18n | null = null

export function setI18n(i18n: I18n) {
  i18nInstance = i18n
}

export function useI18nGlobal(): Composer | null {
  if (!i18nInstance) return null
  return i18nInstance.global as Composer
}
