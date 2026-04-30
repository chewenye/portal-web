// E2E 测试 Fixtures

import { test as base, expect, Page } from '@playwright/test'

// 扩展测试 fixtures
type TestFixtures = {
  authenticatedPage: Page
}

export const test = base.extend<TestFixtures>({
  authenticatedPage: async ({ page }, use) => {
    // 登录
    await page.goto('/login')
    await page.fill('[data-test="username"]', 'admin')
    await page.fill('[data-test="password"]', '123456')
    await page.click('[data-test="submit"]')

    // 等待登录 API 完成（检查 token 已存储）
    await page.waitForFunction(
      () => {
        try {
          const store = localStorage.getItem('user-store')
          return store && JSON.parse(store).token
        } catch {
          return false
        }
      },
      { timeout: 10000 },
    )

    await use(page)
  },
})

export { expect }

// 测试辅助函数
export async function login(page: Page, username = 'admin', password = '123456') {
  await page.goto('/login')
  await page.fill('[data-test="username"]', username)
  await page.fill('[data-test="password"]', password)
  await page.click('[data-test="submit"]')
  await page.waitForFunction(
    () => {
      try {
        const store = localStorage.getItem('user-store')
        return store && JSON.parse(store).token
      } catch {
        return false
      }
    },
    { timeout: 10000 },
  )
}

export async function logout(page: Page) {
  await page.click('[data-test="user-menu"]')
  await page.click('[data-test="logout"]')
  await page.waitForURL('**/login**')
}
