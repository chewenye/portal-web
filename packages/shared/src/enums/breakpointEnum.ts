// 响应式断点枚举

/**
 * 断点类型
 */
export enum BreakpointEnum {
  XS = 'xs', // < 576px
  SM = 'sm', // >= 576px
  MD = 'md', // >= 768px
  LG = 'lg', // >= 992px
  XL = 'xl', // >= 1200px
  XXL = 'xxl', // >= 1600px
}

/**
 * 断点宽度映射
 */
export const breakpointMap: Record<BreakpointEnum, number> = {
  [BreakpointEnum.XS]: 480,
  [BreakpointEnum.SM]: 576,
  [BreakpointEnum.MD]: 768,
  [BreakpointEnum.LG]: 992,
  [BreakpointEnum.XL]: 1200,
  [BreakpointEnum.XXL]: 1600,
}

/**
 * 断点设备类型
 */
export type DeviceType = 'mobile' | 'tablet' | 'desktop'

/**
 * 根据宽度获取断点
 */
export function getBreakpointByWidth(width: number): BreakpointEnum {
  if (width < breakpointMap[BreakpointEnum.SM]) {
    return BreakpointEnum.XS
  }
  if (width < breakpointMap[BreakpointEnum.MD]) {
    return BreakpointEnum.SM
  }
  if (width < breakpointMap[BreakpointEnum.LG]) {
    return BreakpointEnum.MD
  }
  if (width < breakpointMap[BreakpointEnum.XL]) {
    return BreakpointEnum.LG
  }
  if (width < breakpointMap[BreakpointEnum.XXL]) {
    return BreakpointEnum.XL
  }
  return BreakpointEnum.XXL
}

/**
 * 根据断点获取设备类型
 */
export function getDeviceTypeByBreakpoint(breakpoint: BreakpointEnum): DeviceType {
  if ([BreakpointEnum.XS, BreakpointEnum.SM].includes(breakpoint)) {
    return 'mobile'
  }
  if (breakpoint === BreakpointEnum.MD) {
    return 'tablet'
  }
  return 'desktop'
}
