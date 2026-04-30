/**
 * 将菜单 name（PascalCase）转换为 i18n key
 * e.g. 'Dashboard' → 'menu.dashboard', 'UserCenter' → 'menu.userCenter'
 */
export function menuNameToI18nKey(name: string): string {
  return `menu.${name.charAt(0).toLowerCase() + name.slice(1)}`
}
