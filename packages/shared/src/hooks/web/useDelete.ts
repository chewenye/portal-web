// 删除操作 Hook

import { useMessage } from '../core/useMessage'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface UseDeleteOptions<TItem> {
  /** 删除 API 函数 */
  deleteApi: (id: string | number) => Promise<unknown>
  /** 从实体提取 ID */
  getId: (item: TItem) => string | number
  /** 删除成功后的回调（通常为刷新列表） */
  onSuccess: () => Promise<void> | void
  /** 成功提示消息，默认 '删除成功' */
  successMessage?: string
}

export interface UseDeleteReturn<TItem> {
  /** 删除处理函数，可直接用于 @confirm 或 @click */
  handleDelete: (record: TItem) => Promise<void>
}

// ---------------------------------------------------------------------------
// Main composable
// ---------------------------------------------------------------------------

/**
 * 删除操作 Hook
 *
 * 封装删除确认后的 API 调用、成功提示、列表刷新逻辑。
 *
 * @example
 * ```ts
 * const { handleDelete } = useDelete<UserItem>({
 *   deleteApi: deleteUser,
 *   getId: (item) => item.id,
 *   onSuccess: refresh,
 * })
 * ```
 */
export function useDelete<TItem>(options: UseDeleteOptions<TItem>): UseDeleteReturn<TItem> {
  const { deleteApi, getId, onSuccess, successMessage = '删除成功' } = options

  const { success, error: showError } = useMessage()

  async function handleDelete(record: TItem): Promise<void> {
    try {
      await deleteApi(getId(record))
      success(successMessage)
      await onSuccess()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '删除失败'
      showError(msg)
    }
  }

  return { handleDelete }
}
