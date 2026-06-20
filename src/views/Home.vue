<template>
  <div class="home-page">
    <!-- Hero区域 -->
    <section class="hero-section" aria-label="首页视频背景">
      <!-- 动态视频背景 -->
      <HeroVideoSwiper :slides="videoSlides" :options="videoOptions" />
      
      <div class="hero-container">
        <div class="hero-content animate-fade-in-up">
          <span class="hero-label">跨境矿业合规平台 v2.0</span>
          <h1 class="hero-title">
            智能合规<br/>
            <em>风险分析</em>系统
          </h1>
          <p class="hero-desc">
            面向海南自贸港与全球矿业运营场景，汇集公开政策、企业公告、
            国际规则与风险案例，为矿业企业跨境合规提供一站式服务。
          </p>
          <div class="hero-actions">
            <RouterLink to="/library" class="btn btn-primary btn-lg">
              <BookIcon />
              开始探索
            </RouterLink>
            <RouterLink to="/analysis" class="btn btn-secondary btn-lg">
              <ChartIcon />
              查看分析
            </RouterLink>
          </div>
        </div>

        <div class="hero-stats animate-fade-in-up delay-200">
          <div class="stat-card">
            <span class="stat-value">{{ totalDocs }}</span>
            <span class="stat-label">合规文档</span>
          </div>
          <div class="stat-card">
            <span class="stat-value">{{ sourceTypes }}</span>
            <span class="stat-label">来源类型</span>
          </div>
          <div class="stat-card stat-highlight">
            <span class="stat-value">{{ highRiskCount }}</span>
            <span class="stat-label">高风险预警</span>
          </div>
          <div class="stat-card">
            <span class="stat-value">{{ keywordsCount }}</span>
            <span class="stat-label">关键词</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 今日要闻 -->
    <section class="news-section">
      <div class="container">
        <div class="section-header">
          <div class="section-title-group">
            <h2 class="section-title">今日要闻</h2>
            <span class="section-badge">NEW</span>
          </div>
          <RouterLink to="/library" class="section-more">
            查看全部
            <ArrowRightIcon />
          </RouterLink>
        </div>

        <div class="news-grid">
          <div
            v-for="(news, index) in latestDocs"
            :key="news.id"
            class="news-card card card-hover"
            :style="{ animationDelay: `${index * 100}ms` }"
          >
            <div class="news-meta">
              <span class="news-type" :class="getTypeClass(news.sourceType)">
                {{ news.sourceType }}
              </span>
              <span class="news-date">{{ news.publishDate }}</span>
            </div>
            <h3 class="news-title">{{ news.title }}</h3>
            <p class="news-summary">{{ news.summary }}</p>
            <div class="news-footer">
              <div class="news-tags">
                <span v-for="tag in news.keywords.slice(0, 2)" :key="tag" class="tag">
                  {{ tag }}
                </span>
              </div>
              <span class="news-risk" :class="`risk-${news.riskLevel}`">
                {{ news.riskLevel }}风险
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 风险仪表盘 -->
    <section class="risk-section">
      <div class="container">
        <div class="section-header">
          <div class="section-title-group">
            <h2 class="section-title">风险分布</h2>
          </div>
          <RouterLink to="/analysis" class="section-more">
            详细分析
            <ArrowRightIcon />
          </RouterLink>
        </div>

        <div class="risk-dashboard">
          <div class="risk-chart-card card">
            <h3 class="card-title">风险等级分布</h3>
            <div ref="riskPieRef" class="chart-container"></div>
          </div>

          <div class="risk-stats-grid">
            <div class="risk-stat-card card card-hover">
              <div class="risk-icon risk-high">
                <AlertIcon />
              </div>
              <div class="risk-info">
                <span class="risk-count">{{ highRiskCount }}</span>
                <span class="risk-label">高风险文档</span>
              </div>
              <div class="risk-bar">
                <div class="risk-bar-fill" :style="{ width: `${(highRiskCount / totalDocs) * 100}%` }"></div>
              </div>
            </div>

            <div class="risk-stat-card card card-hover">
              <div class="risk-icon risk-medium">
                <WarningIcon />
              </div>
              <div class="risk-info">
                <span class="risk-count">{{ mediumRiskCount }}</span>
                <span class="risk-label">中风险文档</span>
              </div>
              <div class="risk-bar">
                <div class="risk-bar-fill medium" :style="{ width: `${(mediumRiskCount / totalDocs) * 100}%` }"></div>
              </div>
            </div>

            <div class="risk-stat-card card card-hover">
              <div class="risk-icon risk-low">
                <CheckIcon />
              </div>
              <div class="risk-info">
                <span class="risk-count">{{ lowRiskCount }}</span>
                <span class="risk-label">低风险文档</span>
              </div>
              <div class="risk-bar">
                <div class="risk-bar-fill low" :style="{ width: `${(lowRiskCount / totalDocs) * 100}%` }"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 快捷入口 -->
    <section class="access-section">
      <div class="container">
        <h2 class="section-title">快捷入口</h2>

        <div class="access-grid">
          <RouterLink
            v-for="(item, index) in quickAccess"
            :key="item.path"
            :to="item.path"
            class="access-card card card-hover"
            :style="{ '--accent': item.color, animationDelay: `${index * 80}ms` }"
          >
            <div class="access-icon">
              <component :is="item.icon" />
            </div>
            <h3 class="access-title">{{ item.title }}</h3>
            <p class="access-desc">{{ item.desc }}</p>
            <div class="access-arrow">
              <ArrowRightIcon />
            </div>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- 专题追踪 -->
    <section class="topics-section">
      <div class="container">
        <div class="section-header">
          <div class="section-title-group">
            <h2 class="section-title">合规专题</h2>
            <span class="section-subtitle">按业务场景组织的内容专题</span>
          </div>
          <RouterLink to="/topics" class="section-more">
            全部专题
            <ArrowRightIcon />
          </RouterLink>
        </div>

        <div class="topics-grid">
          <RouterLink
            v-for="(topic, index) in topics"
            :key="topic.id"
            :to="`/topics/${topic.id}`"
            class="topic-card card card-hover"
            :style="{ '--topic-color': topic.color, animationDelay: `${index * 100}ms` }"
          >
            <div class="topic-header">
              <div class="topic-icon" :style="{ background: topic.color }">
                <component :is="topic.icon" />
              </div>
              <span class="topic-count">{{ topic.docCount }} 篇</span>
            </div>
            <h3 class="topic-title">{{ topic.name }}</h3>
            <p class="topic-desc">{{ topic.description }}</p>
            <div class="topic-tags">
              <span v-for="tag in topic.tags.slice(0, 3)" :key="tag" class="tag">
                {{ tag }}
              </span>
            </div>
          </RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, h } from 'vue'
