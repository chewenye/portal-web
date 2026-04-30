<template>
  <div :class="$style.container">
    <a-card :class="$style.card">
      <!-- 搜索表单 -->
      <div :class="$style.search">
        <a-form layout="inline">
          <a-form-item label="用户名">
            <a-input
              v-model:value="query.username"
              placeholder="请输入用户名"
              allow-clear
            />
          </a-form-item>
          <a-form-item label="状态">
            <a-select
              v-model:value="query.status"
              placeholder="请选择状态"
              allow-clear
              style="width: 120px"
            >
              <a-select-option :value="UserStatus.ENABLED">启用</a-select-option>
              <a-select-option :value="UserStatus.DISABLED">禁用</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item>
            <a-space>
              <a-button
                type="primary"
                @click="handleSearch"
              >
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

      <!-- 操作按钮 -->
      <div :class="$style.toolbar">
        <a-button
          v-permission="'system:user:add'"
          type="primary"
          @click="handleAdd"
        >
          <template #icon><PlusOutlined /></template>
          新增用户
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
            <a-tag :color="record.status === UserStatus.ENABLED ? 'success' : 'error'">
              {{ record.status === UserStatus.ENABLED ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button
                type="link"
                size="small"
                @click="handleView(record)"
              >
                查看
              </a-button>
              <a-button
                v-permission="'system:user:edit'"
                type="link"
                size="small"
                @click="handleEdit(record)"
              >
                编辑
              </a-button>
              <a-popconfirm
                title="确定要删除此用户吗？"
                ok-text="确定"
                cancel-text="取消"
                @confirm="handleDelete(record)"
              >
                <a-button
                  v-permission="'system:user:delete'"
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

    <!-- 用户表单弹窗 -->
    <UserForm
      ref="userFormRef"
      @success="handleFormSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { PlusOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons-vue'
import { fromSlot, useDelete, useTable } from '@portal-web/shared/hooks'
import type { UserItem, UserListParams } from '@portal-web/shared/types/user'
import { UserStatus } from '@portal-web/shared/types/user'
import { ref } from 'vue'
import { useRouter } from 'vue-router'

import UserForm from './UserForm.vue'

import { deleteUser, getUserList } from '@/api/user'

defineOptions({ name: 'UserList' })

const router = useRouter()
const userFormRef = ref<InstanceType<typeof UserForm>>()

const columns = [
  { title: '用户名', dataIndex: 'username', key: 'username' },
  { title: '昵称', dataIndex: 'nickname', key: 'nickname' },
  { title: '邮箱', dataIndex: 'email', key: 'email' },
  { title: '部门', dataIndex: 'deptName', key: 'deptName' },
  { title: '状态', dataIndex: 'status', key: 'status' },
  { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt' },
  { title: '操作', key: 'action', width: 180 },
]

const { dataSource, loading, pagination, query, handleSearch, handleReset, handleTableChange, refresh } =
  useTable<UserListParams, UserItem>({
    fetchApi: getUserList,
    defaultQuery: { username: '', status: undefined },
    errorMessage: '加载用户列表失败',
  })

const { handleDelete } = useDelete<UserItem>({
  deleteApi: (id) => deleteUser(String(id)),
  getId: (item) => item.id,
  onSuccess: refresh,
})

function handleAdd() {
  userFormRef.value?.open()
}

const handleView = fromSlot<UserItem>((record) => {
  router.push(`/user/detail/${record.id}`)
})

const handleEdit = fromSlot<UserItem>((record) => {
  userFormRef.value?.openEdit(record)
})

async function handleFormSuccess() {
  await refresh()
}
</script>

<style module lang="scss">
.container {
  padding: var(--spacing-md);
}

.search {
  margin-bottom: var(--spacing-md);
}

.toolbar {
  margin-bottom: var(--spacing-md);
}
</style>
