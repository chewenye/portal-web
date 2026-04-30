/**
 * 菜单相关 Mock 处理器
 */

import type { MenuApiItem } from '@portal-web/shared/types/menu'
import { delay, http, HttpResponse } from 'msw'

import { generateMenuData, generateRealisticMenuData, getMenuVersion } from '../data/menus'
import { SUCCESS_CODE } from '../utils/constants'

const API_BASE = '/api'

// 菜单数据存储（模拟数据库）
let menuDatabase: MenuApiItem[] = []
let menuVersion = getMenuVersion()

/**
 * 初始化菜单数据
 */
function initMenuData() {
  if (menuDatabase.length === 0) {
    // 默认使用真实数据（匹配子应用），可通过环境变量配置大规模测试数据
    const useLargeData = process.env.VITE_MOCK_LARGE_MENU === 'true'
    menuDatabase = useLargeData ? generateMenuData() : generateRealisticMenuData()
  }
}

/**
 * 将扁平菜单转换为树形结构
 */
function buildMenuTree(menus: MenuApiItem[], parentId: string | null = null): any[] {
  return menus
    .filter((menu) => menu.parentId === parentId)
    .sort((a, b) => a.sort - b.sort)
    .map((menu) => ({
      ...menu,
      visible: menu.visible === 1,
      status: menu.status,
      cache: menu.cache === 1,
      affix: menu.affix === 1,
      permissions: menu.permissions ? menu.permissions.split(',').filter(Boolean) : [],
      children: buildMenuTree(menus, menu.id),
    }))
}

/**
 * 过滤用户可访问的菜单（基于权限）
 */
function filterMenusByPermissions(menus: MenuApiItem[], permissions: string[]): MenuApiItem[] {
  return menus.filter((menu) => {
    // 目录类型始终显示（如果子菜单有权限）
    if (menu.type === 'directory') return true

    // 没有权限要求的菜单始终显示
    if (!menu.permissions) return true

    // 检查权限
    const menuPermissions = menu.permissions.split(',').filter(Boolean)
    return menuPermissions.some((p) => permissions.includes(p) || p.endsWith(':view'))
  })
}

