// 表格数据管理 Hook

import type { Ref } from 'vue'
import { onMounted, reactive, ref } from 'vue'

import { paginationDefaults } from '../../config/project.config'
import type { PageParams, PageResult } from '../../types/api'
import { useMessage } from '../core/useMessage'

/**
 * useTable 配置项
 */
export interface UseTableOptions<TQuery extends PageParams, TItem> {
  /** API 请求函数，返回分页数据 */
  fetchApi: (params: TQuery) => Promise<PageResult<TItem>>
  /** 默认搜索参数（不含 page/pageSize，Hook 自行管理） */
  defaultQuery?: Partial<Omit<TQuery, keyof PageParams>> & Record<string, unknown>
  /** 默认每页条数，默认 10 */
  defaultPageSize?: number
  /** 是否在挂载时自动请求，默认 true */
  immediate?: boolean
  /** 自定义错误提示 */
  errorMessage?: string
  /** 数据转换函数 */
  transform?: (list: TItem[]) => TItem[]
}

/**
 * useTable 返回值
 */
export interface UseTableReturn<TQuery extends PageParams, TItem> {
  /** 表格数据源 */
  dataSource: Ref<TItem[]>
  /** 加载状态 */
  loading: Ref<boolean>
  /** 分页配置（可直接绑定 a-table :pagination） */
  pagination: {
    current: number
    pageSize: number
    total: number
    showSizeChanger: boolean
    showQuickJumper: boolean
    showTotal: (total: number) => string
  }
  /** 查询参数（含分页，可直接绑定搜索表单 v-model） */
  query: TQuery
  /** 请求列表数据 */
  fetchList: () => Promise<void>
  /** 搜索（重置到第一页后请求） */
  handleSearch: () => Promise<void>
  /** 重置查询条件（恢复默认值并回到第一页） */
  handleReset: () => Promise<void>
  /** 分页变化回调，绑定 a-table @change */
  handleTableChange: (pag: { current?: number; pageSize?: number }) => Promise<void>
  /** 刷新当前页数据 */
  refresh: () => Promise<void>
}

/**
 * 表格数据管理 Hook
 *
 * 封装分页、搜索、重置等表格常用逻辑，配合 Ant Design Vue Table 组件使用。
 *
 * @example
 * ```ts
 * const { dataSource, loading, pagination, query, handleSearch, handleReset, handleTableChange, refresh } =
 *   useTable<UserListParams, UserItem>({
 *     fetchApi: getUserList,
 *     defaultQuery: { username: '', status: undefined },
 *   })
 * ```
 */
export function useTable<TQuery extends PageParams, TItem>(
  options: UseTableOptions<TQuery, TItem>,
): UseTableReturn<TQuery, TItem> {
  const {
    fetchApi,
    defaultQuery = {} as Partial<Omit<TQuery, keyof PageParams>>,
    defaultPageSize = paginationDefaults.defaultPageSize,
    immediate = true,
    errorMessage = '加载数据失败',
    transform,
  } = options

  const { error: showError } = useMessage()

  const loading = ref(false)
  const dataSource = ref<TItem[]>([]) as Ref<TItem[]>

  const query = reactive(
    Object.assign({}, defaultQuery, { page: 1, pageSize: defaultPageSize }),
  ) as TQuery

  const pagination = reactive({
    current: 1,
    pageSize: defaultPageSize,
    total: 0,
    showSizeChanger: true,
    showQuickJumper: true,
    showTotal: (total: number) => `共 ${total} 条`,
  })

  async function fetchList(): Promise<void> {
    loading.value = true

    try {
      const result = await fetchApi(query)
      const list = transform ? transform(result.list) : result.list

      dataSource.value = list
      pagination.total = result.total
    } catch {
      showError(errorMessage)
    } finally {
      loading.value = false
    }
  }

  async function handleSearch(): Promise<void> {
    query.page = 1
    pagination.current = 1
    await fetchList()
  }

  async function handleReset(): Promise<void> {
    const reset = { ...defaultQuery, page: 1, pageSize: defaultPageSize } as unknown as TQuery
    Object.assign(query, reset)
    pagination.current = 1
    pagination.pageSize = defaultPageSize
    await fetchList()
  }

  async function handleTableChange(pag: {
    current?: number
    pageSize?: number
  }): Promise<void> {
    query.page = pag.current ?? 1
    query.pageSize = pag.pageSize ?? defaultPageSize
    pagination.current = query.page
    pagination.pageSize = query.pageSize
    await fetchList()
  }

  async function refresh(): Promise<void> {
    await fetchList()
  }

  if (immediate) {
    onMounted(() => {
      fetchList()
    })
  }

  return {
    dataSource,
    loading,
    pagination,
    query,
    fetchList,
    handleSearch,
    handleReset,
    handleTableChange,
    refresh,
  }
}
