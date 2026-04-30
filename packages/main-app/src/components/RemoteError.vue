<template>
  <div :class="$style.container">
    <div :class="$style.content">
      <div :class="$style.icon">
        <WarningOutlined />
      </div>
      <h2 :class="$style.title">组件加载失败</h2>
      <p :class="$style.desc">
        无法加载 "{{ componentName }}"，请检查子应用是否正常运行
      </p>
      <div :class="$style.actions">
        <a-button
          type="primary"
          :loading="retrying"
          @click="handleRetry"
        >
          重新加载
        </a-button>
        <a-button @click="goHome">
          返回首页
        </a-button>
      </div>
      <div
        v-if="isDev && error"
        :class="$style.diagnostic"
        @click="showDetail = !showDetail"
      >
        <span :class="$style.diagnosticToggle">
          诊断信息 {{ showDetail ? '▲' : '▼' }}
        </span>
        <pre v-if="showDetail">{{ errorMessage }}</pre>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { WarningOutlined } from '@ant-design/icons-vue'
import { DEFAULT_ROUTE } from '@portal-web/shared/constants'
import { Button as AButton } from 'ant-design-vue'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps<{
  componentName?: string
  error?: unknown
  onRetry?: () => void
}>()

const router = useRouter()
const retrying = ref(false)
const showDetail = ref(false)

const isDev = process.env.NODE_ENV === 'development'

const errorMessage = computed(() => {
  if (props.error instanceof Error) return props.error.message
  return String(props.error ?? 'Unknown error')
})

async function handleRetry() {
  if (!props.onRetry) return
  retrying.value = true
  try {
    await props.onRetry()
  } finally {
    retrying.value = false
  }
}

function goHome() {
  router.push(DEFAULT_ROUTE)
}
</script>

<style module lang="scss">
.container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  padding: var(--spacing-lg);
  background-color: var(--bg-secondary);
}

.content {
  text-align: center;
}

.icon {
  font-size: 48px;
  color: var(--warning-color);
}

.title {
  margin: var(--spacing-sm) 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
}

.desc {
  margin-bottom: var(--spacing-md);
  font-size: 14px;
  color: var(--text-secondary);
}

.actions {
  display: flex;
  gap: var(--spacing-sm);
  justify-content: center;
}

.diagnostic {
  margin-top: var(--spacing-md);
  cursor: pointer;
  user-select: none;
}

.diagnosticToggle {
  font-size: 12px;
  color: var(--text-secondary);
}

.diagnostic pre {
  margin-top: var(--spacing-xs);
  padding: var(--spacing-sm);
  overflow: auto;
  font-size: 12px;
  text-align: left;
  background-color: var(--bg-primary);
  border: 1px solid var(--border-color-secondary);
  border-radius: 4px;
}
</style>
