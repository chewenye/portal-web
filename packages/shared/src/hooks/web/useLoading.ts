// 加载状态 Hook

import { ref, computed } from 'vue'

/**
 * 加载状态 Hook
 */
export function useLoading(initLoading = false) {
  const loading = ref(initLoading)

  const startLoading = () => {
    loading.value = true
  }

  const stopLoading = () => {
    loading.value = false
  }

  const toggleLoading = () => {
    loading.value = !loading.value
  }

  const isLoading = computed(() => loading.value)

  return {
    loading,
    isLoading,
    startLoading,
    stopLoading,
    toggleLoading,
  }
}

/**
 * 异步加载 Hook
 */
export function useAsyncLoading<T>(
  asyncFn: (...args: any[]) => Promise<T>,
  initialLoading = false,
) {
  const loading = ref(initialLoading)
  const error = ref<Error | null>(null)
  const data = ref<T | null>(null)

  const execute = async (...args: any[]): Promise<T | null> => {
    loading.value = true
    error.value = null

    try {
      const result = await asyncFn(...args)
      data.value = result
      return result
    } catch (e) {
      error.value = e as Error
      return null
    } finally {
      loading.value = false
    }
  }

  return {
    loading,
    error,
    data,
    execute,
  }
}

/**
 * 全局加载 Hook
 */
let globalLoadingCount = 0
const globalLoadingRef = ref(false)

export function useGlobalLoading() {
  const start = () => {
    globalLoadingCount++
    globalLoadingRef.value = true
  }

  const stop = () => {
    globalLoadingCount--
    if (globalLoadingCount <= 0) {
      globalLoadingCount = 0
      globalLoadingRef.value = false
    }
  }

  return {
    globalLoading: globalLoadingRef,
    startGlobalLoading: start,
    stopGlobalLoading: stop,
  }
}