import { RouterLink } from 'vue-router'
import * as echarts from 'echarts'
import HeroVideoSwiper from '../components/ui/HeroVideoSwiper.vue'
import docs from '../data/complianceDocs.json'

// 视频轮播配置
const videoSlides = [
  {
    src: '/1pc.mp4',
    poster: '/images/video-placeholder.jpg',
    alt: '矿业合规平台动态背景'
  }
]

// 视频配置选项
const videoOptions = {
  autoplay: true,
  muted: true,
  loop: true,
  playsinline: true,
  preload: 'metadata'
}

// 图标组件
const BookIcon = {
  render: () => h('svg', { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20' }),
    h('path', { d: 'M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z' })
  ])
}

const ChartIcon = {
  render: () => h('svg', { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('line', { x1: 18, y1: 20, x2: 18, y2: 10 }),
    h('line', { x1: 12, y1: 20, x2: 12, y2: 4 }),
    h('line', { x1: 6, y1: 20, x2: 6, y2: 14 })
  ])
}

const ArrowRightIcon = {
  render: () => h('svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('line', { x1: 5, y1: 12, x2: 19, y2: 12 }),
    h('polyline', { points: '12 5 19 12 12 19' })
  ])
}

const AlertIcon = {
  render: () => h('svg', { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('circle', { cx: 12, cy: 12, r: 10 }),
    h('line', { x1: 12, y1: 8, x2: 12, y2: 12 }),
    h('line', { x1: 12, y1: 16, x2: 12.01, y2: 16 })
  ])
}

