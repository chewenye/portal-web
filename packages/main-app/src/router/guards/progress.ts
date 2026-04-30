import 'nprogress/nprogress.css'

import NProgress from 'nprogress'

NProgress.configure({ showSpinner: false })

export function startProgress() {
  NProgress.start()
}

export function stopProgress() {
  NProgress.done()
}

export function handleRouteError(error: unknown) {
  console.error('路由错误:', error)
  NProgress.done()
}
