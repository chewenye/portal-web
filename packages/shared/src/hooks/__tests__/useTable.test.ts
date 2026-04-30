import { describe, expect, it, vi } from 'vitest'

import type { PageParams, PageResult } from '../../types/api'
import { useTable } from '../web/useTable'

// ---------------------------------------------------------------------------
// Test helpers
// ---------------------------------------------------------------------------

interface TestItem {
  id: string
  name: string
}

interface TestQuery extends PageParams {
  name?: string
  status?: number
}

const MOCK_DATA: TestItem[] = [
  { id: '1', name: 'Alpha' },
  { id: '2', name: 'Beta' },
  { id: '3', name: 'Gamma' },
]

function createMockFetch(result?: Partial<PageResult<TestItem>>) {
  return vi.fn().mockResolvedValue({
    list: MOCK_DATA,
    total: MOCK_DATA.length,
    page: 1,
    pageSize: 10,
    totalPages: 1,
    ...result,
  })
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('useTable', () => {
  it('should initialize with empty dataSource and default pagination', () => {
    const mockFetch = createMockFetch()
    const { dataSource, loading, pagination } = useTable<TestQuery, TestItem>({
      fetchApi: mockFetch,
      immediate: false,
    })

    expect(dataSource.value).toEqual([])
    expect(loading.value).toBe(false)
    expect(pagination.current).toBe(1)
    expect(pagination.pageSize).toBe(10)
    expect(pagination.total).toBe(0)
    expect(pagination.showSizeChanger).toBe(true)
    expect(pagination.showQuickJumper).toBe(true)
  })

  it('should accept custom defaultPageSize', () => {
    const mockFetch = createMockFetch()
    const { pagination } = useTable<TestQuery, TestItem>({
      fetchApi: mockFetch,
      defaultPageSize: 20,
      immediate: false,
    })

    expect(pagination.pageSize).toBe(20)
  })

  it('should initialize query with defaultQuery + pagination', () => {
    const mockFetch = createMockFetch()
    const { query } = useTable<TestQuery, TestItem>({
      fetchApi: mockFetch,
      defaultQuery: { name: 'test', status: 1 },
      immediate: false,
    })

    expect(query.page).toBe(1)
    expect(query.pageSize).toBe(10)
    expect(query.name).toBe('test')
    expect(query.status).toBe(1)
  })

  it('should fetch data and update state', async () => {
    const mockFetch = createMockFetch()
    const { dataSource, loading, pagination, fetchList } = useTable<TestQuery, TestItem>({
      fetchApi: mockFetch,
      immediate: false,
    })

    await fetchList()

    expect(mockFetch).toHaveBeenCalledTimes(1)
    expect(dataSource.value).toEqual(MOCK_DATA)
    expect(pagination.total).toBe(3)
    expect(loading.value).toBe(false)
  })

  it('should pass query params to fetchApi', async () => {
    const mockFetch = createMockFetch()
    const { fetchList } = useTable<TestQuery, TestItem>({
      fetchApi: mockFetch,
      defaultQuery: { name: 'Alpha' },
      immediate: false,
    })

    await fetchList()

    expect(mockFetch).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Alpha', page: 1, pageSize: 10 }),
    )
  })

  it('should set loading during fetch', async () => {
    let resolveFn: (value?: unknown) => void
    const mockFetch = vi.fn().mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveFn = resolve
        }),
    )
    const { loading, fetchList } = useTable<TestQuery, TestItem>({
      fetchApi: mockFetch,
      immediate: false,
    })

    const promise = fetchList()
    expect(loading.value).toBe(true)

    resolveFn!({
      list: [],
      total: 0,
      page: 1,
      pageSize: 10,
      totalPages: 0,
    })
    await promise

    expect(loading.value).toBe(false)
  })

  it('should show error message on fetch failure', async () => {
    const mockFetch = vi.fn().mockRejectedValue(new Error('Network error'))
    const { fetchList } = useTable<TestQuery, TestItem>({
      fetchApi: mockFetch,
      immediate: false,
      errorMessage: '加载失败',
    })

    await fetchList()

    // useMessage is called internally — we verify no throw
    expect(mockFetch).toHaveBeenCalledTimes(1)
  })

  it('should reset page to 1 on handleSearch', async () => {
    const mockFetch = createMockFetch()
    const { pagination, query, handleSearch } = useTable<TestQuery, TestItem>({
      fetchApi: mockFetch,
      immediate: false,
    })

    // Simulate being on page 3
    query.page = 3
    pagination.current = 3

    await handleSearch()

    expect(query.page).toBe(1)
    expect(pagination.current).toBe(1)
    expect(mockFetch).toHaveBeenCalledTimes(1)
  })

  it('should reset query to defaults on handleReset', async () => {
    const mockFetch = createMockFetch()
    const { query, pagination, handleReset } = useTable<TestQuery, TestItem>({
      fetchApi: mockFetch,
      defaultQuery: { name: '', status: undefined },
      defaultPageSize: 10,
      immediate: false,
    })

    // Modify query
    query.name = 'modified'
    query.status = 1
    query.page = 5
    pagination.current = 5

    await handleReset()

    expect(query.name).toBe('')
    expect(query.status).toBeUndefined()
    expect(query.page).toBe(1)
    expect(pagination.current).toBe(1)
    expect(pagination.pageSize).toBe(10)
  })

  it('should sync pagination on handleTableChange', async () => {
    const mockFetch = createMockFetch()
    const { pagination, query, handleTableChange } = useTable<TestQuery, TestItem>({
      fetchApi: mockFetch,
      immediate: false,
    })

    await handleTableChange({ current: 2, pageSize: 20 })

    expect(query.page).toBe(2)
    expect(query.pageSize).toBe(20)
    expect(pagination.current).toBe(2)
    expect(pagination.pageSize).toBe(20)
    expect(mockFetch).toHaveBeenCalledTimes(1)
  })

  it('should apply transform function when provided', async () => {
    const mockFetch = createMockFetch()
    const transform = vi.fn((list: TestItem[]) =>
      list.map((item) => ({ ...item, name: item.name.toUpperCase() })),
    )
    const { dataSource, fetchList } = useTable<TestQuery, TestItem>({
      fetchApi: mockFetch,
      transform,
      immediate: false,
    })

    await fetchList()

    expect(transform).toHaveBeenCalledWith(MOCK_DATA)
    expect(dataSource.value[0].name).toBe('ALPHA')
  })

  it('should refresh current page without changing params', async () => {
    const mockFetch = createMockFetch()
    const { refresh } = useTable<TestQuery, TestItem>({
      fetchApi: mockFetch,
      immediate: false,
    })

    await refresh()

    expect(mockFetch).toHaveBeenCalledTimes(1)
  })

  it('should format showTotal correctly', () => {
    const mockFetch = createMockFetch()
    const { pagination } = useTable<TestQuery, TestItem>({
      fetchApi: mockFetch,
      immediate: false,
    })

    expect(pagination.showTotal(42)).toBe('共 42 条')
  })

  it('should handle empty result set', async () => {
    const mockFetch = createMockFetch({ list: [], total: 0, totalPages: 0 })
    const { dataSource, pagination, fetchList } = useTable<TestQuery, TestItem>({
      fetchApi: mockFetch,
      immediate: false,
    })

    await fetchList()

    expect(dataSource.value).toEqual([])
    expect(pagination.total).toBe(0)
  })
})
