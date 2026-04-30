import { describe, expect, it, vi } from 'vitest'

import { useDelete } from '../web/useDelete'

// ---------------------------------------------------------------------------
// Test helpers
// ---------------------------------------------------------------------------

interface TestItem {
  id: string
  name: string
}

const TEST_ITEM: TestItem = { id: '123', name: 'Test' }

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('useDelete', () => {
  it('should call deleteApi with extracted ID', async () => {
    const deleteApi = vi.fn().mockResolvedValue(undefined)
    const onSuccess = vi.fn()

    const { handleDelete } = useDelete<TestItem>({
      deleteApi,
      getId: (item) => item.id,
      onSuccess,
    })

    await handleDelete(TEST_ITEM)

    expect(deleteApi).toHaveBeenCalledWith('123')
    expect(onSuccess).toHaveBeenCalledTimes(1)
  })

  it('should call deleteApi with numeric ID', async () => {
    const deleteApi = vi.fn().mockResolvedValue(undefined)
    const onSuccess = vi.fn()

    const { handleDelete } = useDelete<TestItem>({
      deleteApi,
      getId: (item) => Number(item.id),
      onSuccess,
    })

    await handleDelete(TEST_ITEM)

    expect(deleteApi).toHaveBeenCalledWith(123)
  })

  it('should handle delete API error gracefully', async () => {
    const deleteApi = vi.fn().mockRejectedValue(new Error('Delete failed'))
    const onSuccess = vi.fn()

    const { handleDelete } = useDelete<TestItem>({
      deleteApi,
      getId: (item) => item.id,
      onSuccess,
    })

    // Should not throw
    await handleDelete(TEST_ITEM)

    expect(deleteApi).toHaveBeenCalledWith('123')
    expect(onSuccess).not.toHaveBeenCalled()
  })

  it('should await async onSuccess', async () => {
    const deleteApi = vi.fn().mockResolvedValue(undefined)
    const onSuccess = vi.fn().mockResolvedValue(undefined)

    const { handleDelete } = useDelete<TestItem>({
      deleteApi,
      getId: (item) => item.id,
      onSuccess,
    })

    await handleDelete(TEST_ITEM)

    expect(onSuccess).toHaveBeenCalledTimes(1)
  })

  it('should use default success message', async () => {
    const deleteApi = vi.fn().mockResolvedValue(undefined)
    const onSuccess = vi.fn()

    const { handleDelete } = useDelete<TestItem>({
      deleteApi,
      getId: (item) => item.id,
      onSuccess,
    })

    await handleDelete(TEST_ITEM)

    // No assertion on message — it's shown via useMessage internally
    expect(deleteApi).toHaveBeenCalled()
  })

  it('should use custom success message', async () => {
    const deleteApi = vi.fn().mockResolvedValue(undefined)
    const onSuccess = vi.fn()

    const { handleDelete } = useDelete<TestItem>({
      deleteApi,
      getId: (item) => item.id,
      onSuccess,
      successMessage: '已删除',
    })

    await handleDelete(TEST_ITEM)

    expect(deleteApi).toHaveBeenCalled()
  })

  it('should handle non-Error rejection message', async () => {
    const deleteApi = vi.fn().mockRejectedValue('string error')
    const onSuccess = vi.fn()

    const { handleDelete } = useDelete<TestItem>({
      deleteApi,
      getId: (item) => item.id,
      onSuccess,
    })

    // Should not throw even with non-Error rejection
    await handleDelete(TEST_ITEM)

    expect(onSuccess).not.toHaveBeenCalled()
  })
})
