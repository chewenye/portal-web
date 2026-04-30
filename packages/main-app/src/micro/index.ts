// 微前端模块导出

// 远程组件加载
export {
  loadRemoteComponent,
  createRemoteAsyncComponent,
  preloadSubApp,
  clearRemoteCache,
  getCacheStatus,
} from './loader'

// 路由预加载
export { scheduleRoutePrefetch } from './prefetch'

// 路由生成
export {
  transformMenusToRoutes,
  flattenRoutes,
  filterRoutesWithComponent,
  findRouteByPath,
  findMenuByPath,
  getAllRouteNames,
} from './routeGenerator'
