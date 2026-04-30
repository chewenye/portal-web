/**
 * 菜单管理类型定义
 */

import type { Menu } from '@portal-web/shared/types/menu'
import { MenuType, MenuStatus } from '@portal-web/shared/types/menu'

/**
 * 菜单表格项（带层级信息）
 */
export interface MenuTableItem extends Menu {
  level: number // 层级深度 0-3
  hasChildren: boolean // 是否有子节点
}

/**
 * 菜单表单数据
 */
export interface MenuFormData {
  id?: string
  parentId: string | null
  name: string
  path: string
  title: string
  icon: string
  component: string
  redirect: string
  sort: number
  type: MenuType
  visible: boolean
  status: MenuStatus
  externalLink: string
  cache: boolean
  affix: boolean
  permissions: string[]
}

/**
 * 菜单树选择项
 */
export interface MenuTreeSelect {
  id: string
  title: string
  level: number
  disabled?: boolean
  children?: MenuTreeSelect[]
}

/**
 * 图标选项
 */
export interface IconOption {
  label: string
  value: string
}

/**
 * 菜单类型选项
 */
export const MENU_TYPE_OPTIONS = [
  { label: '目录', value: MenuType.DIRECTORY },
  { label: '菜单', value: MenuType.MENU },
  { label: '按钮', value: MenuType.BUTTON },
]

/**
 * 菜单状态选项
 */
export const MENU_STATUS_OPTIONS = [
  { label: '启用', value: MenuStatus.ENABLED },
  { label: '禁用', value: MenuStatus.DISABLED },
]

/**
 * 默认表单值
 */
export const DEFAULT_MENU_FORM: MenuFormData = {
  parentId: null,
  name: '',
  path: '',
  title: '',
  icon: '',
  component: '',
  redirect: '',
  sort: 0,
  type: MenuType.MENU,
  visible: true,
  status: MenuStatus.ENABLED,
  externalLink: '',
  cache: false,
  affix: false,
  permissions: [],
}
