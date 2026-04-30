import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  debounce,
  deepClone,
  deepMerge,
  delay,
  formatFileSize,
  isArray,
  isBoolean,
  isEmpty,
  isFunction,
  isNumber,
  isObject,
  isString,
  objectToQueryString,
  queryStringToObject,
  randomString,
  throttle,
  uuid,
} from '../common'

describe('common utils', () => {
  describe('debounce', () => {
    beforeEach(() => {
      vi.useFakeTimers()
    })

    it('should debounce function calls', () => {
      const fn = vi.fn()
      const debouncedFn = debounce(fn, 100)

      debouncedFn()
      debouncedFn()
      debouncedFn()

      expect(fn).not.toHaveBeenCalled()

      vi.advanceTimersByTime(100)

      expect(fn).toHaveBeenCalledTimes(1)
    })
  })

  describe('throttle', () => {
    beforeEach(() => {
      vi.useFakeTimers()
    })

    it('should throttle function calls', () => {
      const fn = vi.fn()
      const throttledFn = throttle(fn, 100)

      throttledFn()
      throttledFn()
      throttledFn()

      expect(fn).toHaveBeenCalledTimes(1)
    })
  })

  describe('deepClone', () => {
    it('should clone primitive values', () => {
      expect(deepClone(1)).toBe(1)
      expect(deepClone('string')).toBe('string')
      expect(deepClone(null)).toBe(null)
    })

    it('should clone arrays', () => {
      const arr = [1, 2, { a: 3 }]
      const cloned = deepClone(arr)

      expect(cloned).toEqual(arr)
      expect(cloned).not.toBe(arr)
      expect(cloned[2]).not.toBe(arr[2])
    })

    it('should clone objects', () => {
      const obj = { a: 1, b: { c: 2 } }
      const cloned = deepClone(obj)

      expect(cloned).toEqual(obj)
      expect(cloned).not.toBe(obj)
      expect(cloned.b).not.toBe(obj.b)
    })

    it('should clone Date objects', () => {
      const date = new Date('2026-03-25')
      const cloned = deepClone(date)

      expect(cloned).toEqual(date)
      expect(cloned).not.toBe(date)
    })

    it('should clone RegExp objects', () => {
      const regex = /test/gi
      const cloned = deepClone(regex)

      expect(cloned.source).toBe(regex.source)
      expect(cloned.flags).toBe(regex.flags)
      expect(cloned).not.toBe(regex)
    })
  })

  describe('deepMerge', () => {
    it('should merge objects deeply', () => {
      const target = { a: 1, b: { c: 2, d: 3 } }
      const source = { b: { c: 10 }, e: 4 } as unknown as Partial<typeof target>

      const result = deepMerge(target, source)

      expect(result).toEqual({ a: 1, b: { c: 10, d: 3 }, e: 4 })
    })

    it('should not mutate target', () => {
      const target = { a: 1 }
      const source = { b: 2 } as unknown as Partial<typeof target>

      deepMerge(target, source)

      expect(target).toEqual({ a: 1 })
    })
  })

  describe('delay', () => {
    beforeEach(() => {
      vi.useFakeTimers()
    })

    it('should delay execution', async () => {
      const promise = delay(100)

      vi.advanceTimersByTime(100)

      await expect(promise).resolves.toBeUndefined()
    })
  })

  describe('uuid', () => {
    it('should generate valid UUID', () => {
      const id = uuid()
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

      expect(id).toMatch(uuidRegex)
    })

    it('should generate unique UUIDs', () => {
      const ids = new Set(Array.from({ length: 100 }, () => uuid()))
      expect(ids.size).toBe(100)
    })
  })

  describe('randomString', () => {
    it('should generate string of specified length', () => {
      expect(randomString(8).length).toBe(8)
      expect(randomString(16).length).toBe(16)
    })

    it('should default to 8 characters', () => {
      expect(randomString().length).toBe(8)
    })
  })

  describe('isEmpty', () => {
    it('should return true for null', () => {
      expect(isEmpty(null)).toBe(true)
    })

    it('should return true for undefined', () => {
      expect(isEmpty(undefined)).toBe(true)
    })

    it('should return true for empty string', () => {
      expect(isEmpty('')).toBe(true)
      expect(isEmpty('   ')).toBe(true)
    })

    it('should return true for empty array', () => {
      expect(isEmpty([])).toBe(true)
    })

    it('should return true for empty object', () => {
      expect(isEmpty({})).toBe(true)
    })

    it('should return false for non-empty values', () => {
      expect(isEmpty('text')).toBe(false)
      expect(isEmpty([1])).toBe(false)
      expect(isEmpty({ a: 1 })).toBe(false)
      expect(isEmpty(0)).toBe(false)
    })
  })

  describe('type checks', () => {
    it('isFunction', () => {
      expect(isFunction(() => {})).toBe(true)
      expect(isFunction(function () {})).toBe(true)
      expect(isFunction('string')).toBe(false)
    })

    it('isObject', () => {
      expect(isObject({})).toBe(true)
      expect(isObject({ a: 1 })).toBe(true)
      expect(isObject(null)).toBe(false)
      expect(isObject([])).toBe(false)
    })

    it('isArray', () => {
      expect(isArray([])).toBe(true)
      expect(isArray([1, 2])).toBe(true)
      expect(isArray({})).toBe(false)
    })

    it('isString', () => {
      expect(isString('text')).toBe(true)
      expect(isString(123)).toBe(false)
    })

    it('isNumber', () => {
      expect(isNumber(123)).toBe(true)
      expect(isNumber(NaN)).toBe(false)
      expect(isNumber('123')).toBe(false)
    })

    it('isBoolean', () => {
      expect(isBoolean(true)).toBe(true)
      expect(isBoolean(false)).toBe(true)
      expect(isBoolean(1)).toBe(false)
    })
  })

  describe('objectToQueryString', () => {
    it('should convert object to query string', () => {
      const obj = { name: 'test', age: 20 }
      const result = objectToQueryString(obj)

      expect(result).toContain('name=test')
      expect(result).toContain('age=20')
    })

    it('should filter empty values', () => {
      const obj = { name: 'test', empty: '', null: null, undefined: undefined }
      const result = objectToQueryString(obj)

      expect(result).toBe('name=test')
    })

    it('should encode special characters', () => {
      const obj = { name: 'test value' }
      const result = objectToQueryString(obj)

      expect(result).toBe('name=test%20value')
    })
  })

  describe('queryStringToObject', () => {
    it('should parse query string to object', () => {
      const result = queryStringToObject('name=test&age=20')

      expect(result).toEqual({ name: 'test', age: '20' })
    })

    it('should handle leading ?', () => {
      const result = queryStringToObject('?name=test')

      expect(result).toEqual({ name: 'test' })
    })

    it('should return empty object for empty string', () => {
      expect(queryStringToObject('')).toEqual({})
    })
  })

  describe('formatFileSize', () => {
    it('should format bytes', () => {
      expect(formatFileSize(0)).toBe('0 B')
      expect(formatFileSize(500)).toBe('500 B')
    })

    it('should format kilobytes', () => {
      expect(formatFileSize(1024)).toBe('1 KB')
      expect(formatFileSize(1536)).toBe('1.5 KB')
    })

    it('should format megabytes', () => {
      expect(formatFileSize(1024 * 1024)).toBe('1 MB')
    })

    it('should format gigabytes', () => {
      expect(formatFileSize(1024 * 1024 * 1024)).toBe('1 GB')
    })
  })
})
