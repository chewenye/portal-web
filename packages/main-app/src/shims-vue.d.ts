/* eslint-disable @typescript-eslint/no-explicit-any */
declare module '*.vue' {
  import type { DefineComponent } from 'vue'

  const component: DefineComponent<object, object, unknown>
  export default component
}

// Ant Design Vue icons - 动态导入的类型声明
declare module '@ant-design/icons-vue/es/icons/*' {
  import type { DefineComponent } from 'vue'

  const component: DefineComponent
  export default component
}
