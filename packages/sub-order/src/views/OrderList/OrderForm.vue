<template>
  <a-modal
    v-model:open="visible"
    :title="isEdit ? t('order.form.editTitle', '编辑订单') : t('order.form.addTitle', '新增订单')"
    :width="600"
    :confirm-loading="loading"
    @cancel="handleCancel"
    @ok="handleOk"
  >
    <a-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      :label-col="{ span: 5 }"
      :wrapper-col="{ span: 18 }"
    >
      <a-form-item
        v-if="isEdit"
        :label="t('order.form.orderNo', '订单编号')"
      >
        <a-input
          :value="formData.orderNo"
          disabled
        />
      </a-form-item>

      <a-form-item
        :label="t('order.form.customer', '客户')"
        name="customer"
      >
        <a-input
          v-model:value="formData.customer"
          :placeholder="t('order.form.customerPlaceholder', '请输入客户名称')"
        />
      </a-form-item>

      <a-form-item
        :label="t('order.form.amount', '金额')"
        name="amount"
      >
        <a-input-number
          v-model:value="formData.amount"
          :min="0"
          :precision="2"
          :placeholder="t('order.form.amountPlaceholder', '请输入金额')"
          style="width: 100%"
        />
      </a-form-item>

      <a-form-item
        :label="t('order.form.status', '状态')"
        name="status"
      >
        <a-select
          v-model:value="formData.status"
          :placeholder="t('common.form.pleaseSelect', '请选择')"
        >
          <a-select-option
            v-for="opt in statusOptions"
            :key="opt.value"
            :value="opt.value"
          >
            {{ opt.label }}
          </a-select-option>
        </a-select>
      </a-form-item>

      <a-form-item
        :label="t('order.form.address', '收货地址')"
        name="address"
      >
        <a-textarea
          v-model:value="formData.address"
          :placeholder="t('order.form.addressPlaceholder', '请输入收货地址')"
          :rows="3"
        />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup lang="ts">
import { useFormModal } from '@portal-web/shared/hooks'
import type { OrderItem, OrderStatus } from '@portal-web/shared/types/order'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { DEFAULT_ORDER_FORM, type OrderFormData, orderToFormData } from './types'

import { createOrder, updateOrder } from '@/api/order'

const { t } = useI18n()

const emit = defineEmits<{
  success: []
}>()

const {
  visible,
  loading,
  formData,
  isEdit,
  formRef,
  open: modalOpen,
  openEdit: modalOpenEdit,
  handleOk,
  handleCancel,
} = useFormModal<OrderItem, OrderFormData>(
  {
    defaultForm: DEFAULT_ORDER_FORM,
    createFn: createOrder,
    updateFn: updateOrder,
    toFormData: orderToFormData,
  },
  emit,
)

const originalStatus = ref<OrderStatus | null>(null)

const allowedStatusTransitions: Record<OrderStatus, OrderStatus[]> = {
  pending: ['pending', 'paid', 'cancelled'],
  paid: ['paid', 'shipped', 'cancelled'],
  shipped: ['shipped', 'completed'],
  completed: ['completed'],
  cancelled: ['cancelled'],
}

const statusOptions = computed(() => {
  const allStatuses: { value: OrderStatus; label: string }[] = [
    { value: 'pending', label: t('order.status.pending', '待付款') },
    { value: 'paid', label: t('order.status.paid', '已付款') },
    { value: 'shipped', label: t('order.status.shipped', '已发货') },
    { value: 'completed', label: t('order.status.completed', '已完成') },
    { value: 'cancelled', label: t('order.status.cancelled', '已取消') },
  ]
  if (!isEdit.value || !originalStatus.value) return allStatuses
  const allowed = allowedStatusTransitions[originalStatus.value]
  return allStatuses.filter((s) => allowed?.includes(s.value))
})

const rules = computed(() => ({
  customer: [{ required: true, message: t('order.form.customerRequired', '请输入客户名称'), trigger: 'blur' }],
  amount: [{ required: true, message: t('order.form.amountRequired', '请输入金额'), trigger: 'blur' }],
  address: [{ required: true, message: t('order.form.addressRequired', '请输入收货地址'), trigger: 'blur' }],
}))

function openCreate() {
  originalStatus.value = null
  modalOpen()
}

function openForEdit(item: OrderItem) {
  originalStatus.value = item.status
  modalOpenEdit(item)
}

defineExpose({ open: openCreate, openEdit: openForEdit })
</script>