const WarningIcon = {
  render: () => h('svg', { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z' }),
    h('line', { x1: 12, y1: 9, x2: 12, y2: 13 }),
    h('line', { x1: 12, y1: 17, x2: 12.01, y2: 17 })
  ])
}

const CheckIcon = {
  render: () => h('svg', { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('polyline', { points: '20 6 9 17 4 12' })
  ])
}

const FolderIcon = {
  render: () => h('svg', { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z' })
  ])
}

const GlobeIcon = {
  render: () => h('svg', { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('circle', { cx: 12, cy: 12, r: 10 }),
    h('line', { x1: 2, y1: 12, x2: 22, y2: 12 }),
    h('path', { d: 'M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z' })
  ])
}

const CoinIcon = {
  render: () => h('svg', { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('circle', { cx: 12, cy: 12, r: 10 }),
    h('path', { d: 'M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8' }),
    h('path', { d: 'M12 18V6' })
  ])
}

const LeafIcon = {
  render: () => h('svg', { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z' }),
    h('path', { d: 'M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12' })
  ])
}

const DatabaseIcon = {
  render: () => h('svg', { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('ellipse', { cx: 12, cy: 5, rx: 9, ry: 3 }),
    h('path', { d: 'M21 12c0 1.66-4 3-9 3s-9-1.34-9-3' }),
    h('path', { d: 'M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5' })
  ])
}

const ShieldIcon = {
  render: () => h('svg', { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' })
  ])
}

// 数据计算
const totalDocs = computed(() => docs.length)
const sourceTypes = computed(() => new Set(docs.map(d => d.sourceType)).size)
const highRiskCount = computed(() => docs.filter(d => d.riskLevel === '高').length)
const mediumRiskCount = computed(() => docs.filter(d => d.riskLevel === '中').length)
const lowRiskCount = computed(() => docs.filter(d => d.riskLevel === '低').length)
const keywordsCount = computed(() => new Set(docs.flatMap(d => d.keywords)).size)

const latestDocs = computed(() => {
  return [...docs]
    .sort((a, b) => new Date(b.publishDate) - new Date(a.publishDate))
    .slice(0, 4)
})

// 快捷入口
const quickAccess = [
  {
    path: '/library',
    title: '文献库',
    desc: '检索浏览全部合规文本',
    color: 'var(--color-accent-primary)',
    icon: BookIcon
  },
  {
    path: '/analysis',
    title: '风险分析',
    desc: '多维度数据分析仪表盘',
    color: 'var(--color-accent-secondary)',
    icon: ChartIcon
  },
  {
    path: '/topics',
    title: '专题追踪',
    desc: '按业务场景追踪合规动态',
    color: 'var(--color-accent-sage)',
    icon: FolderIcon
  },
  {
    path: '/templates',
    title: '合规模板',
    desc: '合规清单与报告模板',
    color: 'var(--color-accent-muted)',
    icon: ShieldIcon
  }
]

