<template>
  <div :class="$style.container">
    <a-card :class="$style.card">
      <!-- 搜索表单 -->
      <div :class="$style.search">
        <a-form layout="inline">
          <a-form-item label="角色名称">
            <a-input v-model:value="query.name" placeholder="请输入角色名称" allow-clear />
          </a-form-item>
          <a-form-item label="状态">
            <a-select v-model:value="query.status" placeholder="请选择状态" allow-clear style="width: 120px">
              <a-select-option :value="RoleStatus.ENABLED">启用</a-select-option>
              <a-select-option :value="RoleStatus.DISABLED">禁用</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item>
            <a-space>
              <a-button type="primary" @click="handleSearch">
                <template #icon><SearchOutlined /></template>
                搜索
              </a-button>
              <a-button @click="handleReset">
                <template #icon><ReloadOutlined /></template>
                重置
              </a-button>
            </a-space>
          </a-form-item>
        </a-form>
      </div>

      <!-- 工具栏 -->
      <div :class="$style.toolbar">
        <a-button
          v-permission="'system:role:add'"
          type="primary"
          @click="handleAdd"
        >
          <template #icon><PlusOutlined /></template>
          新增角色
        </a-button>
      </div>

      <!-- 表格 -->
      <a-table
        :columns="columns"
        :data-source="dataSource"
        :loading="loading"
        :pagination="pagination"
        row-key="id"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === RoleStatus.ENABLED ? 'success' : 'error'">
              {{ record.status === RoleStatus.ENABLED ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button
                v-permission="'system:role:edit'"
                type="link"
                size="small"
                @click="handleEdit(record)"
              >
                编辑
              </a-button>
              <a-button
                v-permission="'system:role:permission'"
                type="link"
                size="small"
                @click="handlePermission(record)"
              >
                权限
              </a-button>
              <a-popconfirm
                title="确定要删除此角色吗？"
                ok-text="确定"
                cancel-text="取消"
                @confirm="handleDelete(record)"
              >
                <a-button
                  v-permission="'system:role:delete'"
                  type="link"
                  size="small"
                  danger
                >
                  删除
                </a-button>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 角色表单弹窗 -->
    <RoleForm
      ref="roleFormRef"
      @success="handleFormSuccess"
    />

    <!-- 权限分配弹窗 -->
    <PermissionAssign
      ref="permissionRef"
      :role-id="currentRoleId"
      :initial-permissions="currentPermissions"
      @success="handleFormSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { PlusOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons-vue'
import { fromSlot, useDelete, useTable } from '@portal-web/shared/hooks'
import type { RoleItem, RoleListParams } from '@portal-web/shared/types/role'
import { RoleStatus } from '@portal-web/shared/types/role'
import { ref } from 'vue'

import PermissionAssign from './PermissionAssign.vue'
import RoleForm from './RoleForm.vue'

import { deleteRole, getRoleList } from '@/api/role'

defineOptions({ name: 'RoleManage' })

const roleFormRef = ref<InstanceType<typeof RoleForm>>()
const permissionRef = ref<InstanceType<typeof PermissionAssign>>()
const currentRoleId = ref('')
const currentPermissions = ref<string[]>([])

const columns = [
  { title: '角色名称', dataIndex: 'name', key: 'name' },
  { title: '角色编码', dataIndex: 'code', key: 'code' },
  { title: '描述', dataIndex: 'description', key: 'description' },
  { title: '状态', dataIndex: 'status', key: 'status' },
  { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt' },
  { title: '操作', key: 'action', width: 180 },
]

const { dataSource, loading, pagination, query, handleSearch, handleReset, handleTableChange, refresh } =
  useTable<RoleListParams, RoleItem>({
    fetchApi: getRoleList,
    defaultQuery: { name: '', status: undefined },
    errorMessage: '加载角色列表失败',
  })

const { handleDelete } = useDelete<RoleItem>({
  deleteApi: (id) => deleteRole(String(id)),
  getId: (item) => item.id,
  onSuccess: refresh,
})

function handleAdd() {
  roleFormRef.value?.open()
}

const handleEdit = fromSlot<RoleItem>((record) => {
  roleFormRef.value?.openEdit(record)
})

const handlePermission = fromSlot<RoleItem>((record) => {
  currentRoleId.value = record.id
  currentPermissions.value = [...(record.permissions ?? [])]
  permissionRef.value?.open()
})

async function handleFormSuccess() {
  await refresh()
}
</script>

<style module lang="scss">
.container {
  padding: var(--spacing-md);
}

.toolbar {
  margin-bottom: var(--spacing-md);
}

.search {
  margin-bottom: var(--spacing-md);
}
</style>
