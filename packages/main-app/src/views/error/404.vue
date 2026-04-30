<template>
  <div :class="$style.container">
    <div :class="$style.content">
      <div :class="$style.icon">
        <QuestionCircleOutlined />
      </div>
      <h1 :class="$style.title">404</h1>
      <p :class="$style.desc">抱歉，您访问的页面不存在</p>
      <a-button type="primary" @click="goHome">
        返回首页
      </a-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { QuestionCircleOutlined } from '@ant-design/icons-vue'
import { DEFAULT_ROUTE } from '@portal-web/shared/constants'
import { Button as AButton } from 'ant-design-vue'
import { useRouter } from 'vue-router'

const router = useRouter()

function goHome() {
  router.push(DEFAULT_ROUTE)
}
</script>

<style module lang="scss">
.container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background-color: var(--bg-secondary);
}

.content {
  text-align: center;
}

.icon {
  font-size: 80px;
  color: var(--warning-color);
}

.title {
  margin: var(--spacing-md) 0 var(--spacing-sm);
  font-size: 72px;
  font-weight: 600;
  color: var(--text-primary);
}

.desc {
  margin-bottom: var(--spacing-lg);
  font-size: 16px;
  color: var(--text-secondary);
}
</style>
