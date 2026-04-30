// Global type declarations

declare const process: {
  env: {
    /** 环境标识 (development | uat | production) */
    NODE_ENV: 'development' | 'uat' | 'production'
    /** 应用名称（从 config/app.config.cjs 注入） */
    APP_NAME: string
    /** 应用标题（从 .env.* 读取） */
    APP_TITLE: string
    /** 应用版本（从 config/app.config.cjs 注入） */
    APP_VERSION: string
    /** 子应用端口配置（格式: sub_user:8901,sub_order:8902） */
    APP_PORTS: string
    /** 后端 API 基础地址 (必填) */
    API_URL: string
    /** 请求超时时间 (毫秒) */
    API_TIMEOUT: string
    /** WebSocket 服务地址 (必填) */
    WS_URL: string
    /** 是否启用 Mock 数据 */
    MOCK_ENABLED: string
    /** 是否启用主题切换 */
    FEATURE_THEME: string
    /** 是否启用国际化 */
    FEATURE_I18N: string
  }
}

// Window extensions
declare global {
  interface Window {
    __APP_INFO__: {
      version: string
      buildTime: string
    }
    // Module Federation containers
    sub_user?: any
    sub_order?: any
    sub_dashboard?: any
  }

  // Vue custom properties
  interface ComponentCustomProperties {
    $t: (key: string, ...args: any[]) => string
  }
}

// Vue module extensions
declare module '*.vue' {
  import type { DefineComponent } from 'vue'

  const component: DefineComponent<object, object, unknown>
  export default component
}

// Allow JSON imports
declare module '*.json' {
  const value: unknown
  export default value
}

export {}
