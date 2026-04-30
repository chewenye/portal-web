// bootstrap.ts - 子应用实际入口
// 此文件包含原 main.ts 的所有逻辑，由 main.ts 异步加载

import { createSubApp } from '@portal-web/shared/utils'

import App from './App.vue'
import enUSUser from './locales/en-US/user'
import zhCNUser from './locales/zh-CN/user'
import router from './router'

const messages = {
  'zh-CN': { user: zhCNUser },
  'en-US': { user: enUSUser },
}

const app = createSubApp({ App, router, messages })
app.mount('#app')
