<template>
  <div :class="$style.container">
    <a-card
      :title="t('order.detail.title')"
      :class="$style.card"
    >
      <template #extra>
        <a-button @click="handleBack">{{ t('common.buttons.back') }}</a-button>
      </template>

      <a-spin :spinning="loading">
        <!-- 基本信息 -->
        <a-descriptions
          :title="t('order.detail.basicInfo')"
          :column="2"
          bordered
        >
          <a-descriptions-item :label="t('order.form.orderNo')">
            {{ orderInfo.orderNo }}
          </a-descriptions-item>
          <a-descriptions-item :label="t('order.form.customer')">
            {{ orderInfo.customer }}
          </a-descriptions-item>
          <a-descriptions-item :label="t('order.form.amount')">
            <span style="color: #f5222d">¥{{ formatAmount(orderInfo.amount) }}</span>
          </a-descriptions-item>
          <a-descriptions-item :label="t('order.form.status')">
            <a-tag :color="getStatusColor(orderInfo.status)">
              {{ t(`order.status.${orderInfo.status}`) }}
            </a-tag>
          </a-descriptions-item>
          <a-descriptions-item
            :label="t('order.form.address', '收货地址')"
            :span="2"
          >
            {{ orderInfo.address || '-' }}
          </a-descriptions-item>
          <a-descriptions-item :label="t('order.form.createTime')">
            {{ orderInfo.createdAt || '-' }}
          </a-descriptions-item>
          <a-descriptions-item :label="t('order.form.updateTime')">
            {{ orderInfo.updatedAt || '-' }}
          </a-descriptions-item>
        </a-descriptions>

        <!-- 商品信息 -->
        <a-divider>{{ t('order.detail.productInfo') }}</a-divider>

        <a-table
          :columns="goodsColumns"
          :data-source="orderInfo.goods"
          :pagination="false"
          size="small"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'price'">
              ¥{{ (record.price ?? 0).toFixed(2) }}
            </template>
            <template v-if="column.key === 'subtotal'">
              ¥{{ (record.subtotal ?? 0).toFixed(2) }}
            </template>
          </template>
        </a-table>

        <!-- 操作日志 -->
        <a-divider>{{ t('order.detail.operationLog') }}</a-divider>

        <a-timeline>
          <a-timeline-item
            v-for="(log, index) in orderInfo.logs"
            :key="index"
            :color="getLogColor(log.type)"
          >
            <p>
              <strong>{{ log.action }}</strong>
            </p>
            <p>{{ log.operator }} - {{ log.time }}</p>
          </a-timeline-item>
        </a-timeline>
      </a-spin>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import type { OrderDetail as OrderDetailType } from '@portal-web/shared/types/order'
import { message } from 'ant-design-vue'
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'

import { getOrderDetail } from '@/api/order'
import { formatAmount, getStatusColor } from '@/utils/order'

defineOptions({ name: 'OrderDetail' })

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const loading = ref(false)

const orderInfo = ref<OrderDetailType>({
  id: '',
  orderNo: '',
  customer: '',
  amount: 0,
  status: 'pending',
  createdAt: '',
  address: '',
  updatedAt: '',
  goods: [],
  logs: [],
})

const goodsColumns = computed(() => [
  { title: t('order.goods.name'), dataIndex: 'name', key: 'name' },
  { title: t('order.goods.price'), dataIndex: 'price', key: 'price' },
  { title: t('order.goods.quantity'), dataIndex: 'quantity', key: 'quantity' },
  { title: t('order.goods.subtotal'), dataIndex: 'subtotal', key: 'subtotal' },
])

function getLogColor(type: string) {
  const map: Record<string, string> = {
    success: 'green',
    info: 'blue',
    warning: 'orange',
    error: 'red',
    default: 'gray',
  }
  return map[type] || 'gray'
}

function handleBack() {
  router.push('/order/list')
}

onMounted(async () => {
  const rawId = route.params.id
  const id = Array.isArray(rawId) ? rawId[0] : rawId
  if (!id) {
    message.error(t('order.action.actionFailed'))
    handleBack()
    return
  }
  try {
    loading.value = true
    orderInfo.value = await getOrderDetail(id)
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : t('order.action.actionFailed')
    message.error(msg)
  } finally {
    loading.value = false
  }
})
</script>

<style module lang="scss">
.container {
  padding: var(--spacing-md);
}
</style>
