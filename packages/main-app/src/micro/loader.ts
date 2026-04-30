// 远程组件加载器 - Module Federation 动态加载
// 自行注入 remoteEntry.js 脚本，不依赖 webpack MF remote 解析

import { microFrontendDefaults } from '@portal-web/shared/config/project.config'
import { defineAsyncComponent, type Component } from 'vue'

import RemoteError from '@/components/RemoteError.vue'
import RemoteLoading from '@/components/RemoteLoading.vue'

/**
 * 远程组件缓存
 */
const remoteCache = new Map<string, any>()

/**
 * 加载状态追踪（去重并发请求）
 */
const loadingStates = new Map<string, Promise<any>>()

/**
 * 脚本注入去重（防止重复创建 script 标签）
 */
const scriptLoadPromises = new Map<string, Promise<void>>()

/**
 * 共享作用域初始化标志
 */
let shareScopeInitialized = false

/**
 * 调试模式开关
 */
const isDev = process.env.NODE_ENV === 'development'

/**
 * 获取子应用 remoteEntry URL
 *
 * 开发环境: 从 APP_PORTS (DefinePlugin 注入) 解析端口
 * 生产环境: 使用相对路径 /sub-{name}/remoteEntry.js
 */
function getRemoteEntryUrl(moduleName: string): string {
  const appPorts = process.env.APP_PORTS || ''

  // 开发环境: APP_PORTS 格式为 "sub_user:8901,sub_order:8902,sub_dashboard:8903"
  if (appPorts) {
    const entry = appPorts.split(',').find((p) => p.startsWith(`${moduleName}:`))
    if (entry) {
      const port = entry.split(':')[1]
      return `http://localhost:${port}/remoteEntry.js`
    }
  }

  // 生产/UAT: 相对路径
  const shortName = moduleName.replace('sub_', '')
  return `/sub-${shortName}/remoteEntry.js`
}

/**
 * 确保共享作用域已初始化（只需执行一次）
 *
 * webpack 5 中 __webpack_share_scopes__ 不会被自动暴露到 window 上，
 * 它存在于 webpack runtime 内部的 __webpack_require__.S 中。
 * 由于 loader.ts 在主应用 bundle 内编译，可以通过全局变量
 * __webpack_share_scopes__ 访问（webpack runtime 会解析为内部引用），
 * 但 window.__webpack_share_scopes__ 不存在。
 *
 * 修复：初始化后将 share scope 暴露到 window 上，供 container.init 使用。
 */
async function ensureShareScopeInitialized(): Promise<void> {
  if (shareScopeInitialized) return

  // 调用 webpack runtime 初始化 share scope
  if (typeof (window as any).__webpack_init_sharing__ === 'function') {
    await (window as any).__webpack_init_sharing__('default')
  }

  // webpack 5: __webpack_share_scopes__ 在 runtime 内部，不在 window 上
  // 需要从 webpack runtime 暴露到 window 上供远程容器使用
  // @ts-expect-error webpack runtime global
  const shareScopes = typeof __webpack_share_scopes__ !== 'undefined' ? __webpack_share_scopes__ : undefined
  if (shareScopes && !(window as any).__webpack_share_scopes__) {
    ;(window as any).__webpack_share_scopes__ = shareScopes
  }

  if (isDev) {
    const shareScope = (window as any).__webpack_share_scopes__?.default
    if (shareScope) {
      const keys = Object.keys(shareScope)
      console.log('[Micro] Share scope initialized with modules:', keys.join(', '))
    } else {
      console.warn('[Micro] Share scope is empty — shared dependency resolution may fail')
    }
  }

  shareScopeInitialized = true
}

/**
 * 生成诊断信息
 */
function buildDiagnosticMessage(moduleName: string): string {
  const scripts = Array.from(document.querySelectorAll('script[src*="remoteEntry"]'))
  const scriptSrcs = scripts.map((s) => s.getAttribute('src')).filter(Boolean)
  const container = (window as any)[moduleName]
  const containerType =
    container === undefined ? 'undefined' : container === null ? 'null' : typeof container

  return (
    `[Micro] Container "${moduleName}" not available (type: ${containerType}).\n` +
    `  Possible causes:\n` +
    `  1. Sub-app dev server is not running → run 'pnpm dev:all'\n` +
    `  2. Port mismatch → check apps.config.ts for ${moduleName}\n` +
    `  3. Build error in sub-app → check sub-app console\n` +
    `  Diagnostics:\n` +
    `  - remoteEntry scripts (${scripts.length}): ${scriptSrcs.length > 0 ? scriptSrcs.join(', ') : 'none'}\n` +
    `  - container value: ${JSON.stringify(container)?.slice(0, 200)}\n` +
    `  - has init: ${typeof container?.init === 'function'}\n` +
    `  - has get: ${typeof container?.get === 'function'}`
  )
}

