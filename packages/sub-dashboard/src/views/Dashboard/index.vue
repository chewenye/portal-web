<template>
  <div :class="$style.container">
    <!-- 欢迎语 -->
    <div :class="$style.welcome">
      <h2>{{ t('dashboard.welcome.title', { name: 'Admin' }) }}</h2>
      <span>{{ t('dashboard.welcome.lastUpdate', { time: lastUpdateTime }) }}</span>
    </div>

    <!-- 统计卡片 -->
    <a-row :gutter="16">
      <a-col :span="6">
        <a-card :class="$style.statCard">
          <div :class="$style.statContent">
            <div>
              <div :class="$style.statTitle">{{ t('dashboard.overview.todayVisit') }}</div>
              <div :class="$style.statValue">{{ statistics[0].value }}</div>
              <div :class="$style.statTrend">
                <span
                  :class="{
                    [$style.up]: statistics[0].trend > 0,
                    [$style.down]: statistics[0].trend < 0,
                  }"
                >
                  {{ statistics[0].trend > 0 ? '↑' : '↓' }} {{ Math.abs(statistics[0].trend) }}%
                </span>
                <span>
                  {{
                    t('dashboard.overview.trendDown', { percent: Math.abs(statistics[0].trend) })
                  }}
                </span>
              </div>
            </div>
            <span
              :class="[$style.statIcon, $style.blue]"
              aria-hidden="true"
            >
              <svg
                viewBox="64 64 896 896"
                width="1em"
                height="1em"
                fill="currentColor"
              >
                <path
                  d="M942.2 486.2C847.4 286.5 704.1 186 512 186c-192.2 0-354.4 100.5-449.2 300.3a60.3 60.3 0 000 51.5C134.6 751.5 277.8 852 512 852c234.7 0 370.6-99.7 449.2-299.3a60.3 60.3 0 00-19-66.5zM512 766c-161.6 0-278.5-67.4-370-202.7C234.5 427.8 351.4 358 512 358s278.5 69.8 370 205.3C790.5 698.6 673.6 766 512 766zm0-338c-74.2 0-134 60.3-134 134s59.8 134 134 134 134-60.3 134-134-59.8-134-134-134zm0 206c-39.5 0-72-32.5-72-72s32.5-72 72-72 72 32.5 72 72-32.5 72-72 72z"
                />
              </svg>
            </span>
          </div>
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card :class="$style.statCard">
          <div :class="$style.statContent">
            <div>
              <div :class="$style.statTitle">{{ t('dashboard.overview.totalUsers') }}</div>
              <div :class="$style.statValue">{{ statistics[1].value }}</div>
              <div :class="$style.statTrend">
                <span
                  :class="{
                    [$style.up]: statistics[1].trend > 0,
                    [$style.down]: statistics[1].trend < 0,
                  }"
                >
                  {{ statistics[1].trend > 0 ? '↑' : '↓' }} {{ Math.abs(statistics[1].trend) }}%
                </span>
                <span>
                  {{
                    t('dashboard.overview.trendDown', { percent: Math.abs(statistics[1].trend) })
                  }}
                </span>
              </div>
            </div>
            <span
              :class="[$style.statIcon, $style.green]"
              aria-hidden="true"
            >
              <svg
                viewBox="64 64 896 896"
                width="1em"
                height="1em"
                fill="currentColor"
              >
                <path
                  d="M858.5 763.6a374 374 0 00-80.5-119.5 375.63 375.63 0 00-119.5-80.5c-.4-.2-.8-.3-1.2-.5C719.5 518 760 444.5 760 362c0-137-111-248-248-248S264 225 264 362c0 82.5 40.5 156 102.8 201.1-.4.2-.8.3-1.2.5-44.8 18.9-85 46-119.5 80.5a374.01 374.01 0 00-80.5 119.5A371.74 371.74 0 00128 896c0 17.7 14.3 32 32 32h640c17.7 0 32-14.3 32-32a371.74 371.74 0 00-37.5-132.4zM512 150c89.1 0 162 72.4 162 162s-72.9 162-162 162-162-72.4-162-162 72.9-162 162-162zM196 864c11.3-88.2 62-168.3 128.5-223.5C352.5 622.5 408 608 464 608h96c56 0 111.5 14.5 139.5 32.5C766 695.7 816.7 775.8 828 864H196z"
                />
              </svg>
            </span>
          </div>
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card :class="$style.statCard">
          <div :class="$style.statContent">
            <div>
              <div :class="$style.statTitle">{{ t('dashboard.overview.totalOrders') }}</div>
              <div :class="$style.statValue">{{ statistics[2].value }}</div>
              <div :class="$style.statTrend">
                <span
                  :class="{
                    [$style.up]: statistics[2].trend > 0,
                    [$style.down]: statistics[2].trend < 0,
                  }"
                >
                  {{ statistics[2].trend > 0 ? '↑' : '↓' }} {{ Math.abs(statistics[2].trend) }}%
                </span>
                <span>
                  {{
                    t('dashboard.overview.trendDown', { percent: Math.abs(statistics[2].trend) })
                  }}
                </span>
              </div>
            </div>
            <span
              :class="[$style.statIcon, $style.orange]"
              aria-hidden="true"
            >
              <svg
                viewBox="64 64 896 896"
                width="1em"
                height="1em"
                fill="currentColor"
              >
                <path
                  d="M922.9 701.9H327.4l29.9-60.9 496.8-.9c16.8 0 31.2-12 34.2-28.6l68.8-382.3c2-11.2-1.2-22.7-8.7-31.2a36.1 36.1 0 00-27-12.1H283.7l-6.7-33.6a36.1 36.1 0 00-35.3-28.6H115.1a36.1 36.1 0 000 72.2h97.2l73.8 373.2-47.4 96.6a36.1 36.1 0 0032.4 52.2h651.8a36.1 36.1 0 000-72.2zM373.3 800a60 60 0 10120 0 60 60 0 10-120 0zm459.6 0a60 60 0 10120 0 60 60 0 10-120 0z"
                />
              </svg>
            </span>
          </div>
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card :class="$style.statCard">
          <div :class="$style.statContent">
            <div>
              <div :class="$style.statTitle">{{ t('dashboard.overview.totalRevenue') }}</div>
              <div :class="$style.statValue">{{ statistics[3].value }}</div>
              <div :class="$style.statTrend">
                <span
                  :class="{
                    [$style.up]: statistics[3].trend > 0,
                    [$style.down]: statistics[3].trend < 0,
                  }"
                >
                  {{ statistics[3].trend > 0 ? '↑' : '↓' }} {{ Math.abs(statistics[3].trend) }}%
                </span>
                <span>
                  {{
                    t('dashboard.overview.trendDown', { percent: Math.abs(statistics[3].trend) })
                  }}
                </span>
              </div>
            </div>
            <span
              :class="[$style.statIcon, $style.purple]"
              aria-hidden="true"
            >
              <svg
                viewBox="64 64 896 896"
                width="1em"
                height="1em"
                fill="currentColor"
              >
                <path
                  d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm0 820c-205.4 0-372-166.6-372-372s166.6-372 372-372 372 166.6 372 372-166.6 372-372 372zm47.6-473.6h-95.2V264h95.2v146.4zm0 294.4h-47.6v47.6h-47.6V704h-47.6v-47.6h47.6v-47.6h-47.6v-47.6h95.2v95.2h47.6V520h-47.6v-47.6h95.2V704h-47.6v47.6z"
                />
              </svg>
            </span>
          </div>
        </a-card>
      </a-col>
    </a-row>

    <!-- 图表区域 -->
    <a-row
      :gutter="16"
      :class="$style.charts"
    >
      <a-col :span="16">
        <a-card :title="t('dashboard.charts.sales')">
          <div
            ref="trendChartRef"
            :class="$style.chart"
          ></div>
        </a-card>
      </a-col>
      <a-col :span="8">
        <a-card :title="t('dashboard.charts.category')">
          <div
            ref="pieChartRef"
            :class="$style.chart"
          ></div>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<script setup lang="ts">
