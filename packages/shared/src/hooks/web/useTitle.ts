// 页面标题 Hook

import type { MaybeRef } from 'vue'
import { ref, watch, onMounted, onUnmounted , unref } from 'vue'

import { APP_NAME } from '../../constants'

const DEFAULT_TITLE = APP_NAME
const titleSuffix = ''

/**
 * 页面标题 Hook
 */
export function useTitle(newTitle?: MaybeRef<string>) {
  const title = ref(unref(newTitle) || document.title)

  const updateTitle = (t: string) => {
    document.title = t ? `${t}${titleSuffix}` : DEFAULT_TITLE
  }

  if (newTitle) {
    watch(
      () => unref(newTitle),
      (newVal) => {
        title.value = newVal
        updateTitle(newVal)
      },
      { immediate: true },
    )
  }

  const setTitle = (t: string) => {
    title.value = t
    updateTitle(t)
  }

  const resetTitle = () => {
    setTitle(DEFAULT_TITLE)
  }

  return {
    title,
    setTitle,
    resetTitle,
  }
}

/**
 * 页面 Favicon Hook
 */
export function useFavicon(href?: string) {
  const favicon = ref(href || '')

  const updateFavicon = (src: string) => {
    const link: HTMLLinkElement =
      document.querySelector("link[rel*='icon']") || document.createElement('link')
    link.type = 'image/x-icon'
    link.rel = 'shortcut icon'
    link.href = src
    document.getElementsByTagName('head')[0].appendChild(link)
  }

  watch(favicon, (newVal) => {
    if (newVal) {
      updateFavicon(newVal)
    }
  })

  const setFavicon = (src: string) => {
    favicon.value = src
  }

  return {
    favicon,
    setFavicon,
  }
}

/**
 * 网络状态 Hook
 */
export function useOnline() {
  const isOnline = ref(navigator.onLine)

  const updateOnline = () => {
    isOnline.value = navigator.onLine
  }

  onMounted(() => {
    window.addEventListener('online', updateOnline)
    window.addEventListener('offline', updateOnline)
  })

  onUnmounted(() => {
    window.removeEventListener('online', updateOnline)
    window.removeEventListener('offline', updateOnline)
  })

  return isOnline
}
