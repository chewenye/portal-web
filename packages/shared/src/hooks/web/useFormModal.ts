// 表单弹窗 Hook
// 封装 CRUD 表单弹窗的通用逻辑：新建/编辑切换、表单校验、API 调用、消息提示

import type { ComputedRef, Ref } from 'vue'
import { computed, ref } from 'vue'

import { useMessage } from '../core/useMessage'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface UseFormModalOptions<TItem, TForm extends Record<string, unknown>> {
  /** 表单默认值 */
  defaultForm: TForm
  /** 创建 API 函数 */
  createFn: (data: TForm) => Promise<unknown>
  /** 更新 API 函数 */
  updateFn: (id: string | number, data: TForm) => Promise<unknown>
  /** 从实体映射到表单数据（必选 — 显式映射） */
  toFormData: (item: TItem) => TForm
  /** Extract ID from item. Default: (item) => (item as Record<string, unknown>).id */
  getId?: (item: TItem) => string | number
  /** 成功提示消息 */
  successMessage?: string | { create: string; update: string }
}

export interface UseFormModalReturn<TItem, TForm extends Record<string, unknown>> {
  visible: Ref<boolean>
  loading: Ref<boolean>
  formData: Ref<TForm>
  isEdit: ComputedRef<boolean>
  editingId: Ref<string | number | null>
  title: ComputedRef<string>
  formRef: Ref<any>
  open: () => void
  openEdit: (item: TItem) => void
  handleOk: () => Promise<void>
  handleCancel: () => void
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getSuccessMessage<TItem, TForm extends Record<string, unknown>>(
  config: UseFormModalOptions<TItem, TForm>,
  isEdit: boolean,
): string {
  const { successMessage } = config

  if (typeof successMessage === 'string') {
    return successMessage
  }

  if (successMessage && typeof successMessage === 'object') {
    return isEdit ? successMessage.update : successMessage.create
  }

  return isEdit ? '更新成功' : '创建成功'
}

// ---------------------------------------------------------------------------
// Main composable
// ---------------------------------------------------------------------------

/**
 * 表单弹窗 Hook
 *
 * 封装 CRUD 表单弹窗的通用逻辑，包括新建/编辑切换、表单校验、
 * API 调用、成功消息提示。
 *
 * @example
 * ```ts
 * const { visible, formData, isEdit, formRef, open, openEdit, handleOk, handleCancel } =
 *   useFormModal<UserItem, UserFormData>({
 *     defaultForm: DEFAULT_USER_FORM,
 *     createFn: createUser,
 *     updateFn: updateUser,
 *     toFormData: userToFormData,
 *     successMessage: { create: '创建成功', update: '更新成功' },
 *   }, emit)
 *
 * defineExpose({ open, openEdit })
 * ```
 */
export function useFormModal<TItem, TForm extends Record<string, unknown>>(
  options: UseFormModalOptions<TItem, TForm>,
  emit: (e: 'success') => void,
): UseFormModalReturn<TItem, TForm> {
  const { defaultForm, createFn, updateFn, toFormData } = options
  const getId = options.getId ?? ((item: TItem) => (item as Record<string, unknown>).id as string | number)

  const { success, error: showError } = useMessage()

  const visible = ref(false)
  const loading = ref(false)
  const formData = ref<TForm>({ ...defaultForm }) as Ref<TForm>
  const editingId = ref<string | number | null>(null)
  const formRef = ref<any>()

  const isEdit = computed(() => editingId.value !== null)

  const title = computed(() => (isEdit.value ? '编辑' : '新增'))

  function resetState(): void {
    formRef.value?.resetFields()
    formData.value = { ...defaultForm }
    editingId.value = null
  }

  function open(): void {
    editingId.value = null
    formData.value = { ...defaultForm }
    visible.value = true
  }

  function openEdit(item: TItem): void {
    editingId.value = getId(item)
    formData.value = toFormData(item)
    visible.value = true
  }

  async function handleOk(): Promise<void> {
    try {
      await formRef.value?.validate()
      loading.value = true

      if (isEdit.value) {
        await updateFn(editingId.value!, formData.value)
      } else {
        await createFn(formData.value)
      }

      success(getSuccessMessage(options, isEdit.value))
      visible.value = false
      emit('success')
      resetState()
    } catch (err: unknown) {
      if (typeof err === 'object' && err !== null && 'errorFields' in err) {
        return
      }

      const msg = err instanceof Error ? err.message : '操作失败'
      showError(msg)
    } finally {
      loading.value = false
    }
  }

  function handleCancel(): void {
    visible.value = false
    resetState()
  }

  return {
    visible,
    loading,
    formData,
    isEdit,
    editingId,
    title,
    formRef,
    open,
    openEdit,
    handleOk,
    handleCancel,
  }
}
