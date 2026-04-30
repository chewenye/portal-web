// 用户状态管理

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

import { setMainToken, setRefreshToken, clearToken, getToken } from '../../auth/token'
import type { UserInfo, RoleInfo, LoginParams, LoginResult } from '../../types/user'
import { post, get } from '../../utils/http'

export const useUserStore = defineStore(
  'user',
  () => {
    // State
    const token = ref<string>(getToken())
    const userInfo = ref<UserInfo | null>(null)
    const roles = ref<RoleInfo[]>([])
    const permissions = ref<string[]>([])

    // Getters
    const isLoggedIn = computed(() => !!token.value && !!userInfo.value)
    const username = computed(() => userInfo.value?.username || '')
    const nickname = computed(() => userInfo.value?.nickname || '')
    const avatar = computed(() => userInfo.value?.avatar || '')

    /**
     * 登录
     */
    async function login(params: LoginParams): Promise<LoginResult> {
      const result = await post<LoginResult>('/auth/login', params)

      token.value = result.token
      setMainToken(result.token)
      setRefreshToken(result.refreshToken)

      if (result.user) {
        userInfo.value = result.user
        roles.value = result.user.roles || []
        permissions.value = result.user.permissions || []
      }

      return result
    }

    /**
     * 获取用户信息
     */
    async function getUserInfo(): Promise<UserInfo> {
      const result = await get<UserInfo>('/user/info')
      userInfo.value = result
      roles.value = result.roles || []
      permissions.value = result.permissions || []
      return result
    }

    /**
     * 登出
     */
    async function logout(): Promise<void> {
      try {
        await post('/auth/logout')
      } catch {
        // ignore — server-side session may already be invalid
      } finally {
        resetState()
        clearToken()
        // 每个 store 重置独立 try/catch，一个失败不影响其他
        try {
          const { useMenuStore } = await import('./menu')
          useMenuStore().resetState()
        } catch { /* ignore */ }
        try {
          const { useAppStore } = await import('./app')
          useAppStore().resetState()
        } catch { /* ignore */ }
        try {
          const { useNotificationStore } = await import('./notification')
          useNotificationStore().resetState()
        } catch { /* ignore */ }
      }
    }

    /**
     * 重置状态
     */
    function resetState(): void {
      token.value = ''
      userInfo.value = null
      roles.value = []
      permissions.value = []
    }

    /**
     * 检查是否有权限
     */
    function hasPermission(permission: string | string[]): boolean {
      if (permissions.value.includes('*')) return true

      if (Array.isArray(permission)) {
        return permission.some((p) => permissions.value.includes(p))
      }

      return permissions.value.includes(permission)
    }

    /**
     * 检查是否有角色
     */
    function hasRole(role: string | string[]): boolean {
      if (roles.value.some((r) => r.code === '*')) return true

      const roleCodes = roles.value.map((r) => r.code)

      if (Array.isArray(role)) {
        return role.some((r) => roleCodes.includes(r))
      }

      return roleCodes.includes(role)
    }

    /**
     * 设置 Token
     */
    function setToken(newToken: string): void {
      token.value = newToken
      setMainToken(newToken)
    }

    /**
     * 设置用户信息
     */
    function setUserInfo(info: UserInfo): void {
      userInfo.value = info
      roles.value = info.roles || []
      permissions.value = info.permissions || []
    }

    return {
      // State
      token,
      userInfo,
      roles,
      permissions,

      // Getters
      isLoggedIn,
      username,
      nickname,
      avatar,

      // Actions
      login,
      getUserInfo,
      logout,
      resetState,
      hasPermission,
      hasRole,
      setToken,
      setUserInfo,
    }
  },
  {
    persist: {
      key: 'user-store',
      paths: ['token', 'userInfo', 'roles', 'permissions'],
    },
  },
)
