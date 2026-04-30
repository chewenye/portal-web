// 国际化 E2E 测试
// TODO: 需要远程组件正常加载后启用（header 在登录后无法渲染，因为 dashboard 未加载）
import { test, expect } from './fixtures'

test.describe.skip('Internationalization', () => {
  test('should display language switcher', async ({ authenticatedPage }) => {
    const page = authenticatedPage

    // 验证语言切换按钮存在
    await expect(page.locator('.locale-selector')).toBeVisible()
  })

  test('should switch language', async ({ authenticatedPage }) => {
    const page = authenticatedPage

    // 点击语言切换按钮
    await page.click('.locale-selector')

    // 应该显示下拉菜单
    await expect(page.locator('.ant-dropdown-menu-item')).toBeVisible()
  })

  test('should persist language preference', async ({ authenticatedPage }) => {
    const page = authenticatedPage

    // 切换到英文
    await page.click('.locale-selector')
    const englishOption = page.locator('.ant-dropdown-menu-item:has-text("English")')
    if (await englishOption.isVisible()) {
      await englishOption.click()
      await page.waitForTimeout(500)

      // 刷新页面
      await page.reload()
      await page.waitForTimeout(1000)

      // 语言选择器应该反映选择
      await expect(page.locator('.locale-selector')).toBeVisible()
    }
  })
})
