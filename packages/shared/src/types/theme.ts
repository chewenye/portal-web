import { themeDefaults, layoutDefaults, presetColors as _presetColors } from '../config/project.config'

export interface ThemeConfig {
  primaryColor: string
  successColor: string
  warningColor: string
  errorColor: string
  infoColor: string
  borderRadius: number
  colorBgHeader: string
  colorBgBody: string
  colorBgContainer: string
}

export type ThemeMode = 'light' | 'dark' | 'auto'

export interface LayoutConfig {
  mode: LayoutMode
  contentMode: ContentMode
  headerHeight: number
  sidebarWidth: number
  collapsedWidth: number
  showFooter: boolean
  showLogo: boolean
  showBreadcrumb: boolean
  showTab: boolean
  showSettingButton: boolean
  fixedHeader: boolean
  fixedSidebar: boolean
}

export type LayoutMode = 'side' | 'top' | 'mix'

export type ContentMode = 'fluid' | 'fixed'

export interface AppConfig {
  theme: ThemeConfig
  layout: LayoutConfig
}

export interface PresetColor {
  name: string
  color: string
}

export const presetColors: PresetColor[] = _presetColors.map((c) => ({ name: c.name, color: c.color }))

export const lightTheme: ThemeConfig = { ...themeDefaults.light }

export const darkTheme: ThemeConfig = { ...themeDefaults.dark }

export const defaultLayout: LayoutConfig = { ...layoutDefaults }
