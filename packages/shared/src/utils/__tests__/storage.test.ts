import { beforeEach, describe, expect, it, vi } from 'vitest'

import { CacheStorage } from '../../enums/cacheEnum'
import {
  clearStorage,
  getStorage,
  getStorageKeys,
  local,
  removeStorage,
  session,
  setStorage,
} from '../storage'

// Mock localStorage and sessionStorage
const createStorageMock = () => {
  let store: Record<string, string> = {}
  return {
    store,
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key]
    }),
    clear: vi.fn(() => {
      store = {}
    }),
    get length() {
      return Object.keys(store).length
    },
    key: vi.fn((index: number) => Object.keys(store)[index] || null),
  }
}

describe('storage utils', () => {
  let localStorageMock: ReturnType<typeof createStorageMock>
  let sessionStorageMock: ReturnType<typeof createStorageMock>

  beforeEach(() => {
    localStorageMock = createStorageMock()
    sessionStorageMock = createStorageMock()

    Object.defineProperty(global, 'localStorage', {
      value: localStorageMock,
      writable: true,
    })
    Object.defineProperty(global, 'sessionStorage', {
      value: sessionStorageMock,
      writable: true,
    })
  })

  describe('setStorage / getStorage', () => {
    it('should set and get value from localStorage', () => {
      setStorage('test', { name: 'value' })

      const result = getStorage<{ name: string }>('test')
      expect(result).toEqual({ name: 'value' })
    })

    it('should set and get value from sessionStorage', () => {
      setStorage('test', { name: 'value' }, CacheStorage.SESSION)

      const result = getStorage<{ name: string }>('test', CacheStorage.SESSION)
      expect(result).toEqual({ name: 'value' })
    })

    it('should return null for non-existent key', () => {
      const result = getStorage('nonexistent')
      expect(result).toBeNull()
    })

    it('should handle expired data', () => {
      vi.useFakeTimers()

      setStorage('test', 'value', CacheStorage.LOCAL, { expire: 1 })

      vi.advanceTimersByTime(2000)

      const result = getStorage('test')
      expect(result).toBeNull()

      vi.useRealTimers()
    })

    it('should return value if not expired', () => {
      vi.useFakeTimers()

      setStorage('test', 'value', CacheStorage.LOCAL, { expire: 10 })

      vi.advanceTimersByTime(5000)

      const result = getStorage<string>('test')
      expect(result).toBe('value')

      vi.useRealTimers()
    })
  })

  describe('removeStorage', () => {
    it('should remove item from storage', () => {
      setStorage('test', 'value')
      removeStorage('test')

      const result = getStorage('test')
      expect(result).toBeNull()
    })
  })

  describe('clearStorage', () => {
    it('should clear all items from storage', () => {
      setStorage('test1', 'value1')
      setStorage('test2', 'value2')

      clearStorage()

      expect(getStorage('test1')).toBeNull()
      expect(getStorage('test2')).toBeNull()
    })
  })

  describe('getStorageKeys', () => {
    it('should return all keys from storage', () => {
      setStorage('test1', 'value1')
      setStorage('test2', 'value2')

      const keys = getStorageKeys()

      expect(keys).toContain('test1')
      expect(keys).toContain('test2')
    })
  })

  describe('local helper', () => {
    it('should provide convenient methods', () => {
      local.set('test', { a: 1 })
      expect(local.get<{ a: number }>('test')).toEqual({ a: 1 })

      local.remove('test')
      expect(local.get('test')).toBeNull()
    })
  })

  describe('session helper', () => {
    it('should provide convenient methods', () => {
      session.set('test', { a: 1 })
      expect(session.get<{ a: number }>('test')).toEqual({ a: 1 })

      session.remove('test')
      expect(session.get('test')).toBeNull()
    })
  })
})