export const menuHandlers = [
  // 获取当前用户菜单（扁平结构）
  // 前端通过 transformApiMenus + flatToTree 自行构建树形结构
  // 此处返回原始 MenuApiItem[] 数据，不做格式转换
  http.get(`${API_BASE}/menu/user`, async () => {
    await delay(300)
    initMenuData()

    // 模拟用户权限（实际应从 token 解析）
    const userPermissions = ['system:view', 'user:view', 'order:view', 'dashboard:view']

    const filteredMenus = filterMenusByPermissions(menuDatabase, userPermissions)

    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: {
        menus: filteredMenus,
        version: menuVersion,
      },
      timestamp: Date.now(),
    })
  }),

  // 获取菜单版本号（用于增量更新）
  http.get(`${API_BASE}/menu/version`, async () => {
    await delay(100)
    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: {
        version: menuVersion,
        updatedAt: new Date().toISOString(),
      },
      timestamp: Date.now(),
    })
  }),

  // 获取完整菜单树（管理后台用）
  http.get(`${API_BASE}/menu/tree`, async () => {
    await delay(300)
    initMenuData()

    const menuTree = buildMenuTree(menuDatabase)

    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: menuTree,
      timestamp: Date.now(),
    })
  }),

  // 获取菜单列表（分页，管理后台用）
  http.get(`${API_BASE}/menu/list`, async ({ request }) => {
    await delay(300)
    initMenuData()

    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '1')
    const pageSize = parseInt(url.searchParams.get('pageSize') || '20')
    const name = url.searchParams.get('name') || ''
    const type = url.searchParams.get('type') || ''
    const status = url.searchParams.get('status') || ''

    // 过滤
    let filtered = [...menuDatabase]
    if (name) {
      filtered = filtered.filter(
        (m) => m.name.toLowerCase().includes(name.toLowerCase()) || m.title.includes(name),
      )
    }
    if (type) {
      filtered = filtered.filter((m) => m.type === type)
    }
    if (status !== '') {
      filtered = filtered.filter((m) => m.status === parseInt(status))
    }

    // 分页
    const total = filtered.length
    const start = (page - 1) * pageSize
    const end = start + pageSize
    const list = filtered.slice(start, end)

    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: {
        list,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
      timestamp: Date.now(),
    })
  }),

  // 获取单个菜单详情
  http.get(`${API_BASE}/menu/:id`, async ({ params }) => {
    await delay(200)
    initMenuData()

    const { id } = params
    const menu = menuDatabase.find((m) => m.id === id)

    if (!menu) {
      return HttpResponse.json(
        {
          code: 404,
          message: '菜单不存在',
          data: null,
          timestamp: Date.now(),
        },
        { status: 404 },
      )
    }

    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: menu,
      timestamp: Date.now(),
    })
  }),

  // 新增菜单
  http.post(`${API_BASE}/menu`, async ({ request }) => {
    await delay(300)
    initMenuData()

    const body = (await request.json()) as Partial<MenuApiItem>

    // 生成新 ID
    const newId = String(Math.max(...menuDatabase.map((m) => parseInt(m.id))) + 1)

    const newMenu: MenuApiItem = {
      id: newId,
      parentId: body.parentId || null,
      name: body.name || '',
      path: body.path || '',
      title: body.title || '',
      icon: body.icon || '',
      component: body.component || '',
      redirect: body.redirect || '',
      sort: body.sort || 0,
      type: body.type || 'menu',
      visible: body.visible ?? 1,
      status: body.status ?? 1,
      externalLink: body.externalLink || '',
      cache: body.cache ?? 0,
      affix: body.affix ?? 0,
      permissions: body.permissions || '',
    }

    menuDatabase.push(newMenu)
    menuVersion = getMenuVersion() // 更新版本号

    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: newMenu,
      timestamp: Date.now(),
    })
  }),

  // 批量更新菜单排序（必须在 /:id 之前注册，避免 "sort" 被当作 :id 匹配）
  http.put(`${API_BASE}/menu/sort`, async ({ request }) => {
    await delay(300)
    initMenuData()

    const body = (await request.json()) as { id: string; sort: number }[]

    body.forEach(({ id, sort }) => {
      const menu = menuDatabase.find((m) => m.id === id)
      if (menu) {
        menu.sort = sort
      }
    })

    menuVersion = getMenuVersion()

    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: null,
      timestamp: Date.now(),
    })
  }),

  // 更新菜单
  http.put(`${API_BASE}/menu/:id`, async ({ params, request }) => {
    await delay(300)
    initMenuData()

    const { id } = params
    const body = (await request.json()) as Partial<MenuApiItem>

    const index = menuDatabase.findIndex((m) => m.id === id)
    if (index === -1) {
      return HttpResponse.json(
        {
          code: 404,
          message: '菜单不存在',
          data: null,
          timestamp: Date.now(),
        },
        { status: 404 },
      )
    }

    menuDatabase[index] = {
      ...menuDatabase[index],
      ...body,
      id: menuDatabase[index].id, // ID 不可修改
    }

    menuVersion = getMenuVersion() // 更新版本号

    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: menuDatabase[index],
      timestamp: Date.now(),
    })
  }),

  // 删除菜单
  http.delete(`${API_BASE}/menu/:id`, async ({ params }) => {
    await delay(300)
    initMenuData()

    const { id } = params

    // 检查是否有子菜单
    const hasChildren = menuDatabase.some((m) => m.parentId === id)
    if (hasChildren) {
      return HttpResponse.json(
        {
          code: 400,
          message: '存在子菜单，无法删除',
          data: null,
          timestamp: Date.now(),
        },
        { status: 400 },
      )
    }

    const index = menuDatabase.findIndex((m) => m.id === id)
    if (index === -1) {
      return HttpResponse.json(
        {
          code: 404,
          message: '菜单不存在',
          data: null,
          timestamp: Date.now(),
        },
        { status: 404 },
      )
    }

    menuDatabase.splice(index, 1)
    menuVersion = getMenuVersion() // 更新版本号

    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: null,
      timestamp: Date.now(),
    })
  }),

  // 获取完整菜单列表（扁平结构，管理后台用）
  http.get(`${API_BASE}/menu/all`, async () => {
    await delay(200)
    initMenuData()

    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: menuDatabase,
      timestamp: Date.now(),
    })
  }),

  // 兼容旧 API 路径
  http.get(`${API_BASE}/menus`, async () => {
    await delay(300)
    initMenuData()

    const menuTree = buildMenuTree(menuDatabase)

    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: menuTree,
      timestamp: Date.now(),
    })
  }),

  http.get(`${API_BASE}/menus/user`, async () => {
    await delay(300)
    initMenuData()

    const userPermissions = ['system:view', 'user:view', 'order:view', 'dashboard:view']
    const filteredMenus = filterMenusByPermissions(menuDatabase, userPermissions)

    return HttpResponse.json({
      code: SUCCESS_CODE,
      message: 'success',
      data: {
        menus: filteredMenus,
        version: menuVersion,
      },
      timestamp: Date.now(),
    })
  }),
]
