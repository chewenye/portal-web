/**
 * 菜单 Mock 数据生成器
 * 支持生成大规模 4 级菜单结构
 */

import type { MenuApiItem } from '@portal-web/shared/types/menu'

/**
 * 菜单图标库
 */
// @ts-expect-error 菜单图标库（mock 数据生成用）
const _icons = [
  'DashboardOutlined',
  'UserOutlined',
  'TeamOutlined',
  'SettingOutlined',
  'FileTextOutlined',
  'OrderedListOutlined',
  'AppstoreOutlined',
  'BarChartOutlined',
  'PieChartOutlined',
  'ShopOutlined',
  'ShoppingCartOutlined',
  'WalletOutlined',
  'SafetyOutlined',
  'LockOutlined',
  'ApiOutlined',
  'DatabaseOutlined',
  'CloudOutlined',
  'MonitorOutlined',
  'NotificationOutlined',
  'MessageOutlined',
  'MailOutlined',
  'PhoneOutlined',
  'EnvironmentOutlined',
  'CalendarOutlined',
  'ClockCircleOutlined',
  'HistoryOutlined',
  'BookOutlined',
  'ReadOutlined',
  'QuestionCircleOutlined',
  'InfoCircleOutlined',
]

/**
 * 按钮操作类型
 */
const buttonActions = [
  'add',
  'edit',
  'delete',
  'view',
  'export',
  'import',
  'audit',
  'publish',
  'enable',
  'disable',
]

/**
 * 子应用组件映射
 * 格式: { 菜单名: '子应用名/组件名' }
 */
// @ts-expect-error 子应用组件映射（mock 数据生成用）
const _componentMap: Record<string, string> = {
  Dashboard: 'sub_dashboard/Dashboard',
  UserList: 'sub_user/UserList',
  UserDetail: 'sub_user/UserDetail',
  RoleManage: 'sub_user/RoleManage',
  OrderList: 'sub_order/OrderList',
  OrderDetail: 'sub_order/OrderDetail',
}

/**
 * 菜单名称配置
 */
const menuNames = {
  // 一级目录 (directory 类型不需要 component)
  level1: [
    {
      name: 'Dashboard',
      path: '/dashboard',
      title: '工作台',
      icon: 'DashboardOutlined',
      component: 'sub_dashboard/Dashboard',
    },
    { name: 'System', path: '/system', title: '系统管理', icon: 'SettingOutlined', component: '' },
    { name: 'UserCenter', path: '/user', title: '用户中心', icon: 'UserOutlined', component: '' },
    {
      name: 'OrderCenter',
      path: '/order',
      title: '订单管理',
      icon: 'FileTextOutlined',
      component: '',
    },
    {
      name: 'ProductCenter',
      path: '/product',
      title: '商品中心',
      icon: 'ShopOutlined',
      component: '',
    },
    {
      name: 'DataAnalysis',
      path: '/analysis',
      title: '数据分析',
      icon: 'BarChartOutlined',
      component: '',
    },
    { name: 'Finance', path: '/finance', title: '财务管理', icon: 'WalletOutlined', component: '' },
    {
      name: 'Marketing',
      path: '/marketing',
      title: '营销中心',
      icon: 'NotificationOutlined',
      component: '',
    },
    { name: 'Content', path: '/content', title: '内容管理', icon: 'ReadOutlined', component: '' },
    { name: 'Customer', path: '/customer', title: '客户服务', icon: 'TeamOutlined', component: '' },
    { name: 'LogCenter', path: '/log', title: '日志管理', icon: 'HistoryOutlined', component: '' },
    {
      name: 'Monitor',
      path: '/monitor',
      title: '系统监控',
      icon: 'MonitorOutlined',
      component: '',
    },
    { name: 'Workflow', path: '/workflow', title: '流程管理', icon: 'ApiOutlined', component: '' },
    { name: 'Report', path: '/report', title: '报表中心', icon: 'PieChartOutlined', component: '' },
    {
      name: 'Security',
      path: '/security',
      title: '安全管理',
      icon: 'SafetyOutlined',
      component: '',
    },
  ],
  // 二级菜单模板
  level2: [
    { suffix: 'List', title: '列表管理' },
    { suffix: 'Manage', title: '综合管理' },
    { suffix: 'Config', title: '配置管理' },
    { suffix: 'Statistics', title: '统计分析' },
    { suffix: 'Record', title: '记录查询' },
  ],
  // 三级菜单模板
  level3: [
    { suffix: 'Detail', title: '详情' },
    { suffix: 'Audit', title: '审核' },
    { suffix: 'History', title: '历史记录' },
    { suffix: 'Export', title: '导出管理' },
  ],
}

let idCounter = 1

/**
 * 生成唯一 ID
 */
function nextId(): string {
  return String(idCounter++)
}

/**
 * 生成按钮权限菜单
 */
