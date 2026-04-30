<template>
  <a-modal
    v-model:open="visible"
    :title="isEdit ? '编辑菜单' : '新增菜单'"
    :width="640"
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
      <!-- 上级菜单 -->
      <a-form-item
        label="上级菜单"
        name="parentId"
      >
        <a-tree-select
          v-model:value="formData.parentId"
          :tree-data="treeData"
          placeholder="选择上级菜单（不选则为一级菜单）"
          :dropdown-style="{ maxHeight: '300px', overflow: 'auto' }"
          allow-clear
          tree-default-expand-all
          :field-names="{ label: 'title', value: 'id', children: 'children' }"
        />
      </a-form-item>

      <!-- 菜单类型 -->
      <a-form-item
        label="菜单类型"
        name="type"
      >
        <a-radio-group
          v-model:value="formData.type"
          @change="handleTypeChange"
        >
          <a-radio value="directory">目录</a-radio>
          <a-radio value="menu">菜单</a-radio>
          <a-radio value="button">按钮</a-radio>
        </a-radio-group>
      </a-form-item>

      <!-- 菜单名称 -->
      <a-form-item
        label="菜单名称"
        name="title"
      >
        <a-input
          v-model:value="formData.title"
          placeholder="请输入菜单名称"
        />
      </a-form-item>

      <!-- 路由名称 -->
      <a-form-item
        v-if="formData.type !== 'button'"
        label="路由名称"
        name="name"
      >
        <a-input
          v-model:value="formData.name"
          placeholder="请输入路由 name（唯一标识）"
        />
      </a-form-item>

      <!-- 路由路径 -->
      <a-form-item
        v-if="formData.type !== 'button'"
        label="路由路径"
        name="path"
      >
        <a-input
          v-model:value="formData.path"
          placeholder="请输入路由 path"
        />
      </a-form-item>

      <!-- 组件路径 -->
      <a-form-item
        v-if="formData.type === 'menu'"
        label="组件路径"
        name="component"
      >
        <a-input
          v-model:value="formData.component"
          placeholder="格式: appName/componentName"
        />
        <div class="form-hint">远程组件格式：子应用名/组件名，如 user/UserList</div>
      </a-form-item>

      <!-- 图标 -->
      <a-form-item
        v-if="formData.type !== 'button'"
        label="图标"
        name="icon"
      >
        <a-input
          v-model:value="formData.icon"
          placeholder="请输入图标名称"
        >
          <template #prefix>
            <component
              :is="currentIcon"
              v-if="currentIcon"
            />
          </template>
        </a-input>
      </a-form-item>

      <!-- 权限标识 -->
      <a-form-item
        label="权限标识"
        name="permissions"
      >
        <a-select
          v-model:value="formData.permissions"
          mode="tags"
          placeholder="输入权限标识，按回车添加"
          :options="permissionOptions"
        />
        <div class="form-hint">按钮类型建议格式：module:resource:action</div>
      </a-form-item>

      <!-- 排序 -->
      <a-form-item
        label="排序"
        name="sort"
      >
        <a-input-number
          v-model:value="formData.sort"
          :min="0"
          :max="999"
        />
      </a-form-item>

      <!-- 状态 -->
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

      <!-- 显示/隐藏 -->
      <a-form-item
        v-if="formData.type !== 'button'"
        label="是否显示"
        name="visible"
      >
        <a-switch v-model:checked="formData.visible" />
      </a-form-item>

      <!-- 缓存 -->
      <a-form-item
        v-if="formData.type === 'menu'"
        label="页面缓存"
        name="cache"
      >
        <a-switch v-model:checked="formData.cache" />
      </a-form-item>

      <!-- 固定标签 -->
      <a-form-item
        v-if="formData.type === 'menu'"
        label="固定标签"
        name="affix"
      >
        <a-switch v-model:checked="formData.affix" />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup lang="ts">
import type { Menu } from '@portal-web/shared/types/menu'
import { MenuStatus } from '@portal-web/shared/types/menu'
import type { FormInstance, TreeSelectProps } from 'ant-design-vue'
import { message } from 'ant-design-vue'
import { computed, defineAsyncComponent, ref, watch } from 'vue'

