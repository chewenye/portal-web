import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'

import { useAsyncLoading, useGlobalLoading, useLoading } from '../web/useLoading'

describe('useLoading', () => {
  it('should initialize with default false', () => {
    const { loading, isLoading } = useLoading()

    expect(loading.value).toBe(false)
    expect(isLoading.value).toBe(false)
  })

  it('should initialize with custom value', () => {
    const { loading } = useLoading(true)

    expect(loading.value).toBe(true)
  })

  it('should start loading', async () => {
    const { loading, startLoading } = useLoading()

    startLoading()
    await nextTick()

    expect(loading.value).toBe(true)
  })

  it('should stop loading', async () => {
    const { loading, startLoading, stopLoading } = useLoading()

    startLoading()
    await nextTick()
    expect(loading.value).toBe(true)

    stopLoading()
    await nextTick()
    expect(loading.value).toBe(false)
  })

  it('should toggle loading', async () => {
    const { loading, toggleLoading } = useLoading()

    toggleLoading()
    await nextTick()
    expect(loading.value).toBe(true)

    toggleLoading()
    await nextTick()
    expect(loading.value).toBe(false)
  })
})

describe('useAsyncLoading', () => {
  it('should execute async function and return data', async () => {
    const mockFn = vi.fn().mockResolvedValue({ name: 'test' })
    const { loading, data, execute } = useAsyncLoading(mockFn)

    expect(loading.value).toBe(false)

    const result = await execute()

    expect(result).toEqual({ name: 'test' })
    expect(data.value).toEqual({ name: 'test' })
    expect(loading.value).toBe(false)
    expect(mockFn).toHaveBeenCalledTimes(1)
  })

  it('should handle errors', async () => {
    const mockError = new Error('Test error')
    const mockFn = vi.fn().mockRejectedValue(mockError)
    const { loading, error, execute } = useAsyncLoading(mockFn)

    const result = await execute()

    expect(result).toBeNull()
    expect(error.value).toBe(mockError)
    expect(loading.value).toBe(false)
  })

  it('should set loading state during execution', async () => {
    let resolveFn: (value?: unknown) => void
    const mockFn = vi.fn().mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveFn = resolve
        }),
    )
    const { loading, execute } = useAsyncLoading(mockFn)

    const promise = execute()

    // Loading should be true during execution
    expect(loading.value).toBe(true)

    resolveFn!()
    await promise

    expect(loading.value).toBe(false)
  })
})

describe('useGlobalLoading', () => {
  beforeEach(() => {
    // Reset global state between tests
    vi.resetModules()
  })

  it('should track global loading state', async () => {
    const { globalLoading, startGlobalLoading, stopGlobalLoading } = useGlobalLoading()

    expect(globalLoading.value).toBe(false)

    startGlobalLoading()
    await nextTick()
    expect(globalLoading.value).toBe(true)

    stopGlobalLoading()
    await nextTick()
    expect(globalLoading.value).toBe(false)
  })

  it('should handle multiple start/stop calls', async () => {
    const { globalLoading, startGlobalLoading, stopGlobalLoading } = useGlobalLoading()

    startGlobalLoading()
    startGlobalLoading()
    await nextTick()
    expect(globalLoading.value).toBe(true)

    stopGlobalLoading()
    await nextTick()
    expect(globalLoading.value).toBe(true) // Still loading

    stopGlobalLoading()
    await nextTick()
    expect(globalLoading.value).toBe(false) // Now stopped
  })
})
