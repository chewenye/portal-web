<template>
  <a-modal
    v-model:open="visible"
    title="分配权限"
    :width="500"
    :confirm-loading="loading"
    @cancel="handleCancel"
    @ok="handleOk"
  >
    <a-spin :spinning="treeLoading">
      <a-tree
        v-model:checked-keys="checkedKeys"
        :tree-data="treeData"
        checkable
        default-expand-all
        :field-names="{ title: 'label', key: 'value', children: 'children' }"
      />
    </a-spin>
  </a-modal>
</template>

<script setup lang="ts">
import type { Menu } from '@portal-web/shared/types/menu'
import { message } from 'ant-design-vue'
import { ref } from 'vue'

import { getMenuTree } from '@/api/menu'
import { updateRolePermissions } from '@/api/role'

const props = defineProps<{
  roleId: string
  initialPermissions?: string[]
}>()

const emit = defineEmits<{
  success: []
}>()

const visible = ref(false)
const loading = ref(false)
const treeLoading = ref(false)
const checkedKeys = ref<string[]>([])
const treeData = ref<{ label: string; value: string; children?: any[] }[]>([])

async function fetchMenuTree() {
  try {
    treeLoading.value = true
    const menus = await getMenuTree()
    treeData.value = transformMenuTree(menus)
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : '加载菜单失败'
    message.error(msg)
  } finally {
    treeLoading.value = false
  }
}

function transformMenuTree(menus: Menu[]): { label: string; value: string; children?: any[] }[] {
  return menus.map((menu) => {
    const node: { label: string; value: string; children?: any[] } = {
      label: menu.title,
      value: `${menu.name}:${menu.id}`,
    }
    if (menu.children?.length) {
      node.children = transformMenuTree(menu.children)
    }
    return node
  })
}

function open() {
  visible.value = true
  checkedKeys.value = props.initialPermissions ?? []
  fetchMenuTree()
}

function handleCancel() {
  visible.value = false
  checkedKeys.value = []
}

async function handleOk() {
  try {
    loading.value = true
    await updateRolePermissions(props.roleId, checkedKeys.value)
    message.success('权限更新成功')
    visible.value = false
    emit('success')
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : '权限更新失败'
    message.error(msg)
  } finally {
    loading.value = false
  }
}

defineExpose({ open })
</script>
