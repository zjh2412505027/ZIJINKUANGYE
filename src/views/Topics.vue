<template>
  <div class="topics-page">
    <!-- 矿业动态背景 -->
    <MiningBackground />
    
    <!-- 页面头部 -->
    <header class="page-header">
      <div class="container">
        <div class="header-content">
          <h1 class="page-title">合规专题</h1>
          <p class="page-desc">按业务场景追踪合规动态，快速定位相关政策与风险</p>
        </div>
      </div>
    </header>

    <!-- 专题列表 -->
    <section class="topics-section">
      <div class="container">
        <div class="topics-grid">
          <RouterLink
            v-for="topic in topics"
            :key="topic.id"
            :to="`/topics/${topic.id}`"
            class="topic-card card card-hover"
          >
            <div class="topic-icon-wrapper" :style="{ background: topic.color }">
              <component :is="topic.icon" class="topic-icon" />
            </div>

            <div class="topic-content">
              <div class="topic-header">
                <h2 class="topic-title">{{ topic.name }}</h2>
                <span class="topic-count">{{ topic.docCount }} 篇</span>
              </div>

              <p class="topic-desc">{{ topic.description }}</p>

              <div class="topic-tags">
                <span v-for="tag in topic.tags" :key="tag" class="tag">
                  {{ tag }}
                </span>
              </div>

              <div class="topic-meta">
                <span class="meta-item">
                  <CalendarIcon />
                  {{ topic.updatedAt }}
                </span>
                <span class="meta-item">
                  <ArrowRightIcon />
                </span>
              </div>
            </div>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- 推荐阅读 -->
    <section class="recommend-section">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">热门推荐</h2>
        </div>

        <div class="recommend-grid">
          <div
            v-for="doc in recommendedDocs"
            :key="doc.id"
            class="recommend-card card card-hover"
          >
            <div class="recommend-header">
              <span class="recommend-type" :class="getTypeClass(doc.sourceType)">
                {{ doc.sourceType }}
              </span>
              <span class="recommend-risk" :class="`risk-${doc.riskLevel}`">
                {{ doc.riskLevel }}风险
              </span>
            </div>

            <h3 class="recommend-title">{{ doc.title }}</h3>
            <p class="recommend-summary">{{ doc.summary }}</p>

            <div class="recommend-footer">
              <div class="recommend-tags">
                <span v-for="tag in doc.keywords.slice(0, 3)" :key="tag" class="tag">
                  {{ tag }}
                </span>
              </div>
              <RouterLink to="/library" class="recommend-link">
                查看详情
                <ArrowRightIcon />
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, h } from 'vue'
import { RouterLink } from 'vue-router'
import docs from '../data/complianceDocs.json'
import MiningBackground from '../components/layout/MiningBackground.vue'

// 图标组件
const GlobeIcon = {
  render: () => h('svg', { width: 28, height: 28, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('circle', { cx: 12, cy: 12, r: 10 }),
    h('line', { x1: 2, y1: 12, x2: 22, y2: 12 }),
    h('path', { d: 'M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z' })
  ])
}

const CoinIcon = {
  render: () => h('svg', { width: 28, height: 28, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('circle', { cx: 12, cy: 12, r: 10 }),
    h('path', { d: 'M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8' }),
    h('path', { d: 'M12 18V6' })
  ])
}

const LeafIcon = {
  render: () => h('svg', { width: 28, height: 28, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z' }),
    h('path', { d: 'M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12' })
  ])
}

const DatabaseIcon = {
  render: () => h('svg', { width: 28, height: 28, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('ellipse', { cx: 12, cy: 5, rx: 9, ry: 3 }),
    h('path', { d: 'M21 12c0 1.66-4 3-9 3s-9-1.34-9-3' }),
    h('path', { d: 'M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5' })
  ])
}

const ShieldIcon = {
  render: () => h('svg', { width: 28, height: 28, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' })
  ])
}

const ScaleIcon = {
  render: () => h('svg', { width: 28, height: 28, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'M16 16l3-8 3 8c-1.3.9-3 1.5-4.5 1.5s-3.2-.6-4.5-1.5z' }),
    h('path', { d: 'M2 16l3-8 3 8c-1.3.9-3 1.5-4.5 1.5S-1 16.9-2 16z' }),
    h('path', { d: 'M7 21h10' }),
    h('path', { d: 'M12 3v18' }),
    h('path', { d: 'M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2' })
  ])
}

const CalendarIcon = {
  render: () => h('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('rect', { x: 3, y: 4, width: 18, height: 18, rx: 2, ry: 2 }),
    h('line', { x1: 16, y1: 2, x2: 16, y2: 6 }),
    h('line', { x1: 8, y1: 2, x2: 8, y2: 6 }),
    h('line', { x1: 3, y1: 10, x2: 21, y2: 10 })
  ])
}

const ArrowRightIcon = {
  render: () => h('svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('line', { x1: 5, y1: 12, x2: 19, y2: 12 }),
    h('polyline', { points: '12 5 19 12 12 19' })
  ])
}