// 专题数据
const topics = [
  {
    id: 'hainan',
    name: '海南自贸港',
    description: '税收优惠、资金便利、贸易自由、数据跨境政策',
    color: 'rgba(198, 93, 59, 0.1)',
    docCount: docs.filter(d => d.region === '海南自贸港').length,
    tags: ['企业所得税', '资金池', '贸易便利'],
    icon: GlobeIcon
  },
  {
    id: 'cross-border',
    name: '跨境资金',
    description: '外汇管理、资金池、反洗钱、制裁筛查',
    color: 'rgba(139, 105, 20, 0.1)',
    docCount: docs.filter(d => d.businessStage === '跨境结算').length,
    tags: ['外汇', '资金池', 'OFAC'],
    icon: CoinIcon
  },
  {
    id: 'supply-chain',
    name: '矿业供应链',
    description: '负责任采购、冲突矿产、供应链追溯',
    color: 'rgba(107, 142, 125, 0.1)',
    docCount: docs.filter(d => d.keywords.some(k => ['供应链', '矿产', '采购'].includes(k))).length,
    tags: ['OECD', '冲突矿产', '3TG'],
    icon: LeafIcon
  },
  {
    id: 'esg',
    name: 'ESG与绿色贸易',
    description: 'CBAM碳关税、碳排放、环境保护、生物多样性',
    color: 'rgba(90, 138, 107, 0.1)',
    docCount: docs.filter(d => d.keywords.some(k => ['ESG', '碳', '环保'].includes(k))).length,
    tags: ['CBAM', '碳排放', 'EITI'],
    icon: DatabaseIcon
  }
]

// 类型样式
function getTypeClass(type) {
  const map = {
    '政策文件': 'policy',
    '政策解读': 'policy',
    '法律法规': 'law',
    '行业新闻': 'news',
    '企业新闻': 'news',
    '企业报告': 'report',
    '国际规则': 'global'
  }
  return map[type] || 'default'
}

// 图表
const riskPieRef = ref(null)

onMounted(() => {
  if (riskPieRef.value) {
    const chart = echarts.init(riskPieRef.value, 'light')
    const option = {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        formatter: '{b}: {c} ({d}%)'
      },
      color: ['#B33A3A', '#C68B39', '#5A8A6B'],
      series: [{
        type: 'pie',
        radius: ['50%', '85%'],
        center: ['50%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 6,
          borderColor: '#fff',
          borderWidth: 3
        },
        label: {
          show: false
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 14,
            fontWeight: 'bold'
          }
        },
        data: [
          { value: highRiskCount.value, name: '高风险' },
          { value: mediumRiskCount.value, name: '中风险' },
          { value: lowRiskCount.value, name: '低风险' }
        ]
      }]
    }
    chart.setOption(option)
  }
})
</script>

<style scoped>
.home-page {
  position: relative;
  min-height: 100vh;
  background: transparent;
}

/* Hero区域 */
.hero-section {
  position: relative;
  min-height: 85vh;
  display: flex;
  align-items: center;
  overflow: hidden;
  background: transparent;
}

.hero-container {
  position: relative;
  z-index: 10;
  width: 100%;
  max-width: var(--container-max);
  margin: 0 auto;
  padding: var(--space-16) var(--container-padding);
  display: grid;
  grid-template-columns: 1fr auto;
  gap: var(--space-16);
  align-items: center;
}

.hero-content {
  max-width: 680px;
}

.hero-label {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: linear-gradient(135deg, rgba(198, 93, 59, 0.25), rgba(139, 105, 20, 0.15));
  border: 1px solid rgba(198, 93, 59, 0.4);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: var(--tracking-wider);
  color: #C68B39;
  margin-bottom: var(--space-6);
  backdrop-filter: blur(8px);
}

.hero-label::before {
  content: '';
  width: 6px;
  height: 6px;
  background: #C68B39;
  border-radius: 50%;
  box-shadow: 0 0 8px #C68B39;
  animation: pulse-dot 2s ease-in-out infinite;
}

