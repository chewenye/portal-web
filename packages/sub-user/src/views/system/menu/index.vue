<template>
  <div :class="$style.container">
    <a-card :class="$style.card">
      <!-- 搜索表单 -->
      <div :class="$style.search">
        <a-form layout="inline">
          <a-form-item label="菜单名称">
            <a-input
              v-model:value="searchText"
              placeholder="输入菜单名称搜索"
              allow-clear
              @press-enter="handleSearch"
            />
          </a-form-item>
          <a-form-item label="菜单类型">
            <a-select
              v-model:value="searchType"
              placeholder="全部类型"
              allow-clear
              style="width: 120px"
            >
              <a-select-option value="directory">目录</a-select-option>
              <a-select-option value="menu">菜单</a-select-option>
              <a-select-option value="button">按钮</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="状态">
            <a-select
              v-model:value="searchStatus"
              placeholder="全部状态"
              allow-clear
              style="width: 120px"
            >
              <a-select-option :value="MenuStatus.ENABLED">启用</a-select-option>
              <a-select-option :value="MenuStatus.DISABLED">禁用</a-select-option>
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
              <a-button @click="handleResetSearch">
                <template #icon><ReloadOutlined /></template>
                重置
              </a-button>
            </a-space>
          </a-form-item>
        </a-form>
      </div>

      <!-- 操作按钮 -->
      <div :class="$style.toolbar">
        <a-space>
          <a-button
            v-permission="'system:menu:add'"
            type="primary"
            @click="handleAdd"
          >
            <template #icon><PlusOutlined /></template>
            新增菜单
          </a-button>
          <a-button @click="handleExpandAll">
            {{ allExpanded ? '收起全部' : '展开全部' }}
          </a-button>
        </a-space>
      </div>

      <!-- 菜单树表格 -->
      <a-table
        :columns="columns"
        :data-source="filteredMenuList"
        :loading="loading"
        :pagination="false"
        :expanded-row-keys="expandedKeys"
        row-key="id"
        :default-expand-all-rows="true"
        @expand="handleExpand"
        @expanded-rows-change="handleExpandedRowsChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'title'">
            <span>{{ record.title }}</span>
            <a-tag
              v-if="record.externalLink"
              color="blue"
              style="margin-left: 4px"
            >
              外链
            </a-tag>
          </template>

          <template v-if="column.key === 'type'">
            <a-tag
              v-if="record.type === 'directory'"
              color="blue"
            >
              目录
            </a-tag>
            <a-tag
              v-else-if="record.type === 'menu'"
              color="green"
            >
              菜单
            </a-tag>
            <a-tag
              v-else-if="record.type === 'button'"
              color="orange"
            >
              按钮
            </a-tag>
          </template>

          <template v-if="column.key === 'icon'">
            <component
              :is="getIcon(record.icon)"
              v-if="record.icon && record.type !== 'button'"
            />
            <span v-else>-</span>
          </template>

          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === MenuStatus.ENABLED ? 'success' : 'error'">
              {{ record.status === MenuStatus.ENABLED ? '启用' : '禁用' }}
            </a-tag>
          </template>

          <template v-if="column.key === 'visible'">
            <a-tag
              v-if="record.type !== 'button'"
              :color="record.visible ? 'blue' : 'default'"
            >
              {{ record.visible ? '显示' : '隐藏' }}
            </a-tag>
            <span v-else>-</span>
          </template>

          <template v-if="column.key === 'cache'">
            <span v-if="record.type === 'menu'">{{ record.cache ? '是' : '否' }}</span>
            <span v-else>-</span>
          </template>

          <template v-if="column.key === 'action'">
            <a-space>
              <a-button
                v-permission="'system:menu:add'"
                type="link"
                size="small"
                @click="handleAddChild(record)"
              >
                新增子菜单
              </a-button>
              <a-button
                v-permission="'system:menu:edit'"
                type="link"
                size="small"
                @click="handleEdit(record)"
              >
                编辑
              </a-button>
              <a-popconfirm
                title="确定要删除此菜单吗？删除后不可恢复。"
                ok-text="确定"
                cancel-text="取消"
                @confirm="handleDelete(record)"
              >
                <a-button
                  v-permission="'system:menu:delete'"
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

    <!-- 菜单表单弹窗 -->
    <MenuForm
      ref="menuFormRef"
      :menu-tree="menuTree"
      :edit-data="editingMenu"
      @success="handleFormSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { PlusOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons-vue'
import type { Menu } from '@portal-web/shared/types/menu'
import { MenuStatus } from '@portal-web/shared/types/menu'
import { message } from 'ant-design-vue'
import { computed, defineAsyncComponent, onMounted, ref } from 'vue'

import MenuForm from './MenuForm.vue'

import { deleteMenu, getMenuTree } from '@/api/menu'

defineOptions({ name: 'MenuManage' })