import { DEFAULT_MENU_FORM, type MenuFormData } from './types'

import { createMenu, updateMenu } from '@/api/menu'

// Props
const props = defineProps<{
  menuTree: Menu[]
  editData?: Menu | null
}>()

// Emits
const emit = defineEmits<{
  success: []
}>()

// State
const visible = ref(false)
const loading = ref(false)
const formRef = ref<FormInstance>()
const formData = ref<MenuFormData>({ ...DEFAULT_MENU_FORM })

// Computed
const isEdit = computed(() => !!formData.value.id)
const statusChecked = computed({
  get: () => formData.value.status === MenuStatus.ENABLED,
  set: (val: boolean) => {
    formData.value.status = val ? MenuStatus.ENABLED : MenuStatus.DISABLED
  },
})

// 树形选择数据
const treeData = computed<TreeSelectProps['treeData']>(() => {
  const transform = (menus: Menu[], level = 0): any[] => {
    if (level >= 3) return [] // 最多 4 级，父级最多 3 级
    return menus
      .filter((m) => m.type !== 'button')
      .map((m) => ({
        id: m.id,
        title: m.title,
        disabled: formData.value.id === m.id, // 不能选择自己作为父级
        children: m.children?.length ? transform(m.children, level + 1) : undefined,
      }))
  }
  return [{ id: null, title: '顶级菜单', children: transform(props.menuTree) }]
})

// 动态图标加载
const currentIcon = computed(() => {
  const iconName = formData.value.icon
  if (!iconName || formData.value.type === 'button') return null
  try {
    return defineAsyncComponent(() =>
      import(`@ant-design/icons-vue/es/icons/${iconName}.js`).catch(() => null),
    )
  } catch {
    return null
  }
})

// 权限选项（基于菜单类型提示）
const permissionOptions = computed(() => {
  const prefix = formData.value.name?.toLowerCase() || 'module'
  const suggestions = ['view', 'add', 'edit', 'delete', 'export'].map((action) => ({
    label: `${prefix}:${action}`,
    value: `${prefix}:${action}`,
  }))
  return suggestions
})

// 表单校验规则
const rules = {
  title: [{ required: true, message: '请输入菜单名称', trigger: 'blur' }],
  name: [{ required: true, message: '请输入路由名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择菜单类型', trigger: 'change' }],
}

// 监听编辑数据变化
watch(
  () => props.editData,
  (data) => {
    if (data) {
      formData.value = {
        id: data.id,
        parentId: data.parentId,
        name: data.name,
        path: data.path,
        title: data.title,
        icon: data.icon || '',
        component: data.component || '',
        redirect: data.redirect || '',
        sort: data.sort,
        type: data.type,
        visible: data.visible,
        status: data.status ?? MenuStatus.ENABLED,
        externalLink: data.externalLink || '',
        cache: data.cache ?? false,
        affix: data.affix ?? false,
        permissions: data.permissions || [],
      }
    } else {
      formData.value = { ...DEFAULT_MENU_FORM }
    }
  },
  { immediate: true },
)

// Methods
function open() {
  visible.value = true
}

function handleCancel() {
  visible.value = false
  formRef.value?.resetFields()
  formData.value = { ...DEFAULT_MENU_FORM }
}

function handleTypeChange() {
  // 切换类型时清空部分字段
  if (formData.value.type === 'button') {
    formData.value.path = ''
    formData.value.component = ''
    formData.value.icon = ''
  }
}

async function handleOk() {
  try {
    await formRef.value?.validate()
    loading.value = true

    if (isEdit.value && formData.value.id) {
      await updateMenu(formData.value.id, formData.value)
      message.success('更新成功')
    } else {
      await createMenu(formData.value)
      message.success('创建成功')
    }

    visible.value = false
    emit('success')
    handleCancel()
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'errorFields' in error) return
    const msg = error instanceof Error ? error.message : '操作失败'
    message.error(msg)
  } finally {
    loading.value = false
  }
}

// Expose
defineExpose({ open })
</script>

<style scoped lang="scss">
.form-hint {
  color: #999;
  font-size: 12px;
  margin-top: 4px;
}
</style>