function generateButtons(
  parentId: string,
  parentName: string,
  permissions: string[],
): MenuApiItem[] {
  return buttonActions.map((action, index) => ({
    id: nextId(),
    parentId,
    name: `${parentName}${action.charAt(0).toUpperCase() + action.slice(1)}`,
    path: '',
    title: getActionTitle(action),
    icon: '',
    component: '',
    sort: index + 1,
    type: 'button' as const,
    visible: 1,
    status: 1,
    cache: 0,
    affix: 0,
    permissions: `${permissions.join(':')}:${action}`,
  }))
}

/**
 * 获取按钮操作中文名
 */
function getActionTitle(action: string): string {
  const map: Record<string, string> = {
    add: '新增',
    edit: '编辑',
    delete: '删除',
    view: '查看',
    export: '导出',
    import: '导入',
    audit: '审核',
    publish: '发布',
    enable: '启用',
    disable: '禁用',
  }
  return map[action] || action
}

/**
 * 生成大规模菜单数据
 * @param config 配置项
 */
export function generateMenuData(config?: {
  level1Count?: number // 一级菜单数量
  level2Count?: number // 每个一级下的二级数量
  level3Count?: number // 每个二级下的三级数量
  level4Count?: number // 每个三级下的四级数量
  withButtons?: boolean // 是否生成按钮
}): MenuApiItem[] {
  const {
    level1Count = 15,
    level2Count = 5,
    level3Count = 3,
    level4Count = 2,
    withButtons = true,
  } = config || {}

  idCounter = 1
  const menus: MenuApiItem[] = []

  // 生成一级菜单（目录）
  const level1Items = menuNames.level1.slice(0, level1Count)

  level1Items.forEach((level1, l1Index) => {
    const level1Id = nextId()

    // 一级目录
    menus.push({
      id: level1Id,
      parentId: null,
      name: level1.name,
      path: level1.path,
      title: level1.title,
      icon: level1.icon,
      component: '',
      sort: l1Index + 1,
      type: 'directory',
      visible: 1,
      status: 1,
      cache: 0,
      affix: l1Index === 0 ? 1 : 0,
      permissions: '',
    })

    // 生成二级菜单
    for (let l2 = 1; l2 <= level2Count; l2++) {
      const level2Id = nextId()
      const level2Template = menuNames.level2[(l2 - 1) % menuNames.level2.length]
      const level2Name = `${level1.name}${level2Template.suffix}`
      const level2Path = `${level1.path}/${level2Template.suffix.toLowerCase()}`

      menus.push({
        id: level2Id,
        parentId: level1Id,
        name: level2Name,
        path: level2Path,
        title: `${level1.title}${level2Template.title}`,
        icon: '',
        component: `${level1.name.replace('Center', '').toLowerCase()}/${level2Template.suffix}`,
        sort: l2,
        type: 'menu',
        visible: 1,
        status: 1,
        cache: l2 % 2 === 0 ? 1 : 0,
        affix: 0,
        permissions: `${level1.name.toLowerCase()}:${level2Template.suffix.toLowerCase()}:view`,
      })

      // 生成三级菜单
      for (let l3 = 1; l3 <= level3Count; l3++) {
        const level3Id = nextId()
        const level3Template = menuNames.level3[(l3 - 1) % menuNames.level3.length]
        const level3Name = `${level2Name}${level3Template.suffix}`
        const level3Path = `${level2Path}/${level3Template.suffix.toLowerCase()}`

        menus.push({
          id: level3Id,
          parentId: level2Id,
          name: level3Name,
          path: level3Path,
          title: `${level3Template.title}`,
          icon: '',
          component: `${level1.name.replace('Center', '').toLowerCase()}/${level2Template.suffix}${level3Template.suffix}`,
          sort: l3,
          type: 'menu',
          visible: 1,
          status: 1,
          cache: 0,
          affix: 0,
          permissions: `${level1.name.toLowerCase()}:${level2Template.suffix.toLowerCase()}:${level3Template.suffix.toLowerCase()}:view`,
        })

        // 生成四级菜单
        for (let l4 = 1; l4 <= level4Count; l4++) {
          const level4Id = nextId()
          const level4Name = `${level3Name}Tab${l4}`
          const level4Path = `${level3Path}/tab${l4}`

          menus.push({
            id: level4Id,
            parentId: level3Id,
            name: level4Name,
            path: level4Path,
            title: `标签页${l4}`,
            icon: '',
            component: '',
            sort: l4,
            type: 'menu',
            visible: 1,
            status: 1,
            cache: 1,
            affix: 0,
            permissions: `${level1.name.toLowerCase()}:${level2Template.suffix.toLowerCase()}:${level3Template.suffix.toLowerCase()}:tab${l4}:view`,
          })

          // 生成按钮权限
          if (withButtons) {
            const buttons = generateButtons(
              level4Id,
              level4Name,
              `${level1.name.toLowerCase()}:${level2Template.suffix.toLowerCase()}:${level3Template.suffix.toLowerCase()}:tab${l4}`.split(
                ':',
              ),
            )
            menus.push(...buttons)
          }
        }

        // 三级菜单的按钮
        if (withButtons && l3 === level3Count) {
          const buttons = generateButtons(
            level3Id,
            level3Name,
            `${level1.name.toLowerCase()}:${level2Template.suffix.toLowerCase()}:${level3Template.suffix.toLowerCase()}`.split(
              ':',
            ),
          )
          menus.push(...buttons)
        }
      }

      // 二级菜单的按钮
      if (withButtons && l2 === level2Count) {
        const buttons = generateButtons(
          level2Id,
          level2Name,
          `${level1.name.toLowerCase()}:${level2Template.suffix.toLowerCase()}`.split(':'),
        )
        menus.push(...buttons)
      }
    }
  })

  return menus
}

