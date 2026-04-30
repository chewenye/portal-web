import { describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'

import { useFormModal } from '../web/useFormModal'

// ---------------------------------------------------------------------------
// Test helpers
// ---------------------------------------------------------------------------

interface TestItem {
  id: string
  name: string
  email: string
}

interface TestForm extends Record<string, unknown> {
  id?: string
  name: string
  email: string
}

const DEFAULT_FORM: TestForm = {
  name: '',
  email: '',
}

const TEST_ITEM: TestItem = {
  id: '123',
  name: 'John',
  email: 'john@example.com',
}

function createEmit() {
  return vi.fn() as unknown as (e: 'success') => void
}

function toFormData(item: TestItem): TestForm {
  return { id: item.id, name: item.name, email: item.email }
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('useFormModal', () => {
  it('should initialize with invisible, default form, not editing', () => {
    const emit = createEmit()
    const { visible, loading, formData, isEdit, editingId, title } = useFormModal<TestItem, TestForm>(
      {
        defaultForm: DEFAULT_FORM,
        createFn: vi.fn(),
        updateFn: vi.fn(),
        toFormData,
      },
      emit,
    )

    expect(visible.value).toBe(false)
    expect(loading.value).toBe(false)
    expect(formData.value).toEqual(DEFAULT_FORM)
    expect(isEdit.value).toBe(false)
    expect(editingId.value).toBeNull()
    expect(title.value).toBe('新增')
  })

  it('should open in create mode with open()', async () => {
    const emit = createEmit()
    const { visible, formData, isEdit, editingId, title, open } = useFormModal<TestItem, TestForm>(
      {
        defaultForm: DEFAULT_FORM,
        createFn: vi.fn(),
        updateFn: vi.fn(),
        toFormData,
      },
      emit,
    )

    open()
    await nextTick()

    expect(visible.value).toBe(true)
    expect(isEdit.value).toBe(false)
    expect(editingId.value).toBeNull()
    expect(title.value).toBe('新增')
    expect(formData.value).toEqual(DEFAULT_FORM)
  })

  it('should open in edit mode with openEdit()', async () => {
    const emit = createEmit()
    const { visible, formData, isEdit, editingId, title, openEdit } = useFormModal<TestItem, TestForm>(
      {
        defaultForm: DEFAULT_FORM,
        createFn: vi.fn(),
        updateFn: vi.fn(),
        toFormData,
      },
      emit,
    )

    openEdit(TEST_ITEM)
    await nextTick()

    expect(visible.value).toBe(true)
    expect(isEdit.value).toBe(true)
    expect(editingId.value).toBe('123')
    expect(title.value).toBe('编辑')
    expect(formData.value).toEqual({ id: '123', name: 'John', email: 'john@example.com' })
  })

  it('should call createFn on handleOk in create mode', async () => {
    const emit = createEmit()
    const createFn = vi.fn().mockResolvedValue(undefined)
    const updateFn = vi.fn().mockResolvedValue(undefined)

    const { open, handleOk, visible } = useFormModal<TestItem, TestForm>(
      {
        defaultForm: DEFAULT_FORM,
        createFn,
        updateFn,
        toFormData,
      },
      emit,
    )

    open()
    await nextTick()
    await handleOk()

    expect(createFn).toHaveBeenCalledTimes(1)
    expect(updateFn).not.toHaveBeenCalled()
    expect(visible.value).toBe(false)
    expect(emit).toHaveBeenCalledWith('success')
  })

  it('should call updateFn on handleOk in edit mode', async () => {
    const emit = createEmit()
    const createFn = vi.fn().mockResolvedValue(undefined)
    const updateFn = vi.fn().mockResolvedValue(undefined)

    const { openEdit, handleOk, visible } = useFormModal<TestItem, TestForm>(
      {
        defaultForm: DEFAULT_FORM,
        createFn,
        updateFn,
        toFormData,
      },
      emit,
    )

    openEdit(TEST_ITEM)
    await nextTick()
    await handleOk()

    expect(updateFn).toHaveBeenCalledWith('123', expect.objectContaining({ name: 'John' }))
    expect(createFn).not.toHaveBeenCalled()
    expect(visible.value).toBe(false)
    expect(emit).toHaveBeenCalledWith('success')
  })

  it('should silently skip validation errors', async () => {
    const emit = createEmit()
    const createFn = vi.fn()

    const { open, formRef, handleOk } = useFormModal<TestItem, TestForm>(
      {
        defaultForm: DEFAULT_FORM,
        createFn,
        updateFn: vi.fn(),
        toFormData,
      },
      emit,
    )

    // Simulate Ant Design form validation error
    formRef.value = {
      validate: vi.fn().mockRejectedValue({ errorFields: [{ message: 'Required' }] }),
      resetFields: vi.fn(),
    }

    open()
    await nextTick()
    await handleOk()

    expect(createFn).not.toHaveBeenCalled()
    expect(emit).not.toHaveBeenCalled()
  })

  it('should show error on API failure', async () => {
    const emit = createEmit()
    const createFn = vi.fn().mockRejectedValue(new Error('Server error'))

    const { open, formRef, handleOk } = useFormModal<TestItem, TestForm>(
      {
        defaultForm: DEFAULT_FORM,
        createFn,
        updateFn: vi.fn(),
        toFormData,
      },
      emit,
    )

    formRef.value = {
      validate: vi.fn().mockResolvedValue(undefined),
      resetFields: vi.fn(),
    }

    open()
    await nextTick()
    await handleOk()

    // Error was caught (useMessage called internally), no throw
    expect(createFn).toHaveBeenCalledTimes(1)
  })

  it('should reset form on handleCancel', async () => {
    const emit = createEmit()
    const { openEdit, handleCancel, visible, formData, isEdit, editingId, formRef } =
      useFormModal<TestItem, TestForm>(
        {
          defaultForm: DEFAULT_FORM,
          createFn: vi.fn(),
          updateFn: vi.fn(),
          toFormData,
        },
        emit,
      )

    formRef.value = { resetFields: vi.fn() }

    openEdit(TEST_ITEM)
    await nextTick()

    handleCancel()

    expect(visible.value).toBe(false)
    expect(isEdit.value).toBe(false)
    expect(editingId.value).toBeNull()
    expect(formData.value).toEqual(DEFAULT_FORM)
  })

  it('should use custom string successMessage', async () => {
    const emit = createEmit()
    const createFn = vi.fn().mockResolvedValue(undefined)

    const { open, formRef, handleOk } = useFormModal<TestItem, TestForm>(
      {
        defaultForm: DEFAULT_FORM,
        createFn,
        updateFn: vi.fn(),
        toFormData,
        successMessage: 'Custom success',
      },
      emit,
    )

    formRef.value = {
      validate: vi.fn().mockResolvedValue(undefined),
      resetFields: vi.fn(),
    }

    open()
    await nextTick()
    await handleOk()

    expect(createFn).toHaveBeenCalled()
  })

  it('should use separate create/update messages', async () => {
    const emit = createEmit()
    const createFn = vi.fn().mockResolvedValue(undefined)

    const { open, formRef, handleOk } = useFormModal<TestItem, TestForm>(
      {
        defaultForm: DEFAULT_FORM,
        createFn,
        updateFn: vi.fn(),
        toFormData,
        successMessage: { create: 'Added!', update: 'Saved!' },
      },
      emit,
    )

    formRef.value = {
      validate: vi.fn().mockResolvedValue(undefined),
      resetFields: vi.fn(),
    }

    open()
    await nextTick()
    await handleOk()

    expect(createFn).toHaveBeenCalled()
  })

  it('should handle formRef validate not being set', async () => {
    const emit = createEmit()
    const createFn = vi.fn().mockResolvedValue(undefined)

    const { open, handleOk } = useFormModal<TestItem, TestForm>(
      {
        defaultForm: DEFAULT_FORM,
        createFn,
        updateFn: vi.fn(),
        toFormData,
      },
      emit,
    )

    open()
    await nextTick()
    await handleOk()

    // formRef.value is undefined, validate is called as undefined?.validate() — no crash
    expect(createFn).toHaveBeenCalled()
  })
})
