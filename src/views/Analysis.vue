<template>
  <div class="analysis-page">
    <!-- 矿业动态背景 -->
    <MiningBackground />
    
    <!-- 页面头部 -->
    <header class="page-header">
      <div class="header-bg">
        <div class="header-pattern"></div>
      </div>
      <div class="container">
        <div class="header-content animate-fade-in-up">
          <span class="header-label">COMPLIANCE INTELLIGENCE</span>
          <h1 class="page-title">风险分析中心</h1>
          <p class="page-desc">多维度分析跨境矿业合规风险，可视化呈现风险分布与趋势</p>
        </div>
      </div>
    </header>
    
    <!-- 分析内容区 -->
    <section class="analysis-content-section">
      <div class="container">
        <!-- 核心指标卡片 -->
        <div class="metrics-grid animate-fade-in-up delay-200">
          <div class="metric-card">
            <div class="metric-icon">
              <FileTextIcon />
            </div>
            <div class="metric-content">
              <span class="metric-value">{{ totalDocs }}</span>
              <span class="metric-label">合规文献总数</span>
            </div>
          </div>
          
          <div class="metric-card highlight-warning">
            <div class="metric-icon warning">
              <AlertIcon />
            </div>
            <div class="metric-content">
              <span class="metric-value">{{ highMediumRatio }}%</span>
              <span class="metric-label">中高风险占比</span>
            </div>
          </div>
          
          <div class="metric-card">
            <div class="metric-icon">
              <FolderIcon />
            </div>
            <div class="metric-content">
              <span class="metric-value">{{ totalCategories }}</span>
              <span class="metric-label">政策主题大类</span>
            </div>
          </div>
          
          <div class="metric-card success">
            <div class="metric-icon success">
              <ShieldIcon />
            </div>
            <div class="metric-content">
              <span class="metric-value">{{ lowRiskPercent }}%</span>
              <span class="metric-label">低风险文献占比</span>
            </div>
          </div>
        </div>
        
        <!-- 图表网格 -->
        <div class="charts-grid">
          <!-- 合规主题类别分布 - 饼图 -->
          <div class="chart-card animate-fade-in-up delay-300">
            <div class="chart-header">
              <h3>
                <PieChartIcon />
                合规主题类别分布
              </h3>
              <p>各类别文献数量占比</p>
            </div>
            <div ref="categoryPieRef" class="chart-container"></div>
          </div>
          
          <!-- 业务生命周期分布 - 条形图 -->
          <div class="chart-card animate-fade-in-up delay-400">
            <div class="chart-header">
              <h3>
                <BarChartIcon />
                业务生命周期分布
              </h3>
              <p>各业务环节合规文献数量</p>
            </div>
            <div ref="stageBarRef" class="chart-container"></div>
          </div>
          
          <!-- 地域风险雷达图 -->
          <div class="chart-card animate-fade-in-up delay-500">
            <div class="chart-header">
              <h3>
                <RadarIcon />
                地域风险雷达
              </h3>
              <p>各地区高/中/低风险分布</p>
            </div>
            <div ref="riskRadarRef" class="chart-container"></div>
          </div>
          
          <!-- 低风险占比仪表盘 -->
          <div class="chart-card animate-fade-in-up delay-600">
            <div class="chart-header">
              <h3>
                <GaugeIcon />
                整体风险评估
              </h3>
              <p>低风险文献占比</p>
            </div>
            <div ref="gaugeRef" class="chart-container gauge-container"></div>
          </div>
        </div>
        
        <!-- 风险矩阵与热力图 -->
        <div class="risk-visual-section animate-fade-in-up delay-700">
          <div class="risk-matrix-wrapper">
            <RiskMatrix />
          </div>
          <div class="risk-heatmap-wrapper">
            <RiskHeatmap />
          </div>
        </div>
        
        <!-- 全球风险地图 -->
        <div class="global-risk-section animate-fade-in-up delay-750">
          <GlobalRiskMap />
        </div>
        
        <!-- 风险趋势分析 -->
        <div class="risk-trend-section animate-fade-in-up delay-700">
          <RiskTrend />
        </div>
        
        <!-- 知识图谱 -->
        <div class="knowledge-graph-section animate-fade-in-up delay-750">
          <div class="section-header">
            <h2 class="section-title">
              <NetworkIcon />
              知识图谱
            </h2>
            <div class="section-subtitle">政策-风险-地区关联网络可视化</div>
          </div>
          <KnowledgeGraph />
        </div>
        
        <!-- 风险分布详情 -->
        <div class="risk-details-section animate-fade-in-up delay-800">
          <div class="section-header">
            <h2 class="section-title">
              <RiskIcon />
              风险分布详情
            </h2>
            <div class="section-subtitle">实时监控高风险事项，提供详细应对建议</div>
          </div>

          <!-- 风险统计摘要 -->
          <div class="risk-summary-cards">
            <div class="summary-card high">
              <div class="summary-icon">
                <AlertIcon />
              </div>
              <div class="summary-content">
                <span class="summary-value">{{ totalHighRisk }}</span>
                <span class="summary-label">高风险总数</span>
              </div>
              <div class="summary-trend up">
                <TrendUpIcon />
                <span>+12%</span>
              </div>
            </div>
            <div class="summary-card medium">
              <div class="summary-icon">
                <WarningIcon />
              </div>
              <div class="summary-content">
                <span class="summary-value">{{ totalMediumRisk }}</span>
                <span class="summary-label">中风险总数</span>
              </div>
              <div class="summary-trend down">
                <TrendDownIcon />
                <span>-5%</span>
              </div>
            </div>
            <div class="summary-card low">
              <div class="summary-icon">
                <CheckIcon />
              </div>
              <div class="summary-content">
                <span class="summary-value">{{ totalLowRisk }}</span>
                <span class="summary-label">低风险总数</span>
              </div>
              <div class="summary-trend up">
                <TrendUpIcon />
                <span>+8%</span>
              </div>
            </div>
          </div>

          <!-- 风险详情列表 -->
          <div class="risk-detail-list-wrapper">
            <RiskDetailList />
          </div>
        </div>
        
        <!-- 高风险文献列表 -->
        <div class="high-risk-section animate-fade-in-up delay-800">
          <h2 class="section-title">
            <AlertTriangleIcon />
            高风险文献预警
          </h2>
          
          <div class="high-risk-list">
            <RouterLink
              v-for="doc in highRiskDocs"
              :key="doc.id"
              :to="`/library?search=${encodeURIComponent(doc.title)}`"
              class="high-risk-card card card-hover"
            >
              <div class="card-left">
                <span class="risk-level-badge high">高风险</span>
              </div>
              <div class="card-content">
                <h4>{{ doc.title }}</h4>
                <div class="card-meta">
                  <span class="meta-item">
                    <MapPinIcon />
                    {{ doc.region }}
                  </span>
                  <span class="meta-item">
                    <FolderIcon />
                    {{ doc.category }}
                  </span>
                  <span class="meta-item">
                    <CalendarIcon />
                    {{ doc.publishDate }}
                  </span>
                </div>
              </div>
              <div class="card-arrow">
                <ArrowRightIcon />
              </div>
            </RouterLink>
          </div>
        </div>
        
        <!-- 智能问答助手 -->
        <div class="chat-assistant-section animate-fade-in-up delay-850">
          <div class="section-header">
            <h2 class="section-title">
              <MessageCircleIcon />
              智能问答助手
            </h2>
            <div class="section-subtitle">随时咨询合规知识，获取专业解答</div>
          </div>
          <ChatAssistant />
        </div>
        
        <!-- 合规时间线 -->
        <div class="timeline-section animate-fade-in-up delay-900">
          <div class="section-header">
            <h2 class="section-title">
              <HistoryIcon />
              合规时间线
            </h2>
            <div class="section-subtitle">追踪全球矿业合规政策演变与重大事件</div>
          </div>
          <ComplianceTimeline />
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import * as echarts from 'echarts'
import docs from '../data/complianceDocs.json'
import MiningBackground from '../components/layout/MiningBackground.vue'
import RiskMatrix from '../components/analysis/RiskMatrix.vue'
import RiskHeatmap from '../components/analysis/RiskHeatmap.vue'
import RiskDetailList from '../components/analysis/RiskDetailList.vue'
import RiskTrend from '../components/analysis/RiskTrend.vue'
import KnowledgeGraph from '../components/analysis/KnowledgeGraph.vue'
import GlobalRiskMap from '../components/analysis/GlobalRiskMap.vue'
import ChatAssistant from '../components/analysis/ChatAssistant.vue'
import ComplianceTimeline from '../components/analysis/ComplianceTimeline.vue'

