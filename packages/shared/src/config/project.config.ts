import defaults from './project-defaults.json'

export const httpConfig = defaults.http
export const themeDefaults = defaults.theme
export const layoutDefaults = {
  ...defaults.layout,
  mode: defaults.layout.mode as 'side' | 'top' | 'mix',
  contentMode: defaults.layout.contentMode as 'fluid' | 'fixed',
}
export const presetColors = defaults.presetColors
export const wsConfig = defaults.websocket
export const paginationDefaults = defaults.pagination
export const featureDefaults = defaults.features
export const microFrontendDefaults = defaults.microFrontend
export const dateFormats = defaults.dateFormat
export const routeDefaults = defaults.route
export const errorMessages: Record<string, string> = defaults.errorMessages

export const projectConfig = defaults
export default projectConfig