/**
 * 生成精简版菜单数据（用于开发测试）
 */
export function generateSimpleMenuData(): MenuApiItem[] {
  return generateMenuData({
    level1Count: 5,
    level2Count: 3,
    level3Count: 2,
    level4Count: 1,
    withButtons: true,
  })
}

/**
 * 生成真实的开发菜单数据（匹配实际子应用）
 * 用于开发环境，确保路由和组件能正确加载
 */
export function generateRealisticMenuData(): MenuApiItem[] {
  const menus: MenuApiItem[] = []
  let id = 1
  const nextId = () => String(id++)

  // 工作台 - 直接渲染页面
  menus.push({
    id: nextId(),
    parentId: null,
    name: 'Dashboard',
    path: '/dashboard',
    title: '工作台',
    icon: 'DashboardOutlined',
    component: 'sub_dashboard/Dashboard',
    sort: 1,
    type: 'menu',
    visible: 1,
    status: 1,
    cache: 0,
    affix: 1,
    permissions: 'dashboard:view',
  })

  // 用户中心 - 目录
  const userCenterId = nextId()
  menus.push({
    id: userCenterId,
    parentId: null,
    name: 'UserCenter',
    path: '/user',
    title: '用户中心',
    icon: 'UserOutlined',
    component: '',
    sort: 2,
    type: 'directory',
    visible: 1,
    status: 1,
    cache: 0,
    affix: 0,
    permissions: '',
  })

  // 用户管理
  menus.push({
    id: nextId(),
    parentId: userCenterId,
    name: 'UserList',
    path: '/user/list',
    title: '用户管理',
    icon: '',
    component: 'sub_user/UserList',
    sort: 1,
    type: 'menu',
    visible: 1,
    status: 1,
    cache: 0,
    affix: 0,
    permissions: 'user:view',
  })

  // 用户详情（隐藏菜单，不在侧边栏显示，但路由需注册）
  menus.push({
    id: nextId(),
    parentId: userCenterId,
    name: 'UserDetail',
    path: '/user/detail/:id',
    title: '用户详情',
    icon: '',
    component: 'sub_user/UserDetail',
    sort: 99,
    type: 'menu',
    visible: 0,
    status: 1,
    cache: 0,
    affix: 0,
    permissions: 'user:view',
  })

  // 角色管理
  menus.push({
    id: nextId(),
    parentId: userCenterId,
    name: 'RoleManage',
    path: '/user/role',
    title: '角色管理',
    icon: '',
    component: 'sub_user/RoleManage',
    sort: 2,
    type: 'menu',
    visible: 1,
    status: 1,
    cache: 0,
    affix: 0,
    permissions: 'role:view',
  })

  // 订单中心 - 目录
  const orderCenterId = nextId()
  menus.push({
    id: orderCenterId,
    parentId: null,
    name: 'OrderCenter',
    path: '/order',
    title: '订单管理',
    icon: 'FileTextOutlined',
    component: '',
    sort: 3,
    type: 'directory',
    visible: 1,
    status: 1,
    cache: 0,
    affix: 0,
    permissions: '',
  })

  // 订单列表
  menus.push({
    id: nextId(),
    parentId: orderCenterId,
    name: 'OrderList',
    path: '/order/list',
    title: '订单列表',
    icon: '',
    component: 'sub_order/OrderList',
    sort: 1,
    type: 'menu',
    visible: 1,
    status: 1,
    cache: 0,
    affix: 0,
    permissions: 'order:view',
  })

  // 订单详情（隐藏菜单）
  menus.push({
    id: nextId(),
    parentId: orderCenterId,
    name: 'OrderDetail',
    path: '/order/detail/:id',
    title: '订单详情',
    icon: '',
    component: 'sub_order/OrderDetail',
    sort: 99,
    type: 'menu',
    visible: 0,
    status: 1,
    cache: 0,
    affix: 0,
    permissions: 'order:view',
  })

  return menus
}

/**
 * 获取菜单版本号（基于日期）
 */
export function getMenuVersion(): string {
  return `v${new Date().toISOString().split('T')[0].replace(/-/g, '.')}`
}
