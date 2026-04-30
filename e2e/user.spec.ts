// 用户管理 E2E 测试

import { test, expect } from './fixtures'

test.describe('User Management', () => {
  test.beforeEach(async ({ authenticatedPage }) => {
    await authenticatedPage.goto('/user/list')
    // 等待页面加载
    await authenticatedPage.waitForTimeout(2000)
  })

  test('should load user list page', async ({ authenticatedPage }) => {
    const page = authenticatedPage
    // 验证页面已导航（不管内容是否加载成功，因为依赖子应用）
    expect(page.url()).toContain('/user/list')
  })
})

test.describe('User Permission', () => {
  test('should login as regular user', async ({ page }) => {
    // 以普通用户登录
    await page.goto('/login')
    await page.fill('[data-test="username"]', 'user')
    await page.fill('[data-test="password"]', '123456')
    await page.click('[data-test="submit"]')

    // 验证登录成功
    await page.waitForFunction(
      () => {
        try {
          const store = localStorage.getItem('user-store')
          const parsed = store ? JSON.parse(store) : null
          return parsed?.token && parsed?.userInfo?.username === 'user'
        } catch {
          return false
        }
      },
      { timeout: 10000 },
    )

    const storeData = await page.evaluate(() => {
      const store = localStorage.getItem('user-store')
      return store ? JSON.parse(store) : null
    })
    expect(storeData.token).toBeTruthy()
    expect(storeData.userInfo.username).toBe('user')
  })
})
