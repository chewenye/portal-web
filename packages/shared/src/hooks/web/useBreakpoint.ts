// 响应式断点 Hook

import { ref, computed, onMounted, onUnmounted } from 'vue'


import { BreakpointEnum, getBreakpointByWidth, getDeviceTypeByBreakpoint } from '../../enums/breakpointEnum'
import type { DeviceType } from '../../enums/breakpointEnum'
import { throttle } from '../../utils/common'

/**
 * 断点 Hook
 */
export function useBreakpoint() {
  const breakpoint = ref<BreakpointEnum>(BreakpointEnum.MD)
  const width = ref<number>(0)
  const height = ref<number>(0)

  const updateBreakpoint = () => {
    width.value = window.innerWidth
    height.value = window.innerHeight
    breakpoint.value = getBreakpointByWidth(width.value)
  }

  const throttledUpdate = throttle(updateBreakpoint, 150)

  onMounted(() => {
    updateBreakpoint()
    window.addEventListener('resize', throttledUpdate)
  })

  onUnmounted(() => {
    window.removeEventListener('resize', throttledUpdate)
  })

  const isMobile = computed(() =>
    [BreakpointEnum.XS, BreakpointEnum.SM].includes(breakpoint.value),
  )

  const isTablet = computed(() => breakpoint.value === BreakpointEnum.MD)

  const isDesktop = computed(() =>
    [BreakpointEnum.LG, BreakpointEnum.XL, BreakpointEnum.XXL].includes(breakpoint.value),
  )

  const deviceType = computed<DeviceType>(() =>
    getDeviceTypeByBreakpoint(breakpoint.value),
  )

  const isXs = computed(() => breakpoint.value === BreakpointEnum.XS)
  const isSm = computed(() => breakpoint.value === BreakpointEnum.SM)
  const isMd = computed(() => breakpoint.value === BreakpointEnum.MD)
  const isLg = computed(() => breakpoint.value === BreakpointEnum.LG)
  const isXl = computed(() => breakpoint.value === BreakpointEnum.XL)
  const isXxl = computed(() => breakpoint.value === BreakpointEnum.XXL)

  return {
    breakpoint,
    width,
    height,
    isMobile,
    isTablet,
    isDesktop,
    deviceType,
    isXs,
    isSm,
    isMd,
    isLg,
    isXl,
    isXxl,
  }
}

/**
 * 媒体查询 Hook
 */
export function useMediaQuery(query: string) {
  const matches = ref(false)

  const update = () => {
    const mediaQuery = window.matchMedia(query)
    matches.value = mediaQuery.matches
  }

  onMounted(() => {
    update()
    const mediaQuery = window.matchMedia(query)
    mediaQuery.addEventListener('change', update)
  })

  onUnmounted(() => {
    const mediaQuery = window.matchMedia(query)
    mediaQuery.removeEventListener('change', update)
  })

  return matches
}

/**
 * 窗口大小 Hook
 */
export function useWindowSize() {
  const width = ref(window.innerWidth)
  const height = ref(window.innerHeight)

  const update = () => {
    width.value = window.innerWidth
    height.value = window.innerHeight
  }

  onMounted(() => {
    window.addEventListener('resize', update)
  })

  onUnmounted(() => {
    window.removeEventListener('resize', update)
  })

  return { width, height }
}