/**
 * 等待 MF 容器就绪（轮询检查）
 *
 * remoteEntry.js onload 仅表示资源下载完成，
 * MF 容器初始化可能需要额外的微任务。
 * 通过轮询确保容器真正可用（具备 get 方法）。
 */
function waitForContainer(moduleName: string, timeout = microFrontendDefaults.waitForContainerTimeout): Promise<void> {
  return new Promise((resolve, reject) => {
    const start = Date.now()

    const check = () => {
      const container = (window as any)[moduleName]
      if (container && typeof container.get === 'function') {
        resolve()
        return
      }

      if (Date.now() - start > timeout) {
        reject(new Error(buildDiagnosticMessage(moduleName)))
        return
      }

      setTimeout(check, 50)
    }

    check()
  })
}

/**
 * 预加载子应用的 webpack chunks（兼容性保底）
 *
 * 开发环境: 子应用使用 splitChunks: false，不存在 chunk 文件，跳过预加载
 * 生产环境: 作为向后兼容的安全措施，如果子应用仍有 split chunks，
 *           尝试预加载以确保容器可用。
 *
 * 注意：预加载失败不会中断流程（静默忽略 404）。
 */
async function preloadWebpackChunks(baseUrl: string): Promise<void> {
  // 开发环境下子应用禁用 splitChunks，不存在 chunk 文件
  if (isDev) return

  const chunkUrls = [`${baseUrl}js/chunk-vendors.js`]

  await Promise.all(
    chunkUrls.map((chunkUrl) => {
      if (document.querySelector(`script[src="${chunkUrl}"]`)) {
        return Promise.resolve()
      }

      return new Promise<void>((resolve) => {
        const script = document.createElement('script')
        script.src = chunkUrl
        script.onload = () => {
          if (isDev) console.log(`[Micro] Preloaded chunk: ${chunkUrl}`)
          resolve()
        }
        script.onerror = () => {
          script.remove()
          resolve()
        }
        document.head.appendChild(script)
      })
    }),
  )
}

/**
 * 注入 remoteEntry 脚本并等待容器可用
 *
 * 去重机制：
 * 1. 容器已就绪（有 get 方法）→ 直接返回
 * 2. 正在加载中 → 复用已有 Promise
 * 3. DOM 中已有 script 标签 → 等待容器就绪
 * 4. 完全全新 → 预加载 chunks → 创建 script 并等待
 */
function injectScriptAndWait(moduleName: string): Promise<void> {
  // 1. 容器已完全可用 → 直接返回
  const existing = (window as any)[moduleName]
  if (existing && typeof existing.get === 'function') {
    return Promise.resolve()
  }

  // 2. 已有进行中的加载 → 复用 Promise
  if (scriptLoadPromises.has(moduleName)) {
    return scriptLoadPromises.get(moduleName)!
  }

  const url = getRemoteEntryUrl(moduleName)

  const promise = (async (): Promise<void> => {
    // 3. 检查 DOM 中是否已有同 src 的 script
    const existingScript = document.querySelector(`script[src="${url}"]`)

    if (existingScript) {
      // 已有 script 标签，只等容器就绪
      await waitForContainer(moduleName)
      return
    }

    // 4. 预加载 webpack chunks（必须在 remoteEntry.js 之前完成）
    const baseUrl = new URL(url).origin + '/'
    await preloadWebpackChunks(baseUrl)

    // 5. 创建 remoteEntry script
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement('script')
      script.src = url

      script.onload = () => {
        if (isDev) console.log(`[Micro] Script loaded: ${url}`)
        // 等待容器真正就绪（MF 初始化可能需要额外 tick）
        waitForContainer(moduleName).then(resolve).catch(reject)
      }

      script.onerror = () => {
        script.remove()
        reject(new Error(`[Micro] Failed to load remoteEntry from ${url}. Ensure "${moduleName}" dev server is running.`))
      }

      document.head.appendChild(script)
    })
  })().finally(() => {
    scriptLoadPromises.delete(moduleName)
  })

  scriptLoadPromises.set(moduleName, promise)
  return promise
}

/**
 * 指数退避重试
 * @param fn 要重试的异步操作
 * @param maxRetries 最大重试次数
 * @param baseDelay 基础延迟 (ms)
 */
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  baseDelay = 1000,
): Promise<T> {
  let lastError: Error | undefined

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))

      if (attempt < maxRetries) {
        const delay = baseDelay * Math.pow(2, attempt - 1)
        if (isDev) {
          console.warn(
            `[Micro] Attempt ${attempt}/${maxRetries} failed, retrying in ${delay}ms...`,
            lastError.message,
          )
        }
        await new Promise((r) => setTimeout(r, delay))
      }
    }
  }

  throw lastError!
}