// State
const loading = ref(false)
const menuTree = ref<Menu[]>([])
const searchText = ref('')
const searchType = ref<string | undefined>(undefined)
const searchStatus = ref<number | undefined>(undefined)
const expandedKeys = ref<string[]>([])
const allExpanded = ref(true)
const menuFormRef = ref<InstanceType<typeof MenuForm>>()
const editingMenu = ref<Menu | null>(null)

// 表格列定义
const columns = [
  { title: '菜单名称', dataIndex: 'title', key: 'title', width: 200 },
  { title: '类型', dataIndex: 'type', key: 'type', width: 80, align: 'center' as const },
  { title: '图标', dataIndex: 'icon', key: 'icon', width: 60, align: 'center' as const },
  { title: '路由名称', dataIndex: 'name', key: 'name', width: 140 },
  { title: '路由路径', dataIndex: 'path', key: 'path', width: 180 },
  { title: '组件路径', dataIndex: 'component', key: 'component', width: 160 },
  { title: '排序', dataIndex: 'sort', key: 'sort', width: 70, align: 'center' as const },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80, align: 'center' as const },
  { title: '可见', dataIndex: 'visible', key: 'visible', width: 70, align: 'center' as const },
  { title: '缓存', dataIndex: 'cache', key: 'cache', width: 70, align: 'center' as const },
  { title: '操作', key: 'action', width: 220, fixed: 'right' as const },
]

// 搜索过滤后的菜单列表
const filteredMenuList = computed(() => {
  if (!searchText.value && !searchType.value && searchStatus.value === undefined) {
    return menuTree.value
  }
  return filterMenuTree(menuTree.value)
})

// 图标加载
function getIcon(iconName: string | undefined) {
  if (!iconName) return null
  try {
    return defineAsyncComponent(() =>
      import(`@ant-design/icons-vue/es/icons/${iconName}.js`).catch(() => null),
    )
  } catch {
    return null
  }
}

// 加载菜单树
async function fetchMenuTree() {
  try {
    loading.value = true
    menuTree.value = await getMenuTree()
    // 默认展开全部
    expandedKeys.value = getAllMenuIds(menuTree.value)
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : '加载菜单失败'
    message.error(msg)
  } finally {
    loading.value = false
  }
}

// 获取所有菜单 ID（用于展开）
function getAllMenuIds(menus: Menu[]): string[] {
  const ids: string[] = []
  const traverse = (items: Menu[]) => {
    for (const item of items) {
      if (item.children?.length) {
        ids.push(item.id)
        traverse(item.children)
      }
    }
  }
  traverse(menus)
  return ids
}

// 搜索过滤
function filterMenuTree(menus: Menu[]): Menu[] {
  return menus.reduce<Menu[]>((acc, menu) => {
    const matchesSelf =
      (!searchText.value || menu.title.toLowerCase().includes(searchText.value.toLowerCase())) &&
      (!searchType.value || menu.type === searchType.value) &&
      (searchStatus.value === undefined || menu.status === searchStatus.value)

    const filteredChildren = menu.children?.length ? filterMenuTree(menu.children) : []

    if (matchesSelf || filteredChildren.length > 0) {
      acc.push({
        ...menu,
        children: filteredChildren.length > 0 ? filteredChildren : menu.children,
      })
    }
    return acc
  }, [])
}

// 展开/收起全部
function handleExpandAll() {
  if (allExpanded.value) {
    expandedKeys.value = []
    allExpanded.value = false
  } else {
    expandedKeys.value = getAllMenuIds(menuTree.value)
    allExpanded.value = true
  }
}

function handleExpand(expanded: boolean, record: Menu) {
  if (expanded) {
    expandedKeys.value = [...expandedKeys.value, record.id]
  } else {
    expandedKeys.value = expandedKeys.value.filter((k) => k !== record.id)
  }
}

function handleExpandedRowsChange(keys: string[]) {
  expandedKeys.value = keys
}

// 搜索
function handleSearch() {
  // filteredMenuList 会自动响应搜索条件变化
}

function handleResetSearch() {
  searchText.value = ''
  searchType.value = undefined
  searchStatus.value = undefined
}

// 新增菜单
function handleAdd() {
  editingMenu.value = null
  menuFormRef.value?.open()
}

// 新增子菜单
function handleAddChild(record: Menu) {
  editingMenu.value = { parentId: record.id } as Menu
  menuFormRef.value?.open()
}

// 编辑菜单
function handleEdit(record: Menu) {
  editingMenu.value = { ...record }
  menuFormRef.value?.open()
}

// 删除菜单
async function handleDelete(record: Menu) {
  if (record.children?.length) {
    message.warning('请先删除子菜单')
    return
  }
  try {
    await deleteMenu(record.id)
    message.success('删除成功')
    await fetchMenuTree()
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : '删除失败'
    message.error(msg)
  }
}

// 表单提交成功回调
async function handleFormSuccess() {
  await fetchMenuTree()
}

// 初始化
onMounted(() => {
  fetchMenuTree()
})
</script>

<style module lang="scss">
.container {
  padding: var(--spacing-md);
}

.search {
  margin-bottom: 16px;
}

.toolbar {
  margin-bottom: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
