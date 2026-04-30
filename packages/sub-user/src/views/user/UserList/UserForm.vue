<template>
  <a-modal
    v-model:open="visible"
    :title="isEdit ? '编辑用户' : '新增用户'"
    :width="600"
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
        label="用户名"
        name="username"
      >
        <a-input
          v-model:value="formData.username"
          placeholder="请输入用户名"
          :disabled="isEdit"
        />
      </a-form-item>

      <a-form-item
        label="昵称"
        name="nickname"
      >
        <a-input
          v-model:value="formData.nickname"
          placeholder="请输入昵称"
        />
      </a-form-item>

      <a-form-item
        label="邮箱"
        name="email"
      >
        <a-input
          v-model:value="formData.email"
          placeholder="请输入邮箱"
        />
      </a-form-item>

      <a-form-item
        label="手机号"
        name="phone"
      >
        <a-input
          v-model:value="formData.phone"
          placeholder="请输入手机号"
        />
      </a-form-item>

      <a-form-item
        v-if="!isEdit"
        label="密码"
        name="password"
      >
        <a-input-password
          v-model:value="formData.password"
          placeholder="请输入密码"
        />
      </a-form-item>

      <a-form-item
        label="角色"
        name="roleIds"
      >
        <a-select
          v-model:value="formData.roleIds"
          mode="multiple"
          placeholder="请选择角色"
          :options="roleOptions"
          :loading="rolesLoading"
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
import type { UserItem } from '@portal-web/shared/types/user'
import { UserStatus } from '@portal-web/shared/types/user'
import { computed, ref } from 'vue'

import { DEFAULT_USER_FORM, type UserFormData, userInfoToFormData } from './types'

import { getRoleList } from '@/api/role'
import { createUser, updateUser } from '@/api/user'

const emit = defineEmits<{
  success: []
}>()

const {
  visible,
  loading,
  formData,
  isEdit,
  open: modalOpen,
  openEdit: modalOpenEdit,
  handleOk,
  handleCancel,
} = useFormModal<UserItem, UserFormData>(
  {
    defaultForm: DEFAULT_USER_FORM,
    createFn: createUser,
    updateFn: (id, data) => updateUser(String(id), data),
    toFormData: userInfoToFormData,
    successMessage: { create: '创建成功', update: '更新成功' },
  },
  emit,
)

const rolesLoading = ref(false)
const roleOptions = ref<{ label: string; value: string }[]>([])

const statusChecked = computed({
  get: () => formData.value.status === UserStatus.ENABLED,
  set: (val: boolean) => {
    formData.value.status = val ? UserStatus.ENABLED : UserStatus.DISABLED
  },
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
  email: [{ type: 'email' as const, message: '请输入有效的邮箱地址', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 8, message: '密码至少 8 个字符', trigger: 'blur' },
  ],
}

async function fetchRoles() {
  try {
    rolesLoading.value = true
    const res = await getRoleList({ page: 1, pageSize: 100 })
    roleOptions.value = res.list.map((r: RoleItem) => ({ label: r.name, value: r.id }))
  } catch {
    // 角色加载失败时不阻塞用户表单
    roleOptions.value = []
  } finally {
    rolesLoading.value = false
  }
}

function openCreate() {
  modalOpen()
  fetchRoles()
}

function openForEdit(item: UserItem) {
  modalOpenEdit(item)
  fetchRoles()
}

defineExpose({ open: openCreate, openEdit: openForEdit })
</script>
