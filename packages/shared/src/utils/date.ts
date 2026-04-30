// 日期工具函数

// eslint-disable-next-line import/no-named-as-default-member
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/zh-cn'

// 配置 dayjs
dayjs.extend(relativeTime)
dayjs.locale('zh-cn')

/**
 * 格式化日期
 */
export function formatDate(
  date: dayjs.ConfigType,
  format = 'YYYY-MM-DD',
): string {
  return dayjs(date).format(format)
}

/**
 * 格式化日期时间
 */
export function formatDateTime(
  date: dayjs.ConfigType,
  format = 'YYYY-MM-DD HH:mm:ss',
): string {
  return dayjs(date).format(format)
}

/**
 * 相对时间
 */
export function formatRelativeTime(date: dayjs.ConfigType): string {
  return dayjs(date).fromNow()
}

/**
 * 获取今天日期范围
 */
export function getTodayRange(): [string, string] {
  const today = dayjs()
  return [today.startOf('day').format(), today.endOf('day').format()]
}

/**
 * 获取本周日期范围
 */
export function getWeekRange(): [string, string] {
  const today = dayjs()
  return [
    today.startOf('week').format(),
    today.endOf('week').format(),
  ]
}

/**
 * 获取本月日期范围
 */
export function getMonthRange(): [string, string] {
  const today = dayjs()
  return [
    today.startOf('month').format(),
    today.endOf('month').format(),
  ]
}

/**
 * 获取最近 N 天范围
 */
export function getRecentDaysRange(days: number): [string, string] {
  const today = dayjs()
  return [
    today.subtract(days - 1, 'day').startOf('day').format(),
    today.endOf('day').format(),
  ]
}

/**
 * 判断是否是今天
 */
export function isToday(date: dayjs.ConfigType): boolean {
  return dayjs(date).isSame(dayjs(), 'day')
}

/**
 * 判断是否是本周
 */
export function isThisWeek(date: dayjs.ConfigType): boolean {
  return dayjs(date).isSame(dayjs(), 'week')
}

/**
 * 判断是否是本月
 */
export function isThisMonth(date: dayjs.ConfigType): boolean {
  return dayjs(date).isSame(dayjs(), 'month')
}

/**
 * 获取时间戳
 */
export function getTimestamp(date?: dayjs.ConfigType): number {
  return dayjs(date).valueOf()
}

/**
 * 计算时间差（毫秒）
 */
export function getTimeDiff(start: dayjs.ConfigType, end: dayjs.ConfigType): number {
  return dayjs(end).diff(dayjs(start))
}

/**
 * 判断日期是否过期
 */
export function isExpired(date: dayjs.ConfigType): boolean {
  return dayjs(date).isBefore(dayjs())
}

export { dayjs }
