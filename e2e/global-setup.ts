// E2E 测试全局 setup — 登录并保存 storageState

import * as fs from 'fs'
import * as path from 'path'

import { chromium, FullConfig } from '@playwright/test'

async function globalSetup(config: FullConfig) {
  const baseURL = config.projects[0]?.use?.baseURL || 'http://localhost:8900'
  const browser = await chromium.launch()
  const page = await browser.newPage()

  // 登录
  await page.goto(`${baseURL}/login`)
  await page.fill('[data-test="username"]', 'admin')
  await page.fill('[data-test="password"]', '123456')
  await page.click('[data-test="submit"]')

  // 等待登录成功（token 存入 localStorage）
  await page.waitForFunction(
    () => {
      try {
        const store = localStorage.getItem('user-store')
        return store && JSON.parse(store).token
      } catch {
        return false
      }
    },
    { timeout: 15000 },
  )

  // 保存认证状态
  const authDir = path.join(__dirname, '.auth')
  if (!fs.existsSync(authDir)) {
    fs.mkdirSync(authDir, { recursive: true })
  }
  await page.context().storageState({ path: path.join(authDir, 'admin.json') })

  await browser.close()
}

export default globalSetup