import { Card as ACard, Col as ACol, Row as ARow } from 'ant-design-vue'
import dayjs from 'dayjs'
import { init, type ECharts } from 'echarts'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'

defineOptions({ name: 'Dashboard' })

const { t } = useI18n()

const lastUpdateTime = computed(() => dayjs().format('YYYY-MM-DD HH:mm:ss'))

const statistics = ref([
  { key: 'todayVisit', value: '12,345', trend: 12.5 },
  { key: 'totalUsers', value: '8,846', trend: 8.1 },
  { key: 'totalOrders', value: '1,234', trend: -2.3 },
  { key: 'totalRevenue', value: '¥56,780', trend: 15.2 },
])

const trendChartRef = ref<HTMLElement>()
const pieChartRef = ref<HTMLElement>()
let trendChart: ECharts | null = null
let pieChart: ECharts | null = null

function initTrendChart() {
  if (!trendChartRef.value) return

  trendChart = init(trendChartRef.value)

  const dates = Array.from({ length: 7 }, (_, i) =>
    dayjs()
      .subtract(6 - i, 'day')
      .format('MM-DD'),
  )

  const option = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['访问量', '订单数'],
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: dates,
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        name: '访问量',
        type: 'line',
        smooth: true,
        data: [820, 932, 901, 934, 1290, 1330, 1320],
        areaStyle: {
          opacity: 0.3,
        },
      },
      {
        name: '订单数',
        type: 'line',
        smooth: true,
        data: [120, 132, 101, 134, 190, 230, 210],
        areaStyle: {
          opacity: 0.3,
        },
      },
    ],
  }

  trendChart.setOption(option)
}

