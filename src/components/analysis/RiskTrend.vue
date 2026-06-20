<template>
  <div class="risk-trend-card">
    <div class="card-header">
      <h3>
        <TrendIcon />
        风险趋势分析
      </h3>
      <p>近12个月风险变化趋势</p>
    </div>
    
    <div class="trend-controls">
      <div class="control-group">
        <label class="control-label">时间范围</label>
        <select v-model="selectedRange" class="control-select">
          <option value="6m">近6个月</option>
          <option value="12m">近12个月</option>
          <option value="24m">近24个月</option>
        </select>
      </div>
      <div class="control-group">
        <label class="control-label">风险类型</label>
        <select v-model="selectedType" class="control-select">
          <option value="all">全部类型</option>
          <option value="political">政策风险</option>
          <option value="economic">经济风险</option>
          <option value="social">社会风险</option>
          <option value="environmental">环境风险</option>
        </select>
      </div>
    </div>

    <div ref="chartRef" class="chart-container"></div>

    <div class="trend-summary">
      <div class="summary-item">
        <span class="summary-label">风险指数变化</span>
        <span class="summary-value" :class="trendChange >= 0 ? 'positive' : 'negative'">
          {{ trendChange >= 0 ? '+' : '' }}{{ trendChange.toFixed(1) }}%
        </span>
      </div>
      <div class="summary-item">
        <span class="summary-label">最高风险月份</span>
        <span class="summary-value">{{ highestRiskMonth }}</span>
      </div>
      <div class="summary-item">
        <span class="summary-label">风险波动幅度</span>
        <span class="summary-value">{{ volatility }}%</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import * as echarts from 'echarts'

const TrendIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>`
}

const selectedRange = ref('12m')
const selectedType = ref('all')
const chartRef = ref(null)
let chartInstance = null

const trendData = ref([
  { month: '2023-01', high: 12, medium: 18, low: 35, index: 2.1 },
  { month: '2023-02', high: 14, medium: 20, low: 32, index: 2.3 },
  { month: '2023-03', high: 16, medium: 22, low: 30, index: 2.5 },
  { month: '2023-04', high: 18, medium: 25, low: 28, index: 2.7 },
  { month: '2023-05', high: 15, medium: 23, low: 31, index: 2.4 },
  { month: '2023-06', high: 13, medium: 21, low: 34, index: 2.2 },
  { month: '2023-07', high: 11, medium: 19, low: 36, index: 2.0 },
  { month: '2023-08', high: 12, medium: 20, low: 35, index: 2.1 },
  { month: '2023-09', high: 17, medium: 24, low: 29, index: 2.6 },
  { month: '2023-10', high: 19, medium: 26, low: 27, index: 2.8 },
  { month: '2023-11', high: 21, medium: 28, low: 25, index: 3.0 },
  { month: '2023-12', high: 18, medium: 25, low: 28, index: 2.7 },
  { month: '2024-01', high: 16, medium: 23, low: 30, index: 2.5 },
  { month: '2024-02', high: 14, medium: 21, low: 33, index: 2.3 },
])

const filteredData = computed(() => {
  const months = selectedRange.value === '6m' ? 6 : selectedRange.value === '12m' ? 12 : 24
  return trendData.value.slice(-months)
})

const trendChange = computed(() => {
  if (filteredData.value.length < 2) return 0
  const first = filteredData.value[0].index
  const last = filteredData.value[filteredData.value.length - 1].index
  return ((last - first) / first) * 100
})

const highestRiskMonth = computed(() => {
  if (!filteredData.value.length) return '-'
  const max = filteredData.value.reduce((prev, curr) => curr.index > prev.index ? curr : prev)
  return formatMonth(max.month)
})

const volatility = computed(() => {
  if (filteredData.value.length < 2) return 0
  const values = filteredData.value.map(d => d.index)
  const avg = values.reduce((a, b) => a + b, 0) / values.length
  const variance = values.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / values.length
  const stdDev = Math.sqrt(variance)
  return ((stdDev / avg) * 100).toFixed(1)
})

const formatMonth = (month) => {
  const [year, m] = month.split('-')
  return `${year}年${parseInt(m)}月`
}

const initChart = () => {
  if (!chartRef.value) return
  
  if (chartInstance) {
    chartInstance.dispose()
  }
  
  chartInstance = echarts.init(chartRef.value)
  
  const data = filteredData.value
  const months = data.map(d => formatMonth(d.month))
  
  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(26, 24, 20, 0.95)',
      borderColor: 'rgba(198, 93, 59, 0.3)',
      borderWidth: 1,
      textStyle: { color: '#FAF8F5', fontSize: 12 },
      axisPointer: {
        type: 'cross',
        crossStyle: { color: 'rgba(198, 93, 59, 0.5)' }
      }
    },
    legend: {
      data: ['风险指数', '高风险', '中风险', '低风险'],
      bottom: 0,
      textStyle: { color: 'rgba(255, 255, 255, 0.7)', fontSize: 11 }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: months,
      axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.1)' } },
      axisTick: { show: false },
      axisLabel: { color: 'rgba(255, 255, 255, 0.5)', fontSize: 10, rotate: 45 },
      boundaryGap: false
    },
    yAxis: [
      {
        type: 'value',
        name: '风险指数',
        nameTextStyle: { color: 'rgba(255, 255, 255, 0.5)', fontSize: 11 },
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: 'rgba(255, 255, 255, 0.5)', fontSize: 10 },
        splitLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.05)' } }
      },
      {
        type: 'value',
        name: '风险数量',
        nameTextStyle: { color: 'rgba(255, 255, 255, 0.5)', fontSize: 11 },
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: 'rgba(255, 255, 255, 0.5)', fontSize: 10 },
        splitLine: { show: false }
      }
    ],
    series: [
      {
        name: '风险指数',
        type: 'line',
        data: data.map(d => d.index),
        smooth: true,
        lineStyle: { color: '#C65D3B', width: 3 },
        itemStyle: { color: '#C65D3B' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(198, 93, 59, 0.3)' },
            { offset: 1, color: 'rgba(198, 93, 59, 0.05)' }
          ])
        },
        symbol: 'circle',
        symbolSize: 6
      },
      {
        name: '高风险',
        type: 'bar',
        yAxisIndex: 1,
        data: data.map(d => d.high),
        itemStyle: { color: '#B33A3A', borderRadius: [4, 4, 0, 0] },
        barWidth: '20%'
      },
      {
        name: '中风险',
        type: 'bar',
        yAxisIndex: 1,
        data: data.map(d => d.medium),
        itemStyle: { color: '#C68B39', borderRadius: [4, 4, 0, 0] },
        barWidth: '20%'
      },
      {
        name: '低风险',
        type: 'bar',
        yAxisIndex: 1,
        data: data.map(d => d.low),
        itemStyle: { color: '#5A8A6B', borderRadius: [4, 4, 0, 0] },
        barWidth: '20%'
      }
    ]
  }
  
  chartInstance.setOption(option)
}

const handleResize = () => {
  chartInstance?.resize()
}

watch([selectedRange, selectedType], () => {
  initChart()
})

onMounted(() => {
  initChart()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
})
</script>

<style scoped>
.risk-trend-card {
  background: rgba(26, 24, 20, 0.85);
  border-radius: var(--radius-xl);
  padding: var(--space-6);
  border: 1px solid rgba(198, 93, 59, 0.2);
}

.card-header {
  margin-bottom: var(--space-4);
}

.card-header h3 {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-lg);
  font-weight: 600;
  color: var(--color-text-inverse);
  margin-bottom: var(--space-1);
}

.card-header p {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.6);
}

.trend-controls {
  display: flex;
  gap: var(--space-4);
  margin-bottom: var(--space-4);
  flex-wrap: wrap;
}

.control-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.control-label {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.6);
}

.control-select {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-md);
  padding: var(--space-2) var(--space-3);
  color: #fff;
  font-size: var(--text-sm);
  cursor: pointer;
  min-width: 140px;
}

.control-select:focus {
  outline: none;
  border-color: var(--color-accent-primary);
}

.chart-container {
  height: 300px;
  margin-bottom: var(--space-4);
}

.trend-summary {
  display: flex;
  justify-content: space-around;
  gap: var(--space-4);
  padding: var(--space-4);
  background: rgba(255, 255, 255, 0.03);
  border-radius: var(--radius-lg);
}

.summary-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.summary-label {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
}

.summary-value {
  font-size: var(--text-xl);
  font-weight: 700;
  color: #fff;
}

.summary-value.positive { color: #f0a08d; }
.summary-value.negative { color: #93d0bd; }

@media (max-width: 768px) {
  .trend-summary {
    flex-wrap: wrap;
  }
  
  .summary-item {
    flex: 1;
    min-width: 100px;
  }
}
</style>