/**
 * 加载远程组件
 *
 * 流程:
 * 1. 注入 remoteEntry.js 脚本 → 等待容器就绪（带轮询验证）
 * 2. 初始化共享作用域 → 初始化容器 → 获取组件
 * 3. 获取组件失败时自动重试（仅 container.get 操作）
 *
 * @param moduleName 子应用名称 (如 sub_dashboard)
 * @param componentName 组件名称 (如 Dashboard)
 * @returns Vue 组件
 */
export async function loadRemoteComponent(moduleName: string, componentName: string): Promise<any> {
  const cacheKey = `${moduleName}/${componentName}`

  // 检查缓存
  if (remoteCache.has(cacheKey)) {
    return remoteCache.get(cacheKey)
  }

  // 检查是否正在加载（去重）
  if (loadingStates.has(cacheKey)) {
    return loadingStates.get(cacheKey)!
  }

  const loadPromise = (async () => {
    try {
      // Step 1: 注入 remoteEntry 脚本并等待容器就绪
      if (isDev) console.log(`[Micro] Loading ${cacheKey}...`)
      await injectScriptAndWait(moduleName)

      // Step 2: 获取容器
      const container = (window as any)[moduleName]
      if (!container || typeof container.get !== 'function') {
        throw new Error(buildDiagnosticMessage(moduleName))
      }

      // Step 3: 初始化共享作用域
      await ensureShareScopeInitialized()

      // Step 4: 初始化容器（幂等，重复调用安全）
      if (typeof container.init === 'function') {
        const shareScope = (window as any).__webpack_share_scopes__?.default
        if (shareScope) {
          try {
            await container.init(shareScope)
            if (isDev) console.log(`[Micro] Container "${moduleName}" initialized with share scope`)
          } catch (initError) {
            const msg = initError instanceof Error ? initError.message : String(initError)
            // "already initialized" 是正常的幂等调用，其他错误需要记录
            if (!msg.includes('already') && !msg.includes('initialized')) {
              console.error(`[Micro] Container "${moduleName}" init failed:`, msg)
            }
          }
        } else if (isDev) {
          console.warn(`[Micro] No share scope available when initializing "${moduleName}"`)
        }
      }

      // Step 5: 获取暴露的组件（带重试，仅针对 get 操作）
      const component = await retryWithBackoff(async () => {
        const factory = await container.get(`./${componentName}`)
        if (!factory) {
          throw new Error(`[Micro] Component "./${componentName}" not found in "${moduleName}"`)
        }
        const mod = factory()
        return mod.default || mod
      })

      if (isDev) {
        console.log(`[Micro] ${cacheKey} loaded successfully`)
      }
      remoteCache.set(cacheKey, component)
      return component
    } catch (error) {
      console.error(`[Micro] Failed to load ${cacheKey}:`, error)
      throw error
    } finally {
      loadingStates.delete(cacheKey)
    }
  })()

  loadingStates.set(cacheKey, loadPromise)
  return loadPromise
}

/**
 * 创建远程异步组件（用于 Vue Router component 配置）
 *
 * 使用 defineAsyncComponent 提供内置的 loading/error/retry 状态管理。
 * 注意：Layout 中不应再使用 Suspense 包裹，避免与 defineAsyncComponent 冲突。
 */
export function createRemoteAsyncComponent(
  moduleName: string,
  componentName: string,
): Component {
  return defineAsyncComponent({
    loader: () => loadRemoteComponent(moduleName, componentName),
    loadingComponent: RemoteLoading,
    errorComponent: RemoteError,
    delay: 200,
    timeout: microFrontendDefaults.loadTimeout,
    onError(_error, retry, fail, attempts) {
      if (attempts <= 3) {
        retry()
      } else {
        fail()
      }
    },
  })
}

/**
 * 预加载子应用
 */
export async function preloadSubApp(appName: string): Promise<void> {
  try {
    await injectScriptAndWait(appName)
  } catch (e) {
    console.warn(`[Micro] Preload ${appName} failed:`, (e as Error).message)
  }
}

/**
 * 清除缓存
 */
export function clearRemoteCache(): void {
  remoteCache.clear()
  loadingStates.clear()
  scriptLoadPromises.clear()
  shareScopeInitialized = false
}

/**
 * 获取缓存状态
 */
export function getCacheStatus(): { size: number; keys: string[] } {
  return {
    size: remoteCache.size,
    keys: Array.from(remoteCache.keys()),
  }
}
