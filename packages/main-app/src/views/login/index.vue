<template>
  <div :class="$style.container">
    <div :class="$style.content">
      <div :class="$style.header">
        <img src="@/assets/logo.svg" alt="Logo" :class="$style.logo" />
        <h1 :class="$style.title">{{ APP_TITLE }}</h1>
        <p :class="$style.desc">企业级门户管理系统</p>
      </div>

      <a-form
        data-test="login-form"
        :model="formState"
        :rules="rules"
        :class="$style.form"
        @finish="handleSubmit"
      >
        <a-form-item name="username">
          <a-input
            v-model:value="formState.username"
            data-test="username"
            size="large"
            placeholder="请输入用户名"
          >
            <template #prefix>
              <UserOutlined />
            </template>
          </a-input>
        </a-form-item>

        <a-form-item name="password">
          <a-input-password
            v-model:value="formState.password"
            data-test="password"
            size="large"
            placeholder="请输入密码"
          >
            <template #prefix>
              <LockOutlined />
            </template>
          </a-input-password>
        </a-form-item>

        <a-form-item>
          <div :class="$style.remember">
            <a-checkbox v-model:checked="formState.rememberMe">
              记住我
            </a-checkbox>
            <a :class="$style.forgot" href="#">忘记密码?</a>
          </div>
        </a-form-item>

        <a-form-item>
          <a-button
            type="primary"
            size="large"
            html-type="submit"
            data-test="submit"
            :loading="loading"
            block
          >
            登录
          </a-button>
        </a-form-item>
      </a-form>

      <div :class="$style.footer">
        <span>其他登录方式</span>
        <div :class="$style.social">
          <GithubOutlined />
          <WechatOutlined />
          <AlipayCircleOutlined />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  UserOutlined,
  LockOutlined,
  GithubOutlined,
  WechatOutlined,
  AlipayCircleOutlined,
} from '@ant-design/icons-vue'
import { APP_NAME, DEFAULT_ROUTE } from '@portal-web/shared/constants'
import { useMessage } from '@portal-web/shared/hooks'
import { useUserStore, useMenuStore } from '@portal-web/shared/store'
import {
  Form as AForm,
  FormItem as AFormItem,
  Input as AInput,
  InputPassword as AInputPassword,
  Button as AButton,
  Checkbox as ACheckbox,
} from 'ant-design-vue'
import { reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { resetRouteRegistration } from '@/router/guard'

// 导出给模板使用
const APP_TITLE = APP_NAME

interface FormState {
  username: string
  password: string
  rememberMe: boolean
}

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const message = useMessage()

const loading = ref(false)

const formState = reactive<FormState>({
  username: '',
  password: '',
  rememberMe: false,
})

const rules = {
  username: [{ required: true, message: '请输入用户名' }],
  password: [{ required: true, message: '请输入密码' }],
}

async function handleSubmit() {
  loading.value = true

  try {
    await userStore.login({
      username: formState.username,
      password: formState.password,
      rememberMe: formState.rememberMe,
    })

    message.success('登录成功')

    // 重置菜单和路由状态，确保重新加载
    const menuStore = useMenuStore()
    menuStore.resetState()
    resetRouteRegistration(router)

    // 跳转到目标页面或默认页面（验证重定向路径为内部路径）
    const redirect = (route.query.redirect as string) || DEFAULT_ROUTE
    const safeRedirect = redirect.startsWith('/') ? redirect : DEFAULT_ROUTE
    await router.push(safeRedirect)
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : '登录失败'
    message.error(msg)
  } finally {
    loading.value = false
  }
}
</script>

<style module lang="scss">
.container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.content {
  width: 100%;
  max-width: 400px;
  padding: var(--spacing-xl);
  background-color: var(--bg-primary);
  border-radius: var(--border-radius-lg);
  box-shadow: var(--shadow-lg);
}

.header {
  text-align: center;
  margin-bottom: var(--spacing-xl);
}

.logo {
  width: 48px;
  height: 48px;
}

.title {
  margin: var(--spacing-sm) 0 0;
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary);
}

.desc {
  margin: var(--spacing-xs) 0 0;
  font-size: 14px;
  color: var(--text-secondary);
}

.form {
  width: 100%;
}

.remember {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.forgot {
  color: var(--primary-color);
}

.footer {
  margin-top: var(--spacing-lg);
  text-align: center;

  span {
    font-size: 14px;
    color: var(--text-tertiary);
  }
}

.social {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-md);
  margin-top: var(--spacing-sm);
  font-size: 20px;
  color: var(--text-tertiary);
  cursor: pointer;

  > *:hover {
    color: var(--primary-color);
  }
}
</style>
