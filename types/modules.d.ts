// Module declarations

// Pinia persist plugin - module augmentation
interface PersistOptions {
  key?: string
  paths?: string[]
  storage?: Storage
}

declare module 'pinia' {
  export interface DefineStoreOptionsBase<S, Store> {
    persist?: boolean | PersistOptions
  }
}

// Ant Design Vue component types
declare module 'ant-design-vue/es/*' {
  import type { DefineComponent } from 'vue'

  const component: DefineComponent
  export default component
}

// MSW handlers
declare module 'msw' {
  export interface SetupWorkerApi {
    start(options?: StartOptions): Promise<void>
    stop(): void
  }

  interface StartOptions {
    onUnhandledRequest?: 'bypass' | 'warn' | 'error' | ((req: Request) => void)
    serviceWorker?: {
      url?: string
      options?: RegistrationOptions
    }
  }
}

export {}
