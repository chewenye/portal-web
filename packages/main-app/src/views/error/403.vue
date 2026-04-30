<template>
  <div :class="$style.container">
    <div :class="$style.content">
      <div :class="$style.icon">
        <StopOutlined />
      </div>
      <h1 :class="$style.title">403</h1>
      <p :class="$style.desc">抱歉，您无权访问此页面</p>
      <a-button type="primary" @click="goBack">
        返回上一页
      </a-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { StopOutlined } from '@ant-design/icons-vue'
import { Button as AButton } from 'ant-design-vue'
import { useRouter } from 'vue-router'

const router = useRouter()

function goBack() {
  router.go(-1)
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
  color: var(--error-color);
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