@keyframes pulse-dot {
  0%, 100% { opacity: 1; box-shadow: 0 0 8px #C68B39; }
  50% { opacity: 0.5; box-shadow: 0 0 4px #C68B39; }
}

.hero-title {
  font-family: var(--font-display);
  font-size: clamp(2.5rem, 5vw, 4rem);
  font-weight: 800;
  line-height: 1.1;
  color: #FAF8F0;
  margin-bottom: var(--space-6);
  text-shadow: 0 4px 24px rgba(0, 0, 0, 0.5);
}

.hero-title em {
  font-style: italic;
  background: linear-gradient(135deg, #C68B39, #8B6914);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-desc {
  font-size: var(--text-lg);
  line-height: var(--leading-relaxed);
  color: rgba(250, 248, 240, 0.7);
  margin-bottom: var(--space-8);
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.4);
}

.hero-actions {
  display: flex;
  gap: var(--space-4);
}

.hero-stats {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.stat-card {
  display: flex;
  flex-direction: column;
  padding: var(--space-5) var(--space-6);
  background: linear-gradient(135deg, rgba(26, 24, 20, 0.85), rgba(20, 20, 20, 0.9));
  border: 1px solid rgba(198, 93, 59, 0.25);
  border-radius: var(--radius-xl);
  backdrop-filter: blur(12px);
  min-width: 170px;
  transition: all var(--duration-normal) var(--ease-out-expo);
}

.stat-card:hover {
  transform: translateY(-3px);
  border-color: rgba(198, 93, 59, 0.5);
  box-shadow: 0 8px 32px rgba(198, 93, 59, 0.15);
}

.stat-card.stat-highlight {
  background: linear-gradient(135deg, rgba(179, 58, 58, 0.2), rgba(140, 40, 40, 0.25));
  border-color: rgba(179, 58, 58, 0.4);
}

.stat-value {
  font-family: var(--font-display);
  font-size: var(--text-3xl);
  font-weight: 800;
  color: #FAF8F0;
  line-height: 1;
  text-shadow: 0 2px 12px rgba(198, 93, 59, 0.3);
}

.stat-card.stat-highlight .stat-value {
  color: #B33A3A;
  text-shadow: 0 0 20px rgba(179, 58, 58, 0.5);
}

.stat-label {
  font-size: var(--text-sm);
  color: rgba(250, 248, 240, 0.55);
  margin-top: var(--space-2);
  letter-spacing: 0.02em;
}

/* 新闻区域 */
.news-section {
  padding: var(--space-24) 0;
  background: linear-gradient(180deg, #0C0A08 0%, #0F0D0A 100%);
  border-top: 1px solid rgba(198, 93, 59, 0.1);
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-8);
}

.section-title-group {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.section-title {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  font-weight: 700;
  color: #FAF8F0;
}

.section-badge {
  padding: var(--space-1) var(--space-2);
  background: linear-gradient(135deg, #C68B39, #8B6914);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  font-weight: 700;
  color: #0C0A08;
}

.section-subtitle {
  font-size: var(--text-sm);
  color: rgba(250, 248, 240, 0.5);
}

.section-more {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  font-weight: 600;
  color: #C68B39;
  text-decoration: none;
  transition: all var(--duration-fast) var(--ease-out-expo);
}

.section-more:hover {
  gap: var(--space-3);
  color: #D4A574;
}

.news-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-6);
}

.news-card {
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  background: linear-gradient(135deg, rgba(26, 24, 20, 0.6), rgba(20, 20, 18, 0.7));
  border: 1px solid rgba(198, 93, 59, 0.15);
  border-radius: var(--radius-xl);
  backdrop-filter: blur(8px);
  transition: all var(--duration-normal) var(--ease-out-expo);
}

.news-card:hover {
  border-color: rgba(198, 93, 59, 0.4);
  box-shadow: 0 8px 32px rgba(198, 93, 59, 0.12);
  transform: translateY(-2px);
}

.news-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.news-type {
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  font-weight: 700;
}

.news-type.policy { background: rgba(198, 93, 59, 0.2); color: #C68B39; }
.news-type.law { background: rgba(139, 105, 20, 0.2); color: #C68B39; }
.news-type.news { background: rgba(107, 142, 125, 0.2); color: #6B8E7D; }
.news-type.report { background: rgba(90, 138, 107, 0.2); color: #5A8A6B; }
.news-type.global { background: rgba(159, 183, 255, 0.15); color: #6B8E7D; }

.news-date {
  font-size: var(--text-xs);
  color: rgba(250, 248, 240, 0.4);
}

.news-title {
  font-size: var(--text-base);
  font-weight: 600;
  color: #FAF8F0;
  line-height: var(--leading-snug);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.news-summary {
  font-size: var(--text-sm);
  color: rgba(250, 248, 240, 0.6);
  line-height: var(--leading-relaxed);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  flex: 1;
}

.news-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: auto;
  padding-top: var(--space-3);
  border-top: 1px solid rgba(198, 93, 59, 0.15);
}

.news-tags {
  display: flex;
  gap: var(--space-2);
}

.news-risk {
  font-size: var(--text-xs);
  font-weight: 700;
}

.risk-高 { color: #B33A3A; }
.risk-中 { color: #C68B39; }
.risk-低 { color: #5A8A6B; }

/* 风险区域 */
.risk-section {
  padding: var(--space-24) 0;
  background: linear-gradient(180deg, #0A0806 0%, #0C0A08 100%);
  border-top: 1px solid rgba(198, 93, 59, 0.1);
  border-bottom: 1px solid rgba(198, 93, 59, 0.1);
}

.risk-dashboard {
  display: grid;
  grid-template-columns: 400px 1fr;
  gap: var(--space-8);
}

.risk-chart-card {
  padding: var(--space-6);
  background: linear-gradient(135deg, rgba(26, 24, 20, 0.6), rgba(20, 20, 18, 0.7));
  border: 1px solid rgba(198, 93, 59, 0.15);
  border-radius: var(--radius-xl);
  backdrop-filter: blur(8px);
}

.card-title {
  font-size: var(--text-base);
  font-weight: 600;
  color: #FAF8F0;
  margin-bottom: var(--space-4);
}

.chart-container {
  height: 280px;
}

.risk-stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-6);
}

.risk-stat-card {
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  background: linear-gradient(135deg, rgba(26, 24, 20, 0.5), rgba(20, 20, 18, 0.6));
  border: 1px solid rgba(198, 93, 59, 0.12);
  border-radius: var(--radius-xl);
  backdrop-filter: blur(8px);
  transition: all var(--duration-normal) var(--ease-out-expo);
}

.risk-stat-card:hover {
  border-color: rgba(198, 93, 59, 0.35);
  transform: translateY(-2px);
}

.risk-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
}

.risk-icon.risk-high { background: rgba(179, 58, 58, 0.2); color: #B33A3A; }
.risk-icon.risk-medium { background: rgba(198, 137, 57, 0.2); color: #C68B39; }
.risk-icon.risk-low { background: rgba(90, 138, 107, 0.2); color: #5A8A6B; }

.risk-info {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.risk-count {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  font-weight: 700;
  color: var(--color-text-primary);
}

.risk-label {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.risk-bar {
  height: 6px;
  background: var(--color-bg-soft);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.risk-bar-fill {
  height: 100%;
  background: var(--color-risk-high);
  border-radius: var(--radius-full);
  transition: width var(--duration-slow) var(--ease-out-expo);
}

.risk-bar-fill.medium { background: var(--color-risk-medium); }
.risk-bar-fill.low { background: var(--color-risk-low); }

/* 快捷入口 */
.access-section {
  padding: var(--space-24) 0;
  background: linear-gradient(180deg, #0C0A08 0%, #0F0D0A 100%);
  border-top: 1px solid rgba(198, 93, 59, 0.1);
}

.access-section .section-title {
  margin-bottom: var(--space-8);
  color: #FAF8F0;
}

.access-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-6);
}

.access-card {
  position: relative;
  padding: var(--space-8);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  overflow: hidden;
  background: linear-gradient(135deg, rgba(26, 24, 20, 0.5), rgba(20, 20, 18, 0.6));
  border: 1px solid rgba(198, 93, 59, 0.12);
  border-radius: var(--radius-xl);
  backdrop-filter: blur(8px);
  transition: all var(--duration-normal) var(--ease-out-expo);
}

.access-card:hover {
  border-color: rgba(198, 93, 59, 0.4);
  box-shadow: 0 8px 32px rgba(198, 93, 59, 0.12);
  transform: translateY(-3px);
}

.access-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: var(--accent);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform var(--duration-normal) var(--ease-out-expo);
}

.access-card:hover::before {
  transform: scaleX(1);
}

.access-icon {
  width: 56px;
  height: 56px;
  border-radius: var(--radius-xl);
  background: color-mix(in srgb, var(--accent) 10%, transparent);
  color: var(--accent);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: var(--space-2);
  transition: all var(--duration-normal) var(--ease-out-expo);
}

.access-card:hover .access-icon {
  transform: scale(1.1);
  background: color-mix(in srgb, var(--accent) 15%, transparent);
}

.access-title {
  font-size: var(--text-lg);
  font-weight: 700;
  color: #FAF8F0;
}

.access-desc {
  font-size: var(--text-sm);
  color: rgba(250, 248, 240, 0.55);
  line-height: var(--leading-relaxed);
}

.access-arrow {
  position: absolute;
  bottom: var(--space-6);
  right: var(--space-6);
  width: 32px;
  height: 32px;
  border-radius: var(--radius-full);
  background: var(--color-bg-soft);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-muted);
  transition: all var(--duration-normal) var(--ease-out-expo);
}

.access-card:hover .access-arrow {
  background: var(--accent);
  color: white;
  transform: translateX(4px);
}

/* 专题区域 */
.topics-section {
  padding: var(--space-24) 0;
  background: linear-gradient(180deg, #0A0806 0%, #0C0A08 100%);
  border-top: 1px solid rgba(198, 93, 59, 0.1);
}

.topics-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-6);
}

.topic-card {
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  background: linear-gradient(135deg, rgba(26, 24, 20, 0.5), rgba(20, 20, 18, 0.6));
  border: 1px solid rgba(198, 93, 59, 0.12);
  border-radius: var(--radius-xl);
  backdrop-filter: blur(8px);
  transition: all var(--duration-normal) var(--ease-out-expo);
}

.topic-card:hover {
  border-color: rgba(198, 93, 59, 0.4);
  box-shadow: 0 8px 32px rgba(198, 93, 59, 0.12);
  transform: translateY(-3px);
}

.topic-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-2);
}

.topic-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.topic-count {
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--color-text-muted);
}

.topic-title {
  font-size: var(--text-lg);
  font-weight: 700;
  color: #FAF8F0;
}

.topic-desc {
  font-size: var(--text-sm);
  color: rgba(250, 248, 240, 0.55);
  line-height: var(--leading-relaxed);
  flex: 1;
}

.topic-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-top: auto;
}

/* 响应式 */
@media (max-width: 1200px) {
  .news-grid,
  .access-grid,
  .topics-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .risk-dashboard {
    grid-template-columns: 1fr;
  }

  .hero-container {
    grid-template-columns: 1fr;
  }

  .hero-stats {
    flex-direction: row;
    flex-wrap: wrap;
  }
}

@media (max-width: 768px) {
  .news-grid,
  .access-grid,
  .topics-grid {
    grid-template-columns: 1fr;
  }

  .risk-stats-grid {
    grid-template-columns: 1fr;
  }

  .hero-actions {
    flex-direction: column;
  }
}
</style>
