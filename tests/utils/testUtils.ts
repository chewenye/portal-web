// 测试工具函数

import type { VueWrapper } from '@vue/test-utils'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { vi } from 'vitest'
import type { Component } from 'vue'
import { createI18n } from 'vue-i18n'
import { createRouter, createWebHistory, Router } from 'vue-router'

// 创建测试用 Router
export function createTestRouter(routes: any[] = []): Router {
  return createRouter({
    history: createWebHistory(),
    routes: routes.length
      ? routes
      : [
          { path: '/', component: { template: '<div>Home</div>' } },
          { path: '/login', component: { template: '<div>Login</div>' } },
        ],
  })
}

// 创建测试用 Pinia
export function createTestPinia() {
  const pinia = createPinia()
  setActivePinia(pinia)
  return pinia
}

// 创建测试用 i18n
export function createTestI18n() {
  return createI18n({
    legacy: false,
    locale: 'zh-CN',
    messages: {
      'zh-CN': {
        common: {
          buttons: { confirm: '确认', cancel: '取消' },
          status: { success: '成功', failed: '失败' },
        },
      },
      'en-US': {
        common: {
          buttons: { confirm: 'Confirm', cancel: 'Cancel' },
          status: { success: 'Success', failed: 'Failed' },
        },
      },
    },
  })
}

// 组件挂载选项
interface MountOptions {
  props?: Record<string, any>
  slots?: Record<string, any>
  global?: {
    plugins?: any[]
    mocks?: Record<string, any>
    stubs?: Record<string, any>
  }
}

// 挂载组件（带全局配置）
export function mountComponent<T extends Component>(
  component: T,
  options: MountOptions = {},
): VueWrapper<any> {
  const { props = {}, slots = {}, global = {} } = options

  const pinia = createTestPinia()
  const router = createTestRouter()
  const i18n = createTestI18n()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return mount(
    component as any,
    {
      props,
      slots,
      global: {
        plugins: [pinia, router, i18n, ...(global.plugins || [])],
        mocks: global.mocks,
        stubs: global.stubs,
      },
    } as any,
  ) as VueWrapper<any>
}

// 等待更新
export async function flushPromises(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0))
}

// 模拟 localStorage
export function mockLocalStorage() {
  const store: Record<string, string> = {}

  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key]
    }),
    clear: vi.fn(() => {
      Object.keys(store).forEach((key) => delete store[key])
    }),
  }
}

// 模拟 sessionStorage
export function mockSessionStorage() {
  const store: Record<string, string> = {}

  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key]
    }),
    clear: vi.fn(() => {
      Object.keys(store).forEach((key) => delete store[key])
    }),
  }
}
