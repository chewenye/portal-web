/**
 * E2E test: MF remote component loading after login
 * Validates the splitChunks: false fix for sub-app container availability
 */
import { expect, test } from '@playwright/test'

test.describe('MF Remote Loading', () => {
  test('should load sub-dashboard after login', async ({ page }) => {
    // Collect console messages
    const consoleErrors: string[] = []
    const consoleLogs: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text())
      }
      if (msg.text().includes('[Micro]')) {
        consoleLogs.push(msg.text())
      }
    })

    // Navigate to login
    await page.goto('http://localhost:8900/login')
    await page.waitForLoadState('networkidle')

    // Fill login form - Ant Design Vue uses .ant-input on the actual input element
    const usernameInput = page.locator('.ant-input').first()
    await usernameInput.fill('admin')

    const passwordInput = page.locator('input[type="password"]')
    await passwordInput.fill('123456')

    // Submit via Ant Design Vue form (triggers validation + @finish)
    await page.locator('.ant-btn-primary').click()

    // Wait for navigation away from login page
    await page.waitForURL((url) => !url.pathname.includes('/login'), { timeout: 15000 })

    // Wait for MF components to load
    await page.waitForTimeout(8000)

    // Check that MF container errors did NOT occur
    const mfErrors = consoleErrors.filter(
      (e) => e.includes('Container') && e.includes('not available'),
    )
    expect(mfErrors).toHaveLength(0)

    // Check MF loading logs
    const loadSuccess = consoleLogs.filter((l) => l.includes('loaded successfully'))
    const loadFailed = consoleLogs.filter((l) => l.includes('Failed to load'))

    console.log('Page URL:', page.url())
    console.log('MF success:', loadSuccess.length, '| MF failed:', loadFailed.length)
    console.log('Console errors:', consoleErrors.length)
    if (loadSuccess.length > 0) console.log('Loaded:', loadSuccess.join(', '))
    if (loadFailed.length > 0) console.log('Failed:', loadFailed.join(', '))
    if (mfErrors.length > 0) console.log('MF errors:', mfErrors.join('\n'))

    // Assert: no MF loading failures
    expect(loadFailed).toHaveLength(0)
  })
})
