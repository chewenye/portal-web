// 登录流程 E2E 测试

import { test, expect } from './fixtures'

test.describe('Login Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
  })

  test('should display login form', async ({ page }) => {
    await expect(page.locator('[data-test="login-form"]')).toBeVisible()
    await expect(page.locator('[data-test="username"]')).toBeVisible()
    await expect(page.locator('[data-test="password"]')).toBeVisible()
    await expect(page.locator('[data-test="submit"]')).toBeVisible()
  })

  test('should show validation errors for empty fields', async ({ page }) => {
    // 清空默认值后提交
    await page.fill('[data-test="username"]', '')
    await page.fill('[data-test="password"]', '')
    await page.click('[data-test="submit"]')

    // 应该显示必填错误（用户名和密码两个）
    await expect(page.locator('.ant-form-item-explain-error').first()).toBeVisible()
  })

  test('should login successfully with valid credentials', async ({ page }) => {
    await page.fill('[data-test="username"]', 'admin')
    await page.fill('[data-test="password"]', '123456')
    await page.click('[data-test="submit"]')

    // 验证登录成功：token 存储到 localStorage
    await page.waitForFunction(
      () => {
        try {
          const store = localStorage.getItem('user-store')
          const parsed = store ? JSON.parse(store) : null
          return parsed?.token && parsed?.userInfo?.username === 'admin'
        } catch {
          return false
        }
      },
      { timeout: 10000 },
    )

    // 验证用户信息已存储
    const storeData = await page.evaluate(() => {
      const store = localStorage.getItem('user-store')
      return store ? JSON.parse(store) : null
    })
    expect(storeData.token).toBeTruthy()
    expect(storeData.userInfo.username).toBe('admin')
  })

  test('should show error for invalid credentials', async ({ page }) => {
    await page.fill('[data-test="username"]', 'invalid')
    await page.fill('[data-test="password"]', 'wrongpassword')
    await page.click('[data-test="submit"]')

    // 应该显示错误消息
    await expect(page.locator('.ant-message')).toBeVisible()
  })

  test('should redirect to login when accessing protected route', async ({ page }) => {
    await page.goto('/dashboard')

    // 应该重定向到登录页
    await expect(page).toHaveURL(/.*login/)
  })
})

test.describe('Logout Flow', () => {
  test('should logout and clear all state', async ({ authenticatedPage }) => {
    const page = authenticatedPage

    // 点击用户菜单打开 dropdown
    await page.click('[data-test="user-menu"]')

    // 等待 dropdown 渲染完成（Ant Design Vue 使用 portal 渲染到 body）
    await expect(page.locator('[data-test="logout"]')).toBeVisible()

    // 点击退出
    await page.click('[data-test="logout"]')

    // 应该跳转到登录页
    await expect(page).toHaveURL(/.*login/, { timeout: 10000 })

    // 验证 token 已清除
    const token = await page.evaluate(() => localStorage.getItem('ACCESS_TOKEN'))
    expect(token).toBeNull()

    // 验证 user-store 已清除
    const userStore = await page.evaluate(() => localStorage.getItem('user-store'))
    expect(userStore).toBeNull()

    // 验证 app-store 已清除
    const appStore = await page.evaluate(() => localStorage.getItem('app-store'))
    expect(appStore).toBeNull()
  })

  test('should preserve redirect parameter on logout', async ({ authenticatedPage }) => {
    const page = authenticatedPage

    // 导航到某个页面
    await page.goto('/user/list')

    // 退出
    await page.click('[data-test="user-menu"]')
    await expect(page.locator('[data-test="logout"]')).toBeVisible()
    await page.click('[data-test="logout"]')

    // 应该跳转到带 redirect 的登录页
    await expect(page).toHaveURL(/login\?redirect=/, { timeout: 10000 })
  })
})

test.describe('Session Management', () => {
  test('should store login state in localStorage', async ({ authenticatedPage }) => {
    const page = authenticatedPage

    // 验证 token 和用户信息已持久化
    const storeData = await page.evaluate(() => {
      const store = localStorage.getItem('user-store')
      return store ? JSON.parse(store) : null
    })
    expect(storeData.token).toBeTruthy()
    expect(storeData.userInfo).toBeTruthy()
  })
})