function initPieChart() {
  if (!pieChartRef.value) return

  pieChart = init(pieChartRef.value)

  const option = {
    tooltip: {
      trigger: 'item',
    },
    legend: {
      orient: 'vertical',
      left: 'left',
    },
    series: [
      {
        name: '分类',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        label: {
          show: false,
          position: 'center',
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold',
          },
        },
        labelLine: {
          show: false,
        },
        data: [
          { value: 1048, name: '电子产品' },
          { value: 735, name: '服装' },
          { value: 580, name: '食品' },
          { value: 484, name: '家居' },
          { value: 300, name: '其他' },
        ],
      },
    ],
  }

  pieChart.setOption(option)
}

function handleResize() {
  trendChart?.resize()
  pieChart?.resize()
}

onMounted(() => {
  initTrendChart()
  initPieChart()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  trendChart?.dispose()
  pieChart?.dispose()
  window.removeEventListener('resize', handleResize)
})
</script>

<style module lang="scss">
.container {
  height: 100%;
  overflow: hidden auto;
}

.welcome {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--spacing-lg);

  h2 {
    margin: 0;
    font-size: 24px;
    font-weight: 600;
    color: var(--text-primary);
  }

  span {
    color: var(--text-tertiary);
  }
}

.statCard {
  margin-bottom: var(--spacing-md);
}

.statContent {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.statTitle {
  font-size: 14px;
  color: var(--text-secondary);
}

.statValue {
  margin: var(--spacing-xs) 0;
  font-size: 28px;
  font-weight: 600;
  color: var(--text-primary);
}

.statTrend {
  font-size: 12px;
  color: var(--text-tertiary);
}

.up {
  color: var(--success-color);
}

.down {
  color: var(--error-color);
}

.statIcon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
  font-size: 24px;
  border-radius: var(--border-radius);

  &.blue {
    color: var(--primary-color);
    background: rgb(24 144 255 / 10%);
  }

  &.green {
    color: var(--success-color);
    background: rgb(82 196 26 / 10%);
  }

  &.orange {
    color: var(--warning-color);
    background: rgb(250 173 20 / 10%);
  }

  &.purple {
    color: #722ed1;
    background: rgb(114 46 209 / 10%);
  }
}

.charts {
  margin-bottom: var(--spacing-md);
}

.chart {
  height: 350px;
}
</style>
