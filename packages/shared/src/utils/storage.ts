// 存储工具函数

import { CacheStorage } from '../enums/cacheEnum'

/**
 * 存储选项
 */
interface StorageOptions {
  expire?: number // 过期时间（秒）
  serialize?: boolean // 是否序列化
}

/**
 * 存储数据
 */
interface StorageData<T> {
  value: T
  expire?: number
  createdAt: number
}

/**
 * 获取存储实例
 */
function getStorageInstance(type: CacheStorage): Storage | null {
  switch (type) {
    case CacheStorage.LOCAL:
      return localStorage
    case CacheStorage.SESSION:
      return sessionStorage
    default:
      return null
  }
}

/**
 * 设置存储
 */
export function setStorage<T>(
  key: string,
  value: T,
  type: CacheStorage = CacheStorage.LOCAL,
  options: StorageOptions = {},
): void {
  const storage = getStorageInstance(type)
  if (!storage) return

  const data: StorageData<T> = {
    value,
    expire: options.expire ? Date.now() + options.expire * 1000 : undefined,
    createdAt: Date.now(),
  }

  storage.setItem(key, JSON.stringify(data))
}

/**
 * 获取存储值
 */
export function getStorageValue<T>(
  key: string,
  type: CacheStorage = CacheStorage.LOCAL,
): T | null {
  const storage = getStorageInstance(type)
  if (!storage) return null

  const raw = storage.getItem(key)
  if (!raw) return null

  try {
    const data: StorageData<T> = JSON.parse(raw)

    // 检查是否过期
    if (data.expire && Date.now() > data.expire) {
      storage.removeItem(key)
      return null
    }

    return data.value
  } catch {
    return null
  }
}

/**
 * 移除存储
 */
export function removeStorage(
  key: string,
  type: CacheStorage = CacheStorage.LOCAL,
): void {
  const storage = getStorageInstance(type)
  if (!storage) return
  storage.removeItem(key)
}

/**
 * 清空存储
 */
export function clearStorage(type: CacheStorage = CacheStorage.LOCAL): void {
  const storage = getStorageInstance(type)
  if (!storage) return
  storage.clear()
}

/**
 * 获取所有键
 */
export function getStorageKeys(type: CacheStorage = CacheStorage.LOCAL): string[] {
  const storage = getStorageInstance(type)
  if (!storage) return []
  return Object.keys(storage)
}

/**
 * 获取存储大小（字节）
 */
export function getStorageSize(type: CacheStorage = CacheStorage.LOCAL): number {
  const storage = getStorageInstance(type)
  if (!storage) return 0

  let size = 0
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i)
    if (key) {
      const value = storage.getItem(key)
      size += key.length + (value?.length ?? 0)
    }
  }
  return size * 2 // UTF-16 编码
}

// 便捷方法
export const local = {
  get: <T>(key: string) => getStorageValue<T>(key, CacheStorage.LOCAL),
  set: <T>(key: string, value: T, options?: StorageOptions) =>
    setStorage(key, value, CacheStorage.LOCAL, options),
  remove: (key: string) => removeStorage(key, CacheStorage.LOCAL),
  clear: () => clearStorage(CacheStorage.LOCAL),
}

export const session = {
  get: <T>(key: string) => getStorageValue<T>(key, CacheStorage.SESSION),
  set: <T>(key: string, value: T, options?: StorageOptions) =>
    setStorage(key, value, CacheStorage.SESSION, options),
  remove: (key: string) => removeStorage(key, CacheStorage.SESSION),
  clear: () => clearStorage(CacheStorage.SESSION),
}

// 别名导出，保持向后兼容
export const getStorage = getStorageValue