// 图标组件
const FileTextIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>`
}
const AlertIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`
}
const FolderIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>`
}
const ShieldIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/></svg>`
}
const PieChartIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>`
}
const BarChartIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" x2="12" y1="20" y2="10"/><line x1="18" x2="18" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="16"/></svg>`
}
const RadarIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`
}
const GaugeIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>`
}
const RiskIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/></svg>`
}
const NetworkIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2"/><circle cx="12" cy="5" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="5" cy="12" r="2"/><circle cx="12" cy="19" r="2"/><path d="M12 7v3"/><path d="M14 12h-4"/><path d="M17 14l-3-2"/><path d="M7 14l3-2"/></svg>`
}
const AlertTriangleIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`
}
const MapPinIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`
}
const CalendarIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line cx="8" cy="2" x2="8" y2="0"/><line cx="16" cy="2" x2="16" y2="0"/><line cx="3" cy="10" x2="21" y2="10"/></svg>`
}
const ArrowRightIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`
}
const MessageCircleIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`
}
const HistoryIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`
}
const TrendUpIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>`
}
const TrendDownIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></svg>`
}
const MinusIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>`
}

// 数据计算
const totalDocs = computed(() => docs.length)

const highMediumRatio = computed(() => {
  if (!docs.length) return 0
  const count = docs.filter(d => ['高', '中'].includes(d.riskLevel)).length
  return Math.round((count / docs.length) * 100)
})

const totalCategories = computed(() => new Set(docs.map(d => d.category)).size)

const lowRiskPercent = computed(() => {
  if (!docs.length) return 0
  const count = docs.filter(d => d.riskLevel === '低').length
  return Math.round((count / docs.length) * 100)
})

// 饼图数据
const categoryPieData = computed(() => {
  const map = {}
  docs.forEach(doc => {
    if (doc.category) {
      map[doc.category] = (map[doc.category] || 0) + 1
    }
  })
  return Object.entries(map).map(([name, value]) => ({ name, value }))
})

// 条形图数据
const stageBarData = computed(() => {
  const map = {}
  docs.forEach(doc => {
    if (doc.businessStage) {
      map[doc.businessStage] = (map[doc.businessStage] || 0) + 1
    }
  })
  return Object.entries(map).map(([name, value]) => ({ name, value }))
})

// 雷达图数据
const riskRadarData = computed(() => {
  const map = {}
  docs.forEach(doc => {
    if (!doc.region) return
    if (!map[doc.region]) {
      map[doc.region] = { region: doc.region, high: 0, medium: 0, low: 0 }
    }
    if (doc.riskLevel === '高') map[doc.region].high++
    else if (doc.riskLevel === '中') map[doc.region].medium++
    else if (doc.riskLevel === '低') map[doc.region].low++
  })
  return Object.values(map)
})

// 地域风险数据
const regionRiskData = computed(() => {
  return riskRadarData.value.map(r => ({
    ...r,
    total: r.high + r.medium + r.low,
    riskIndex: r.total > 0 ? (r.high * 3 + r.medium * 2 + r.low * 1) / r.total : 0
  })).sort((a, b) => b.riskIndex - a.riskIndex)
})

// 高风险文献
const highRiskDocs = computed(() =>
  docs.filter(d => d.riskLevel === '高').slice(0, 5)
)

function getRiskIndexClass(index) {
  if (index >= 2.5) return 'high'
  if (index >= 1.5) return 'medium'
  return 'low'
}

// 风险统计汇总
const totalHighRisk = computed(() => docs.filter(d => d.riskLevel === '高').length)
const totalMediumRisk = computed(() => docs.filter(d => d.riskLevel === '中').length)
const totalLowRisk = computed(() => docs.filter(d => d.riskLevel === '低').length)

// 地域颜色映射
const regionColors = {
  '海南自贸港': '#C65D3B',
  '北京': '#8B6914',
  '上海': '#6B8E7D',
  '广东': '#5A8A6B',
  '香港': '#9FB7FF',
  '海外': '#BBA2FF'
}

function getRegionColor(region) {
  return regionColors[region] || '#C65D3B'
}

function getTrendClass(index) {
  if (index >= 2) return 'trend-up'
  if (index < 1.5) return 'trend-down'
  return 'trend-stable'
}

// 图表引用
const categoryPieRef = ref(null)
const stageBarRef = ref(null)
const riskRadarRef = ref(null)
const gaugeRef = ref(null)

let categoryPieChart = null
let stageBarChart = null
let riskRadarChart = null
let gaugeChart = null

// 图表颜色 - 新设计系统
const chartColors = {
  primary: '#C65D3B',
  secondary: '#8B6914',
  muted: '#D4A574',
  sage: '#6B8E7D',
  riskHigh: '#B33A3A',
  riskMedium: '#C68B39',
  riskLow: '#5A8A6B',
  text: '#1A1814',
  textSecondary: '#5C5650',
  textMuted: '#9A928A',
  border: 'rgba(26, 24, 20, 0.08)',
  bgCard: '#FFFFFF',
  bgSecondary: '#F5F1EB',
}

function initCategoryPie() {
  if (!categoryPieRef.value) return
  
  categoryPieChart = echarts.init(categoryPieRef.value)
  
  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} 篇 ({d}%)',
      backgroundColor: chartColors.bgCard,
      borderColor: chartColors.border,
      borderWidth: 1,
      textStyle: { color: chartColors.text, fontSize: 12 }
    },
    series: [{
      name: '合规主题',
      type: 'pie',
      radius: ['20%', '70%'],
      center: ['50%', '50%'],
      roseType: 'radius',
      itemStyle: { borderRadius: 6, borderColor: chartColors.bgCard, borderWidth: 2 },
      label: { show: true, color: chartColors.textSecondary, fontSize: 11 },
      labelLine: { smooth: 0.2, length: 8, length2: 10 },
      data: categoryPieData.value
    }],
    color: [
      chartColors.primary, chartColors.secondary, chartColors.sage,
      chartColors.muted, '#9FB7FF', '#BBA2FF', '#E2C581'
    ]
  }
  
  categoryPieChart.setOption(option)
}

function initStageBar() {
  if (!stageBarRef.value) return
  
  stageBarChart = echarts.init(stageBarRef.value)
  
  const sortedData = [...stageBarData.value].sort((a, b) => b.value - a.value)
  
  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: chartColors.bgCard,
      borderColor: chartColors.border,
      textStyle: { color: chartColors.text, fontSize: 12 }
    },
    grid: { left: '3%', right: '4%', bottom: '3%', top: '3%', containLabel: true },
    xAxis: { type: 'value', axisLine: { show: false }, splitLine: { lineStyle: { color: chartColors.border } } },
    yAxis: {
      type: 'category',
      data: sortedData.map(d => d.name),
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: chartColors.textSecondary, fontSize: 11 }
    },
    series: [{
      type: 'bar',
      data: sortedData.map(d => ({
        value: d.value,
        itemStyle: { color: chartColors.primary, borderRadius: [0, 4, 4, 0] }
      })),
      barWidth: '60%',
      label: { show: true, position: 'right', color: chartColors.textMuted, fontSize: 11 }
    }]
  }
  
  stageBarChart.setOption(option)
}

function initRiskRadar() {
  if (!riskRadarRef.value) return
  
  riskRadarChart = echarts.init(riskRadarRef.value)
  
  const regions = riskRadarData.value.slice(0, 6)
  const indicator = regions.map(r => ({
    name: r.region,
    max: Math.max(r.high + r.medium + r.low, 5)
  }))
  
  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      backgroundColor: chartColors.bgCard,
      borderColor: chartColors.border,
      textStyle: { color: chartColors.text }
    },
    legend: {
      data: ['高风险', '中风险', '低风险'],
      bottom: 0,
      textStyle: { color: chartColors.textSecondary, fontSize: 11 }
    },
    radar: {
      indicator,
      shape: 'polygon',
      splitNumber: 3,
      axisName: { color: chartColors.textSecondary, fontSize: 11 },
      splitLine: { lineStyle: { color: chartColors.border } },
      splitArea: { areaStyle: { color: ['transparent', 'transparent'] } }
    },
    series: [{
      type: 'radar',
      data: [
        { name: '高风险', value: regions.map(r => r.high), lineStyle: { color: chartColors.riskHigh }, areaStyle: { color: 'rgba(179, 58, 58, 0.1)' } },
        { name: '中风险', value: regions.map(r => r.medium), lineStyle: { color: chartColors.riskMedium }, areaStyle: { color: 'rgba(198, 139, 57, 0.1)' } },
        { name: '低风险', value: regions.map(r => r.low), lineStyle: { color: chartColors.riskLow }, areaStyle: { color: 'rgba(90, 138, 107, 0.1)' } }
      ]
    }]
  }
  
  riskRadarChart.setOption(option)
}

function initGauge() {
  if (!gaugeRef.value) return
  
  gaugeChart = echarts.init(gaugeRef.value)
  
  const option = {
    backgroundColor: 'transparent',
    series: [{
      type: 'gauge',
      startAngle: 200,
      endAngle: -20,
      min: 0,
      max: 100,
      splitNumber: 5,
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: chartColors.riskHigh },
          { offset: 0.5, color: chartColors.riskMedium },
          { offset: 1, color: chartColors.riskLow }
        ])
      },
      progress: { show: true, width: 20, roundCap: true },
      pointer: { show: false },
      axisLine: { lineStyle: { width: 20, color: [[1, chartColors.bgSecondary]] } },
      axisTick: { show: false },
      splitLine: { show: false },
      axisLabel: { show: false },
      anchor: { show: false },
      title: { show: false },
      detail: {
        valueAnimation: true,
        fontSize: 36,
        fontWeight: 700,
        fontFamily: 'Source Sans 3',
        color: chartColors.text,
        formatter: '{value}%',
        offsetCenter: [0, '40%']
      },
      data: [{ value: lowRiskPercent.value }]
    }]
  }
  
  gaugeChart.setOption(option)
}

function initCharts() {
  initCategoryPie()
  initStageBar()
  initRiskRadar()
  initGauge()
}

function resizeCharts() {
  categoryPieChart?.resize()
  stageBarChart?.resize()
  riskRadarChart?.resize()
  gaugeChart?.resize()
}

onMounted(() => {
  initCharts()
  window.addEventListener('resize', resizeCharts)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeCharts)
  categoryPieChart?.dispose()
  stageBarChart?.dispose()
  riskRadarChart?.dispose()
  gaugeChart?.dispose()
})
</script>

<style scoped>
.analysis-page {
  position: relative;
  min-height: 100vh;
  background: transparent;
}

/* 页面头部 */
.page-header {
  position: relative;
  padding: var(--space-16) 0 var(--space-12);
  background: var(--color-bg-dark);
  overflow: hidden;
}

.header-bg {
  position: absolute;
  inset: 0;
  opacity: 0.5;
}

.header-pattern {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(250, 248, 245, 0.02) 1px, transparent 1px),
    linear-gradient(90deg, rgba(250, 248, 245, 0.02) 1px, transparent 1px);
  background-size: 48px 48px;
}

.header-content {
  position: relative;
  max-width: 800px;
  margin: 0 auto;
  text-align: center;
}

.header-label {
  display: inline-block;
  padding: var(--space-1) var(--space-3);
  background: rgba(198, 93, 59, 0.2);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: 600;
  color: #f0a08d;
  letter-spacing: var(--tracking-wider);
  margin-bottom: var(--space-4);
}

.page-title {
  font-family: var(--font-display);
  font-size: var(--text-4xl);
  font-weight: 700;
  color: var(--color-text-inverse);
  margin-bottom: var(--space-3);
}

.page-desc {
  font-size: var(--text-lg);
  color: rgba(255, 255, 255, 0.7);
}

/* 分析内容区 */
.analysis-content-section {
  padding: var(--space-10) 0 var(--space-16);
  background: var(--color-bg-dark);
}

/* 核心指标网格 */
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-5);
  margin-bottom: var(--space-8);
}

.metric-card {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-5);
  background: rgba(26, 24, 20, 0.85);
  border-radius: var(--radius-xl);
  border: 1px solid rgba(198, 93, 59, 0.2);
  transition: transform var(--duration-fast) var(--ease-out-expo), box-shadow var(--duration-fast) var(--ease-out-expo);
}

.metric-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.metric-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  background: rgba(198, 93, 59, 0.15);
  border-radius: var(--radius-lg);
  color: #C65D3B;
}

.metric-icon.warning {
  background: rgba(179, 58, 58, 0.15);
  color: #B33A3A;
}

.metric-icon.success {
  background: rgba(90, 138, 107, 0.15);
  color: #5A8A6B;
}

.metric-content {
  display: flex;
  flex-direction: column;
}

.metric-value {
  font-size: var(--text-2xl);
  font-weight: 700;
  color: #FAF8F5;
  line-height: 1.2;
}

.metric-label {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.6);
}

.highlight-warning {
  background: rgba(26, 24, 20, 0.85);
}

.highlight-warning .metric-value {
  color: #f0a08d;
}

/* 图表网格 */
.charts-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-6);
  margin-bottom: var(--space-10);
}

.chart-card {
  padding: var(--space-6);
  background: rgba(26, 24, 20, 0.85);
  border-radius: var(--radius-xl);
  border: 1px solid rgba(198, 93, 59, 0.2);
}

.chart-header {
  margin-bottom: var(--space-5);
}

.chart-header h3 {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-lg);
  font-weight: 600;
  color: var(--color-text-inverse);
  margin-bottom: var(--space-1);
}

.chart-header p {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.6);
}

.chart-container {
  height: 280px;
}

.gauge-container {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 风险分布详情 */
.risk-trend-section {
  margin-bottom: var(--space-10);
}

/* 知识图谱 */
.knowledge-graph-section {
  margin-bottom: var(--space-10);
}

.risk-details-section {
  margin-bottom: var(--space-10);
}

/* 全球风险地图 */
.global-risk-section {
  margin-bottom: var(--space-10);
}

.section-header {
  margin-bottom: var(--space-5);
}

.section-title {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  font-size: var(--text-xl);
  font-weight: 600;
  color: var(--color-text-inverse);
  margin-bottom: var(--space-2);
}

.section-title svg {
  color: #C65D3B;
}

.section-subtitle {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.6);
  margin-left: calc(var(--space-3) + 24px);
}

.risk-detail-list-wrapper {
  margin-top: var(--space-6);
}

/* 风险统计摘要卡片 */
.risk-summary-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-5);
  margin-bottom: var(--space-6);
}

.summary-card {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-5);
  background: rgba(26, 24, 20, 0.85);
  border-radius: var(--radius-xl);
  border: 1px solid rgba(198, 93, 59, 0.2);
  position: relative;
  overflow: hidden;
  transition: all var(--duration-fast) var(--ease-out-expo);
}

.summary-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.summary-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
}

.summary-card.high::before {
  background: var(--color-risk-high);
}

.summary-card.medium::before {
  background: var(--color-risk-medium);
}

.summary-card.low::before {
  background: var(--color-risk-low);
}

.summary-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.summary-card.high .summary-icon {
  background: var(--color-risk-high-bg);
  color: var(--color-risk-high);
}

.summary-card.medium .summary-icon {
  background: var(--color-risk-medium-bg);
  color: var(--color-risk-medium);
}

.summary-card.low .summary-icon {
  background: var(--color-risk-low-bg);
  color: var(--color-risk-low);
}

.summary-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.summary-value {
  font-size: var(--text-2xl);
  font-weight: 700;
  color: var(--color-text-primary);
  line-height: 1;
}

.summary-label {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.summary-trend {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: 600;
}

.summary-trend.up {
  background: var(--color-risk-high-bg);
  color: var(--color-risk-high);
}

.summary-trend.down {
  background: var(--color-risk-low-bg);
  color: var(--color-risk-low);
}

.risk-table-wrapper {
  background: rgba(26, 24, 20, 0.85);
  border-radius: var(--radius-xl);
  border: 1px solid rgba(198, 93, 59, 0.2);
  overflow: hidden;
}

.risk-table {
  width: 100%;
  border-collapse: collapse;
}

.risk-table th {
  padding: var(--space-4) var(--space-5);
  background: rgba(26, 24, 20, 0.95);
  font-size: var(--text-sm);
  font-weight: 600;
  color: rgba(255, 255, 255, 0.8);
  text-align: left;
}

.risk-table th.text-high {
  color: var(--color-risk-high);
}

.risk-table th.text-medium {
  color: var(--color-risk-medium);
}

.risk-table th.text-low {
  color: var(--color-risk-low);
}

.risk-table td {
  padding: var(--space-4) var(--space-5);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  font-size: var(--text-sm);
}

.region-cell {
  font-weight: 500;
  color: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.region-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.trend-cell {
  text-align: center;
}

.trend-indicator {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: var(--radius-full);
}

.trend-indicator.trend-up {
  background: rgba(179, 58, 58, 0.2);
  color: #f0a08d;
}

.trend-indicator.trend-down {
  background: rgba(90, 138, 107, 0.2);
  color: #93d0bd;
}

.trend-indicator.trend-stable {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.6);
}

.risk-cell {
  min-width: 120px;
}

.risk-count {
  display: block;
  font-weight: 600;
  margin-bottom: var(--space-1);
}

.risk-count.high { color: #f0a08d; }
.risk-count.medium { color: #f0d4a0; }
.risk-count.low { color: #93d0bd; }

.risk-bar {
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.risk-fill {
  height: 100%;
  border-radius: var(--radius-full);
  transition: width var(--duration-slow) var(--ease-out-expo);
}

.risk-fill.high { background: #f0a08d; }
.risk-fill.medium { background: #f0d4a0; }
.risk-fill.low { background: #93d0bd; }

.index-cell {
  text-align: center;
}

.risk-index {
  display: inline-block;
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-full);
  font-weight: 600;
  font-size: var(--text-sm);
}

.risk-index.high {
  background: rgba(179, 58, 58, 0.2);
  color: #f0a08d;
}

.risk-index.medium {
  background: rgba(198, 139, 57, 0.2);
  color: #f0d4a0;
}

.risk-index.low {
  background: rgba(90, 138, 107, 0.2);
  color: #93d0bd;
}

/* 高风险文献 */
.high-risk-section {
  margin-bottom: var(--space-10);
}

.high-risk-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.high-risk-card {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-5);
  background: rgba(26, 24, 20, 0.85);
  border-radius: var(--radius-xl);
  border: 1px solid rgba(179, 58, 58, 0.3);
}

.card-left {
  flex-shrink: 0;
}

.risk-level-badge {
  display: inline-block;
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: 600;
}

.risk-level-badge.high {
  background: rgba(179, 58, 58, 0.2);
  color: #f0a08d;
}

.card-content {
  flex: 1;
  min-width: 0;
}

.card-content h4 {
  font-size: var(--text-base);
  font-weight: 600;
  color: rgba(255, 255, 255, 0.95);
  margin-bottom: var(--space-2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-meta {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.meta-item {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.6);
}

.card-arrow {
  flex-shrink: 0;
  color: rgba(255, 255, 255, 0.6);
}

/* 动画 */
.animate-fade-in-up {
  animation: fadeInUp var(--duration-slow) var(--ease-out-expo) both;
}

.delay-200 { animation-delay: 200ms; }
.delay-300 { animation-delay: 300ms; }
.delay-400 { animation-delay: 400ms; }
.delay-500 { animation-delay: 500ms; }
.delay-600 { animation-delay: 600ms; }
.delay-700 { animation-delay: 700ms; }
.delay-800 { animation-delay: 800ms; }

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 响应式 */
@media (max-width: 1024px) {
  .metrics-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .charts-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .page-title {
    font-size: var(--text-3xl);
  }
  
  .metrics-grid {
    grid-template-columns: 1fr;
  }
  
  .metric-card {
    padding: var(--space-4);
  }
  
  .chart-container {
    height: 240px;
  }
  
  .risk-table {
    font-size: var(--text-xs);
  }
  
  .risk-table th,
  .risk-table td {
    padding: var(--space-3);
  }
  
  .card-meta {
    flex-wrap: wrap;
    gap: var(--space-2);
  }
}

@media (max-width: 480px) {
  .high-risk-card {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .card-arrow {
    display: none;
  }
}
</style>
