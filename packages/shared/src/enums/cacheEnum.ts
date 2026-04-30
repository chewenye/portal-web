// 缓存相关枚举

/**
 * 缓存键
 */
export enum CacheKey {
  // Token
  TOKEN = 'ACCESS_TOKEN',
  REFRESH_TOKEN = 'REFRESH_TOKEN',
  SUB_ACCOUNT_TOKEN = 'SUB_ACCOUNT_TOKEN',

  // 用户信息
  USER_INFO = 'USER_INFO',
  USER_PERMISSIONS = 'USER_PERMISSIONS',
  USER_ROLES = 'USER_ROLES',

  // 主题
  THEME = 'APP_THEME',
  LAYOUT = 'APP_LAYOUT',

  // 语言
  LOCALE = 'APP_LOCALE',

  // 侧边栏
  SIDEBAR_COLLAPSED = 'SIDEBAR_COLLAPSED',

  // 标签页
  TABS = 'TABS',
  ACTIVE_TAB = 'ACTIVE_TAB',
}

/**
 * 缓存存储类型
 */
export enum CacheStorage {
  LOCAL = 'localStorage',
  SESSION = 'sessionStorage',
  MEMORY = 'memory',
}

/**
 * 缓存配置
 */
export interface CacheOption {
  key: string
  storage: CacheStorage
  expire?: number // 过期时间（秒）
}
