<template>
  <div :class="$style.container">
    <a-card :class="$style.card">
      <!-- 搜索 -->
      <div :class="$style.search">
        <a-form layout="inline">
          <a-form-item :label="t('order.form.orderNo')">
            <a-input
              v-model:value="query.orderNo"
              :placeholder="t('order.list.searchPlaceholder')"
              allow-clear
              style="width: 200px"
            />
          </a-form-item>
          <a-form-item :label="t('order.form.status')">
            <a-select
              v-model:value="query.status"
              :placeholder="t('common.form.pleaseSelect')"
              allow-clear
              style="width: 120px"
            >
              <a-select-option
                v-for="(text, key) in statusMap"
                :key="key"
                :value="key"
              >
                {{ text }}
              </a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item>
            <a-space>
              <a-button
                type="primary"
                @click="handleSearch"
              >
                {{ t('common.buttons.search') }}
              </a-button>
              <a-button @click="handleReset">
                {{ t('common.buttons.reset') }}
              </a-button>
            </a-space>
          </a-form-item>
        </a-form>
      </div>

      <!-- 工具栏 -->
      <div :class="$style.toolbar">
        <a-space>
          <a-button
            v-permission="'order:add'"
            type="primary"
            @click="handleAdd"
          >
            <template #icon><PlusOutlined /></template>
            {{ t('order.list.addOrder') }}
          </a-button>
          <a-button @click="handleExport">
            {{ t('order.list.exportOrder') }}
          </a-button>
        </a-space>
      </div>

      <!-- 表格 -->
      <a-table
        :columns="columns"
        :data-source="dataSource"
        :loading="loading"
        :pagination="pagination"
        row-key="id"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">
              {{ t(`order.status.${record.status}`) }}
            </a-tag>
          </template>
          <template v-if="column.key === 'amount'">
            <span style="color: #f5222d">¥{{ formatAmount(record.amount) }}</span>
          </template>
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button
                type="link"
                size="small"
                @click="handleView(record)"
              >
                {{ t('common.buttons.view') }}
              </a-button>
              <a-button
                v-if="canEdit(record.status)"
                v-permission="'order:edit'"
                type="link"
                size="small"
                @click="handleEdit(record)"
              >
                {{ t('common.buttons.edit') }}
              </a-button>
              <a-button
                v-if="record.status === 'pending' || record.status === 'paid'"
                v-permission="'order:status'"
                type="link"
                size="small"
                danger
                @click="handleStatusTransition(record, 'cancelled')"
              >
                {{ t('order.action.cancel') }}
              </a-button>
              <a-button
                v-if="record.status === 'pending'"
                v-permission="'order:status'"
                type="link"
                size="small"
                @click="handleStatusTransition(record, 'paid')"
              >
                {{ t('order.action.pay') }}
              </a-button>
              <a-button
                v-if="record.status === 'paid'"
                v-permission="'order:status'"
                type="link"
                size="small"
                @click="handleStatusTransition(record, 'shipped')"
              >
                {{ t('order.action.ship') }}
              </a-button>
              <a-button
                v-if="record.status === 'shipped'"
                v-permission="'order:status'"
                type="link"
                size="small"
                @click="handleStatusTransition(record, 'completed')"
              >
                {{ t('order.action.complete') }}
              </a-button>
              <a-popconfirm
                v-if="canDelete(record.status)"
                :title="t('order.list.confirmDelete')"
                :ok-text="t('common.buttons.confirm')"
                :cancel-text="t('common.buttons.cancel')"
                @confirm="handleDelete(record)"
              >
                <a-button
                  v-permission="'order:delete'"
                  type="link"
                  size="small"
                  danger
                >
                  {{ t('common.buttons.delete') }}
                </a-button>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 订单表单弹窗 -->
    <OrderForm
      ref="orderFormRef"
      @success="refresh"
    />
  </div>
</template>

<script setup lang="ts">
import { PlusOutlined } from '@ant-design/icons-vue'
import { fromSlot, useDelete, useTable } from '@portal-web/shared/hooks'
import type { OrderItem, OrderListParams, OrderStatus } from '@portal-web/shared/types/order'
import { message } from 'ant-design-vue'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

import OrderForm from './OrderForm.vue'

import { deleteOrder, getOrderList, updateOrderStatus } from '@/api/order'
import { formatAmount, getStatusColor } from '@/utils/order'

defineOptions({ name: 'OrderList' })

const { t } = useI18n()
const router = useRouter()
const orderFormRef = ref<InstanceType<typeof OrderForm>>()

const {
  dataSource,
  loading,
  pagination,
  query,
  handleSearch,
  handleReset,
  handleTableChange,
  refresh,
} = useTable<OrderListParams, OrderItem>({
  fetchApi: getOrderList,
  defaultQuery: { orderNo: '', status: undefined },
})

const { handleDelete } = useDelete<OrderItem>({
  deleteApi: deleteOrder,
  getId: (item) => item.id,
  onSuccess: refresh,
})

const statusMap = computed(() => ({
  pending: t('order.status.pending'),
  paid: t('order.status.paid'),
  shipped: t('order.status.shipped'),
  completed: t('order.status.completed'),
  cancelled: t('order.status.cancelled'),
}))

const columns = computed(() => [
  { title: t('order.form.orderNo'), dataIndex: 'orderNo', key: 'orderNo' },
  { title: t('order.form.customer'), dataIndex: 'customer', key: 'customer' },
  { title: t('order.form.amount'), dataIndex: 'amount', key: 'amount' },
  { title: t('order.form.status'), dataIndex: 'status', key: 'status' },
  { title: t('order.form.createTime'), dataIndex: 'createdAt', key: 'createdAt' },
  { title: t('common.table.actions'), key: 'action', width: 280 },
])

function handleExport() {
  message.info(t('order.list.exportOrder'))
}

function canEdit(status: OrderStatus): boolean {
  return ['pending', 'paid', 'shipped'].includes(status)
}

function canDelete(status: OrderStatus): boolean {
  return ['pending', 'paid', 'shipped'].includes(status)
}

const statusSuccessKeys: Record<string, string> = {
  paid: 'order.action.paySuccess',
  shipped: 'order.action.shipSuccess',
  completed: 'order.action.completeSuccess',
  cancelled: 'order.action.cancelSuccess',
}

async function handleStatusTransition(record: OrderItem, targetStatus: OrderStatus) {
  try {
    await updateOrderStatus(record.id, targetStatus)
    const successKey = statusSuccessKeys[targetStatus] || 'order.action.actionSuccess'
    message.success(t(successKey))
    await refresh()
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : t('order.action.actionFailed')
    message.error(msg)
  }
}

function handleAdd() {
  orderFormRef.value?.open()
}

const handleEdit = fromSlot<OrderItem>((record) => {
  orderFormRef.value?.openEdit(record)
})

const handleView = fromSlot<OrderItem>((record) => {
  router.push(`/order/detail/${record.id}`)
})
</script>

<style module lang="scss">
.container {
  padding: var(--spacing-md);
}

.search {
  margin-bottom: var(--spacing-md);
}

.toolbar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: var(--spacing-md);
}
</style>
