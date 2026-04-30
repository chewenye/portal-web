<template>
  <a-modal
    v-model:open="visible"
    :title="isEdit ? '编辑角色' : '新增角色'"
    :width="520"
    :confirm-loading="loading"
    @cancel="handleCancel"
    @ok="handleOk"
  >
    <a-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      :label-col="{ span: 5 }"
      :wrapper-col="{ span: 18 }"
    >
      <a-form-item
        label="角色名称"
        name="name"
      >
        <a-input
          v-model:value="formData.name"
          placeholder="请输入角色名称"
        />
      </a-form-item>

      <a-form-item
        label="角色编码"
        name="code"
      >
        <a-input
          v-model:value="formData.code"
          placeholder="请输入角色编码"
          :disabled="isEdit"
        />
      </a-form-item>

      <a-form-item
        label="描述"
        name="description"
      >
        <a-textarea
          v-model:value="formData.description"
          placeholder="请输入角色描述"
          :rows="3"
        />
      </a-form-item>

      <a-form-item
        label="状态"
        name="status"
      >
        <a-switch
          v-model:checked="statusChecked"
          checked-children="启用"
          un-checked-children="禁用"
        />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup lang="ts">
import { useFormModal } from '@portal-web/shared/hooks'
import type { RoleItem } from '@portal-web/shared/types/role'
import { RoleStatus } from '@portal-web/shared/types/role'
import { computed } from 'vue'

import { DEFAULT_ROLE_FORM, type RoleFormData, roleToFormData } from './types'

import { createRole, updateRole } from '@/api/role'

const emit = defineEmits<{
  success: []
}>()

const { visible, loading, formData, isEdit, open, openEdit, handleOk, handleCancel } = useFormModal<
  RoleItem,
  RoleFormData
>(
  {
    defaultForm: DEFAULT_ROLE_FORM,
    createFn: createRole,
    updateFn: (id, data) => updateRole(String(id), data),
    toFormData: roleToFormData,
    successMessage: { create: '创建成功', update: '更新成功' },
  },
  emit,
)

const statusChecked = computed({
  get: () => formData.value.status === RoleStatus.ENABLED,
  set: (val: boolean) => {
    formData.value.status = val ? RoleStatus.ENABLED : RoleStatus.DISABLED
  },
})

const rules = {
  name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入角色编码', trigger: 'blur' }],
}

defineExpose({ open, openEdit })
</script>