// 专题数据
const topics = [
  {
    id: 'hainan',
    name: '海南自贸港',
    description: '税收优惠、资金便利、贸易自由、数据跨境政策专题',
    color: 'rgba(198, 93, 59, 0.15)',
    docCount: docs.filter(d => d.region === '海南自贸港').length,
    tags: ['企业所得税', '资金池', '贸易便利', '保税加工'],
    icon: GlobeIcon,
    updatedAt: '2026-06-10'
  },
  {
    id: 'cross-border',
    name: '跨境资金',
    description: '外汇管理、资金池、反洗钱、制裁筛查专题',
    color: 'rgba(139, 105, 20, 0.15)',
    docCount: docs.filter(d => d.businessStage === '跨境结算').length,
    tags: ['外汇管理', '资金池', 'OFAC', 'FATF'],
    icon: CoinIcon,
    updatedAt: '2026-06-12'
  },
  {
    id: 'supply-chain',
    name: '矿业供应链',
    description: '负责任采购、冲突矿产、供应链追溯专题',
    color: 'rgba(107, 142, 125, 0.15)',
    docCount: docs.filter(d => d.keywords.some(k => ['供应链', '矿产', '采购'].includes(k))).length,
    tags: ['OECD指南', '冲突矿产', '3TG', '溯源'],
    icon: LeafIcon,
    updatedAt: '2026-06-08'
  },
  {
    id: 'esg',
    name: 'ESG与绿色贸易',
    description: 'CBAM碳关税、碳排放、环境保护、生物多样性专题',
    color: 'rgba(90, 138, 107, 0.15)',
    docCount: docs.filter(d => d.keywords.some(k => ['ESG', '碳', '环保'].includes(k))).length,
    tags: ['CBAM', '碳排放', 'EITI', '生物多样性'],
    icon: DatabaseIcon,
    updatedAt: '2026-06-11'
  },
  {
    id: 'data',
    name: '数据合规',
    description: '个人信息保护、数据出境安全评估、隐私合规专题',
    color: 'rgba(159, 131, 183, 0.15)',
    docCount: docs.filter(d => d.businessStage === '数据合规').length,
    tags: ['个保法', '数据出境', '安全评估'],
    icon: ShieldIcon,
    updatedAt: '2026-06-09'
  },
  {
    id: 'safety',
    name: '安全生产',
    description: '矿山安全、尾矿管理、应急救援、职业健康专题',
    color: 'rgba(179, 58, 58, 0.15)',
    docCount: docs.filter(d => d.category === '安全生产').length,
    tags: ['矿山安全', 'GISTM', '尾矿库', '应急预案'],
    icon: ScaleIcon,
    updatedAt: '2026-06-07'
  }
]

// 推荐文档
const recommendedDocs = computed(() => {
  return docs
    .filter(d => d.riskLevel === '高')
    .slice(0, 3)
})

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
</script>

<style scoped>
.topics-page {
  position: relative;
  min-height: 100vh;
  background: transparent;
}

/* 页面头部 */
.page-header {
  padding: var(--space-16) 0 var(--space-12);
  background: linear-gradient(135deg, var(--color-bg-secondary) 0%, var(--color-bg-primary) 100%);
  border-bottom: 1px solid var(--color-border);
}

.header-content {
  max-width: 600px;
}

.page-title {
  font-family: var(--font-display);
  font-size: var(--text-3xl);
  font-weight: 800;
  color: var(--color-text-primary);
  margin-bottom: var(--space-4);
}

.page-desc {
  font-size: var(--text-lg);
  color: var(--color-text-secondary);
  line-height: var(--leading-relaxed);
}

/* 专题区域 */
.topics-section {
  padding: var(--space-16) 0;
}

.topics-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-6);
}

.topic-card {
  display: flex;
  flex-direction: column;
  padding: 0;
  overflow: hidden;
}

.topic-icon-wrapper {
  padding: var(--space-8);
  display: flex;
  align-items: center;
  justify-content: center;
}

.topic-icon {
  color: var(--color-accent-primary);
}

.topic-content {
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  flex: 1;
}

.topic-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.topic-title {
  font-size: var(--text-xl);
  font-weight: 700;
  color: var(--color-text-primary);
}

.topic-count {
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-text-muted);
}

.topic-desc {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: var(--leading-relaxed);
  flex: 1;
}

.topic-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.topic-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border);
  margin-top: auto;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

/* 推荐区域 */
.recommend-section {
  padding: var(--space-16) 0 var(--space-24);
  background: var(--color-bg-secondary);
}

.section-header {
  margin-bottom: var(--space-8);
}

.section-title {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  font-weight: 700;
  color: var(--color-text-primary);
}

.recommend-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-6);
}

.recommend-card {
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.recommend-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.recommend-type {
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  font-weight: 700;
}

.recommend-type.policy { background: var(--color-accent-primary-light); color: var(--color-accent-primary); }
.recommend-type.law { background: rgba(139, 105, 20, 0.1); color: var(--color-accent-secondary); }
.recommend-type.news { background: rgba(107, 142, 125, 0.1); color: var(--color-accent-sage); }
.recommend-type.report { background: rgba(90, 138, 107, 0.1); color: var(--color-risk-low); }
.recommend-type.global { background: rgba(159, 183, 255, 0.1); color: #6B8E7D; }

.recommend-risk {
  font-size: var(--text-xs);
  font-weight: 700;
}

.risk-高 { color: var(--color-risk-high); }
.risk-中 { color: var(--color-risk-medium); }
.risk-低 { color: var(--color-risk-low); }

.recommend-title {
  font-size: var(--text-lg);
  font-weight: 600;
  color: var(--color-text-primary);
  line-height: var(--leading-snug);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.recommend-summary {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: var(--leading-relaxed);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  flex: 1;
}

.recommend-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border);
  margin-top: auto;
}

.recommend-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.recommend-link {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-accent-primary);
  text-decoration: none;
  transition: gap var(--duration-fast) var(--ease-out-expo);
}

.recommend-link:hover {
  gap: var(--space-2);
}

/* 响应式 */
@media (max-width: 1024px) {
  .topics-grid,
  .recommend-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .topics-grid,
  .recommend-grid {
    grid-template-columns: 1fr;
  }
}
</style>
