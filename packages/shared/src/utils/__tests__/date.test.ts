import dayjs from 'dayjs'
import { describe, expect, it } from 'vitest'

import {
  formatDate,
  formatDateTime,
  formatRelativeTime,
  getMonthRange,
  getTimeDiff,
  getTimestamp,
  getTodayRange,
  getWeekRange,
  isExpired,
  isToday,
} from '../date'

describe('date utils', () => {
  describe('formatDate', () => {
    it('should format date with default format', () => {
      const date = new Date('2026-03-25')
      expect(formatDate(date)).toBe('2026-03-25')
    })

    it('should format date with custom format', () => {
      const date = new Date('2026-03-25T10:30:00')
      expect(formatDate(date, 'YYYY/MM/DD')).toBe('2026/03/25')
    })
  })

  describe('formatDateTime', () => {
    it('should format datetime with default format', () => {
      const date = new Date('2026-03-25T10:30:45')
      expect(formatDateTime(date)).toBe('2026-03-25 10:30:45')
    })

    it('should format datetime with custom format', () => {
      const date = new Date('2026-03-25T10:30:45')
      expect(formatDateTime(date, 'YYYY-MM-DD HH:mm')).toBe('2026-03-25 10:30')
    })
  })

  describe('formatRelativeTime', () => {
    it('should return relative time string', () => {
      const now = new Date()
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000)
      expect(formatRelativeTime(oneHourAgo)).toContain('小时前')
    })
  })

  describe('getTodayRange', () => {
    it('should return today date range', () => {
      const [start, end] = getTodayRange()
      const today = dayjs()

      expect(dayjs(start).isSame(today, 'day')).toBe(true)
      expect(dayjs(end).isSame(today, 'day')).toBe(true)
    })
  })

  describe('getWeekRange', () => {
    it('should return current week range', () => {
      const [start, end] = getWeekRange()
      const today = dayjs()

      expect(dayjs(start).isSame(today, 'week')).toBe(true)
      expect(dayjs(end).isSame(today, 'week')).toBe(true)
    })
  })

  describe('getMonthRange', () => {
    it('should return current month range', () => {
      const [start, end] = getMonthRange()
      const today = dayjs()

      expect(dayjs(start).isSame(today, 'month')).toBe(true)
      expect(dayjs(end).isSame(today, 'month')).toBe(true)
    })
  })

  describe('isToday', () => {
    it('should return true for today', () => {
      expect(isToday(new Date())).toBe(true)
    })

    it('should return false for yesterday', () => {
      const yesterday = dayjs().subtract(1, 'day').toDate()
      expect(isToday(yesterday)).toBe(false)
    })
  })

  describe('isExpired', () => {
    it('should return true for past date', () => {
      const pastDate = dayjs().subtract(1, 'day').toDate()
      expect(isExpired(pastDate)).toBe(true)
    })

    it('should return false for future date', () => {
      const futureDate = dayjs().add(1, 'day').toDate()
      expect(isExpired(futureDate)).toBe(false)
    })
  })

  describe('getTimestamp', () => {
    it('should return timestamp for date', () => {
      const date = new Date('2026-03-25T10:30:00')
      const timestamp = getTimestamp(date)
      expect(typeof timestamp).toBe('number')
      expect(timestamp).toBeGreaterThan(0)
    })

    it('should return current timestamp when no date provided', () => {
      const timestamp = getTimestamp()
      expect(typeof timestamp).toBe('number')
      expect(timestamp).toBeGreaterThan(0)
    })
  })

  describe('getTimeDiff', () => {
    it('should calculate time difference in milliseconds', () => {
      const start = new Date('2026-03-25T10:00:00')
      const end = new Date('2026-03-25T10:01:00')
      const diff = getTimeDiff(start, end)
      expect(diff).toBe(60000) // 1 minute in ms
    })
  })
})
