<template>
  <div :class="$style.container">
    <a-card
      title="用户详情"
      :class="$style.card"
    >
      <template #extra>
        <a-button @click="handleBack">返回</a-button>
      </template>

      <a-spin :spinning="loading">
        <a-descriptions
          :column="2"
          bordered
        >
          <a-descriptions-item label="用户名">{{ userInfo.username }}</a-descriptions-item>
          <a-descriptions-item label="昵称">{{ userInfo.nickname }}</a-descriptions-item>
          <a-descriptions-item label="邮箱">{{ userInfo.email }}</a-descriptions-item>
          <a-descriptions-item label="手机号">{{ userInfo.phone ?? '-' }}</a-descriptions-item>
          <a-descriptions-item label="部门">{{ userInfo.deptName ?? '-' }}</a-descriptions-item>
          <a-descriptions-item label="状态">
            <a-tag :color="userInfo.status === UserStatus.ENABLED ? 'success' : 'error'">
              {{ userInfo.status === UserStatus.ENABLED ? '启用' : '禁用' }}
            </a-tag>
          </a-descriptions-item>
          <a-descriptions-item label="角色">
            <template v-if="userInfo.roles?.length">
              <a-tag v-for="role in userInfo.roles" :key="role.id">{{ role.name }}</a-tag>
            </template>
            <span v-else>-</span>
          </a-descriptions-item>
          <a-descriptions-item label="创建时间">{{ userInfo.createdAt }}</a-descriptions-item>
        </a-descriptions>
      </a-spin>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import type { UserInfo } from '@portal-web/shared/types/user'
import { UserStatus } from '@portal-web/shared/types/user'
import { message } from 'ant-design-vue'
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { getUserDetail } from '@/api/user'

defineOptions({ name: 'UserDetail' })

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const userInfo = ref<UserInfo>({
  id: '',
  username: '',
  nickname: '',
  email: '',
  phone: '',
  deptName: '',
  status: UserStatus.ENABLED,
  roles: [],
  permissions: [],
  createdAt: '',
})

onMounted(async () => {
  const rawId = route.params.id
  const id = Array.isArray(rawId) ? rawId[0] : rawId
  if (!id) {
    message.error('用户ID不存在')
    handleBack()
    return
  }
  try {
    loading.value = true
    userInfo.value = await getUserDetail(id)
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : '加载用户详情失败'
    message.error(msg)
  } finally {
    loading.value = false
  }
})

function handleBack() {
  router.push('/user/list')
}
</script>

<style module lang="scss">
.container {
  padding: var(--spacing-md);
}
</style>
