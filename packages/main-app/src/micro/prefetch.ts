import { microFrontendDefaults } from '@portal-web/shared/config/project.config'

import { preloadSubApp } from './loader'

const PREFETCH_DELAY = microFrontendDefaults.prefetchDelay
const PREFETCH_ORDER = [...microFrontendDefaults.prefetchOrder]

let prefetched = false

export function scheduleRoutePrefetch(): void {
  if (prefetched) return
  prefetched = true

  const callback = () => {
    for (const appName of PREFETCH_ORDER) {
      preloadSubApp(appName).catch(() => {})
    }
  }

  if ('requestIdleCallback' in window) {
    setTimeout(() => {
      requestIdleCallback(callback, { timeout: microFrontendDefaults.prefetchTimeout })
    }, PREFETCH_DELAY)
    return
  }

  setTimeout(callback, PREFETCH_DELAY + 1000)
}
