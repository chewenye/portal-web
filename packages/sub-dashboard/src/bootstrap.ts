// bootstrap.ts - 子应用实际入口
// 此文件包含原 main.ts 的所有逻辑，由 main.ts 异步加载

import { createSubApp } from '@portal-web/shared/utils'

import App from './App.vue'
import enUSDashboard from './locales/en-US/dashboard'
import zhCNDashboard from './locales/zh-CN/dashboard'
import router from './router'

const messages = {
  'zh-CN': { dashboard: zhCNDashboard },
  'en-US': { dashboard: enUSDashboard },
}

const app = createSubApp({ App, router, messages })
app.mount('#app')
