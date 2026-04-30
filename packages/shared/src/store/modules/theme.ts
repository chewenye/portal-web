// 主题状态管理

import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import type { LayoutConfig, ThemeConfig, ThemeMode } from '../../types/theme'
import { darkTheme, defaultLayout, lightTheme } from '../../types/theme'

export const useThemeStore = defineStore(
  'theme',
  () => {
    // State
    const themeMode = ref<ThemeMode>('light')
    const systemIsDark = ref(false)
    const theme = ref<ThemeConfig>({ ...lightTheme })
    const layout = ref<LayoutConfig>({ ...defaultLayout })

    // Getters
    const resolvedIsDark = computed(() => {
      if (themeMode.value === 'auto') {
        return systemIsDark.value
      }
      return themeMode.value === 'dark'
    })

    const isDark = computed({
      get: () => resolvedIsDark.value,
      set: (val: boolean) => {
        themeMode.value = val ? 'dark' : 'light'
        theme.value = val ? { ...darkTheme } : { ...lightTheme }
        applyTheme()
      },
    })

    const primaryColor = computed(() => theme.value.primaryColor)

    const antdBgTokens = computed(() => ({
      colorBgHeader: theme.value.colorBgHeader,
      colorBgBody: theme.value.colorBgBody,
      colorBgContainer: theme.value.colorBgContainer,
    }))

    function setupSystemThemeListener(): () => void {
      if (typeof window === 'undefined' || !window.matchMedia) {
        return () => {}
      }
      const mql = window.matchMedia('(prefers-color-scheme: dark)')
      systemIsDark.value = mql.matches
      const handler = (e: MediaQueryListEvent) => {
        systemIsDark.value = e.matches
        if (themeMode.value === 'auto') {
          theme.value = e.matches ? { ...darkTheme } : { ...lightTheme }
        }
        applyTheme()
      }
      mql.addEventListener('change', handler)
      return () => mql.removeEventListener('change', handler)
    }

    function toggleTheme(): void {
      const wasDark = resolvedIsDark.value
      themeMode.value = wasDark ? 'light' : 'dark'
      theme.value = wasDark ? { ...lightTheme } : { ...darkTheme }
      applyTheme()
    }

    function setThemeMode(mode: ThemeMode): void {
      themeMode.value = mode
      theme.value = resolvedIsDark.value ? { ...darkTheme } : { ...lightTheme }
      applyTheme()
    }

    function setTheme(config: Partial<ThemeConfig>): void {
      theme.value = { ...theme.value, ...config }
      applyTheme()
    }

    const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/

    function setPrimaryColor(color: string): void {
      if (!HEX_COLOR_RE.test(color)) return
      theme.value = { ...theme.value, primaryColor: color }
      applyTheme()
    }

    function setLayout(config: Partial<LayoutConfig>): void {
      layout.value = { ...layout.value, ...config }
    }

    function resetLayout(): void {
      layout.value = { ...defaultLayout }
    }

    function applyTheme(): void {
      if (typeof document === 'undefined') return

      const root = document.documentElement

      root.style.setProperty('--primary-color', theme.value.primaryColor)
      root.style.setProperty('--success-color', theme.value.successColor)
      root.style.setProperty('--warning-color', theme.value.warningColor)
      root.style.setProperty('--error-color', theme.value.errorColor)
      root.style.setProperty('--info-color', theme.value.infoColor)
      root.style.setProperty('--border-radius', `${theme.value.borderRadius}px`)

      // 背景色（与 variables.css 的 :root/.dark 保持同步）
      root.style.setProperty('--bg-primary', theme.value.colorBgContainer)
      root.style.setProperty('--bg-secondary', theme.value.colorBgBody)

      root.classList.toggle('dark', resolvedIsDark.value)
      root.setAttribute('data-theme', resolvedIsDark.value ? 'dark' : 'light')
    }

    function migratePersistedState(): void {
      try {
        const raw = localStorage.getItem('theme-store')
        if (!raw) return
        const data = JSON.parse(raw)
        if (data && data.isDark !== undefined && data.themeMode === undefined) {
          data.themeMode = data.isDark ? 'dark' : 'light'
          delete data.isDark
          localStorage.setItem('theme-store', JSON.stringify(data))
        }
      } catch (e) {
        console.warn('[ThemeStore] Failed to migrate persisted state:', e)
      }
    }

    let cleanupListener: (() => void) | undefined

    function initTheme(): void {
      migratePersistedState()
      // 回填可能缺失的新字段（持久化旧数据兼容）
      const defaults = resolvedIsDark.value ? darkTheme : lightTheme
      theme.value = {
        ...defaults,
        ...theme.value,
        colorBgHeader: theme.value.colorBgHeader ?? defaults.colorBgHeader,
        colorBgBody: theme.value.colorBgBody ?? defaults.colorBgBody,
        colorBgContainer: theme.value.colorBgContainer ?? defaults.colorBgContainer,
      }
      cleanupListener?.()
      cleanupListener = setupSystemThemeListener()
      applyTheme()
    }

    return {
      // State
      theme,
      isDark,
      layout,
      themeMode,
      systemIsDark,

      // Getters
      resolvedIsDark,
      primaryColor,
      antdBgTokens,

      // Actions
      toggleTheme,
      setThemeMode,
      setTheme,
      setPrimaryColor,
      setLayout,
      resetLayout,
      applyTheme,
      initTheme,
    }
  },
  {
    persist: {
      key: 'theme-store',
      paths: ['themeMode', 'theme', 'layout'],
    },
  },
)
