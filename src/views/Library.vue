<template>
  <div class="library-page">
    <!-- 矿业动态背景 -->
    <MiningBackground />
    
    <!-- 页面头部 -->
    <header class="page-header">
      <div class="header-bg">
        <div class="header-pattern"></div>
      </div>
      <div class="container">
        <div class="header-content animate-fade-in-up">
          <h1 class="page-title">合规文献库</h1>
          <p class="page-desc">汇集跨境矿业合规政策、法规、国际规则与行业动态</p>
          
          <!-- 搜索框 -->
          <div class="search-wrapper">
            <div class="search-input-group">
              <SearchIcon class="search-icon" />
              <input
                v-model="searchQuery"
                type="text"
                class="search-input"
                placeholder="搜索标题、关键词、地区或风险等级..."
              />
              <button v-if="searchQuery" class="search-clear" @click="searchQuery = ''">
                <CloseIcon />
              </button>
            </div>
            <button class="search-btn btn btn-primary">
              <SearchIcon />
              搜索
            </button>
          </div>
          
          <!-- 搜索统计 -->
          <div v-if="searchQuery" class="search-stats">
            找到 <strong>{{ filteredDocs.length }}</strong> 条相关文献
          </div>
        </div>
      </div>
    </header>
    
    <!-- 主内容区 -->
    <section class="library-content-section">
      <div class="container">
        <div class="library-layout">
          <!-- 侧边栏 -->
          <aside class="library-sidebar animate-fade-in-up delay-200">
            <div class="sidebar-section">
              <h3 class="sidebar-title">
                <FilterIcon />
                文献分类
              </h3>
              <nav class="category-nav">
                <button
                  v-for="category in categories"
                  :key="category.key"
                  class="category-item"
                  :class="{ 'is-active': activeCategory === category.key }"
                  @click="selectCategory(category.key)"
                >
                  <span class="category-name">{{ category.label }}</span>
                  <span class="category-count">{{ category.count }}</span>
                </button>
              </nav>
            </div>
            
            <div class="sidebar-section">
              <h3 class="sidebar-title">
                <InfoIcon />
                数据概览
              </h3>
              <div class="insight-cards">
                <div class="insight-item">
                  <span class="insight-value">{{ totalDocs }}</span>
                  <span class="insight-label">合规文档</span>
                </div>
                <div class="insight-item">
                  <span class="insight-value">{{ sourceTypes }}</span>
                  <span class="insight-label">来源类型</span>
                </div>
                <div class="insight-item highlight">
                  <span class="insight-value">{{ highRiskCount }}</span>
                  <span class="insight-label">高风险预警</span>
                </div>
              </div>
            </div>
            
            <div class="sidebar-section">
              <h3 class="sidebar-title">
                <TagIcon />
                风险分布
              </h3>
              <div class="risk-distribution">
                <div class="risk-item">
                  <div class="risk-bar">
                    <div class="risk-fill high" :style="{ width: riskDistribution.high + '%' }"></div>
                  </div>
                  <div class="risk-info">
                    <span class="risk-label">高风险</span>
                    <span class="risk-value">{{ riskDistribution.high }}%</span>
                  </div>
                </div>
                <div class="risk-item">
                  <div class="risk-bar">
                    <div class="risk-fill medium" :style="{ width: riskDistribution.medium + '%' }"></div>
                  </div>
                  <div class="risk-info">
                    <span class="risk-label">中风险</span>
                    <span class="risk-value">{{ riskDistribution.medium }}%</span>
                  </div>
                </div>
                <div class="risk-item">
                  <div class="risk-bar">
                    <div class="risk-fill low" :style="{ width: riskDistribution.low + '%' }"></div>
                  </div>
                  <div class="risk-info">
                    <span class="risk-label">低风险</span>
                    <span class="risk-value">{{ riskDistribution.low }}%</span>
                  </div>
                </div>
              </div>
            </div>
          </aside>
          
          <!-- 文献列表 -->
          <main class="library-main">
            <!-- 文档对比分析工具 -->
            <div class="compare-section animate-fade-in-up delay-100">
              <DocumentCompare />
            </div>

            <!-- 智能文档推荐 -->
            <div class="recommend-section animate-fade-in-up delay-150">
              <DocRecommend />
            </div>

            <!-- 工具栏 -->
            <div class="library-toolbar animate-fade-in-up delay-300">
              <div class="toolbar-left">
                <span class="results-count">
                  共 <strong>{{ filteredDocs.length }}</strong> 条文献
                </span>
                <span v-if="activeCategory !== 'all'" class="active-filter">
                  当前分类：{{ activeCategoryConfig.label }}
                  <button class="clear-filter" @click="activeCategory = 'all'">
                    <CloseIcon />
                  </button>
                </span>
              </div>
              <div class="toolbar-right">
                <div class="sort-group">
                  <span class="sort-label">排序：</span>
                  <button
                    class="sort-btn"
                    :class="{ 'is-active': sortOrder === 'desc' }"
                    @click="sortOrder = 'desc'"
                  >
                    最新优先
                  </button>
                  <button
                    class="sort-btn"
                    :class="{ 'is-active': sortOrder === 'asc' }"
                    @click="sortOrder = 'asc'"
                  >
                    最早优先
                  </button>
                </div>
              </div>
            </div>
            
            <!-- 文献卡片列表 -->
            <div v-if="pagedDocs.length" class="document-list">
              <article
                v-for="(doc, index) in pagedDocs"
                :key="doc.id"
                class="document-card card card-hover animate-fade-in-up"
                :style="{ animationDelay: `${index * 80}ms` }"
              >
                <div class="card-header">
                  <div class="card-meta">
                    <span class="type-badge" :class="getToneClass(doc)">{{ doc.displayType }}</span>
                    <span class="date">
                      <CalendarIcon />
                      {{ doc.publishDate }}
                    </span>
                  </div>
                  <span class="risk-badge" :class="`risk-${doc.riskLevel}`">
                    {{ doc.riskLevel }}风险
                  </span>
                </div>
                
                <h3 class="card-title">{{ doc.title }}</h3>
                
                <p class="card-summary">{{ doc.summary }}</p>
                
                <div class="card-tags">
                  <span v-for="tag in doc.tags" :key="tag" class="tag">#{{ tag }}</span>
                </div>
                
                <div class="card-footer">
                  <div class="card-info">
                    <span class="region">
                      <MapPinIcon />
                      {{ doc.region }}
                    </span>
                    <span class="source">
                      <FileTextIcon />
                      {{ doc.sourceName }}
                    </span>
                  </div>
                  
                  <div class="card-actions">
                    <button class="action-btn" @click="toggleDetail(doc.id)">
                      {{ expandedId === doc.id ? '收起' : '查看详情' }}
                      <ChevronDownIcon :class="{ 'is-rotated': expandedId === doc.id }" />
                    </button>
                    <a :href="doc.sourceUrl" target="_blank" rel="noopener noreferrer" class="action-btn external">
                      来源链接
                      <ExternalLinkIcon />
                    </a>
                  </div>
                </div>
                
                <!-- 展开详情 -->
                <Transition name="expand">
                  <div v-if="expandedId === doc.id" class="card-detail">
                    <div class="detail-section">
                      <h4>
                        <QuoteIcon />
                        文本节选
                      </h4>
                      <p>{{ doc.excerpt }}</p>
                    </div>
                    <div class="detail-section">
                      <h4>
                        <AnalysisIcon />
                        合规分析
                      </h4>
                      <p>{{ doc.analysis }}</p>
                    </div>
                    <div v-if="doc.analysisResult" class="detail-section">
                      <h4>
                        <CheckCircleIcon />
                        分析结论
                      </h4>
                      <div class="analysis-result">
                        <div class="result-item">
                          <span class="result-label">主题</span>
                          <span class="result-value">{{ doc.analysisResult.mainTopic }}</span>
                        </div>
                        <div class="result-item">
                          <span class="result-label">风险原因</span>
                          <span class="result-value">{{ doc.analysisResult.riskReason }}</span>
                        </div>
                        <div class="result-item">
                          <span class="result-label">合规建议</span>
                          <span class="result-value">{{ doc.analysisResult.suggestion }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Transition>
              </article>
            </div>
            
            <!-- 空状态 -->
            <div v-else class="empty-state">
              <div class="empty-icon">
                <SearchIcon />
              </div>
              <h3>没有找到匹配文献</h3>
              <p>可以换一个关键词，或者清除筛选条件查看全部资料</p>
              <button class="btn btn-primary" @click="resetFilters">查看全部资料</button>
            </div>
            
            <!-- 分页 -->
            <div v-if="totalPages > 1" class="pagination-wrapper">
              <div class="pagination">
                <button
                  class="page-btn prev"
                  :disabled="currentPage === 1"
                  @click="setPage(currentPage - 1)"
                >
                  <ChevronLeftIcon />
                  上一页
                </button>
                
                <div class="page-numbers">
                  <button
                    v-for="page in visiblePages"
                    :key="page"
                    class="page-number"
                    :class="{ 'is-active': page === currentPage, 'is-ellipsis': page === '...' }"
                    :disabled="page === '...'"
                    @click="page !== '...' && setPage(page)"
                  >
                    {{ page }}
                  </button>
                </div>
                
                <button
                  class="page-btn next"
                  :disabled="currentPage === totalPages"
                  @click="setPage(currentPage + 1)"
                >
                  下一页
                  <ChevronRightIcon />
                </button>
              </div>
              
              <p class="pagination-info">
                第 {{ currentPage }} / {{ totalPages }} 页，共 {{ filteredDocs.length }} 条
              </p>
            </div>
          </main>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import docs from '../data/complianceDocs.json'
import MiningBackground from '../components/layout/MiningBackground.vue'
import DocumentCompare from '../components/analysis/DocumentCompare.vue'
import DocRecommend from '../components/analysis/DocRecommend.vue'

// 图标组件
const SearchIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`
}
const CloseIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`
}
const FilterIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>`
}
const InfoIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>`
}
const TagIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/></svg>`
}
const CalendarIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line cx="8" cy="2" x2="8" y2="0"/><line cx="16" cy="2" x2="16" y2="0"/><line cx="3" cy="10" x2="21" y2="10"/></svg>`
}
const MapPinIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`
}
const FileTextIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line cx="8" cy="13" x2="16" y2="13"/><line cx="8" cy="17" x2="16" y2="17"/><line cx="8" cy="9" x2="10" y2="9"/></svg>`
}
const ChevronDownIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`
}
const ChevronLeftIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`
}
const ChevronRightIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`
}
const ExternalLinkIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line cx="10" cy="14" x2="21" y2="3"/></svg>`
}
const QuoteIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V21"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3"/></svg>`
}
const AnalysisIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`
}
const CheckCircleIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/></svg>`
}

const route = useRoute()
const searchQuery = ref(route.query.search || '')
const activeCategory = ref('all')
const sortOrder = ref('desc')
const currentPage = ref(1)
const expandedId = ref(null)
const pageSize = 5

const categoryDefinitions = [
  { key: 'all', label: '全部文献', match: () => true },
  { key: 'policy', label: '政策法规', match: (doc) => doc.sourceType.includes('政策') || doc.sourceType === '法律法规' },
  { key: 'news', label: '行业动态', match: (doc) => doc.sourceType.includes('新闻') },
  { key: 'corporate', label: '企业公告', match: (doc) => doc.sourceType.includes('企业') },
  { key: 'mining', label: '矿业合规专题', match: (doc) => ['环保', '供应链', '外汇', '关税', '数据'].some(keyword => doc.category.includes(keyword) || doc.keywords.join('').includes(keyword)) },
  { key: 'cross-border', label: '跨境投资布局', match: (doc) => ['总部布局', '投资设立', '跨境结算', '海外贸易'].some(stage => doc.businessStage.includes(stage)) },
  { key: 'esg', label: 'ESG与绿色贸易', match: (doc) => ['ESG', '环保', '碳', 'CBAM', '社区'].some(keyword => doc.category.includes(keyword) || doc.keywords.join('').includes(keyword)) },
]

const displayTypeMap = {
  '政策文件': '政策文件', '政策解读': '政策解读', '法律法规': '法律法规',
  '行业新闻': '行业新闻', '企业新闻': '企业新闻', '企业报告': '企业报告',
  '国际规则': '国际规则',
}

const normalizedDocs = computed(() =>
  docs.map((doc) => ({
    ...doc,
    displayType: displayTypeMap[doc.sourceType] || doc.sourceType,
    tone: resolveTone(doc),
    tags: doc.keywords.slice(0, 3),
    keywordPreview: doc.keywords.slice(0, 4).join(', '),
    dateLabel: doc.publishDate,
    searchableText: [doc.title, doc.sourceType, doc.region, doc.country, doc.businessStage, doc.category, doc.riskLevel, doc.summary, doc.excerpt, doc.analysis, doc.sourceName, ...doc.keywords].join(' ').toLowerCase(),
  }))
)

const categories = computed(() =>
  categoryDefinitions.map((category) => ({
    ...category,
    count: normalizedDocs.value.filter(category.match).length,
  }))
)

const activeCategoryConfig = computed(() => categories.value.find((c) => c.key === activeCategory.value) || categories.value[0])

const filteredDocs = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  return normalizedDocs.value
    .filter((doc) => activeCategoryConfig.value.match(doc))
    .filter((doc) => !query || doc.searchableText.includes(query))
    .sort((left, right) => {
      const leftTime = new Date(left.publishDate).getTime()
      const rightTime = new Date(right.publishDate).getTime()
      return sortOrder.value === 'desc' ? rightTime - leftTime : leftTime - rightTime
    })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredDocs.value.length / pageSize)))

const pagedDocs = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredDocs.value.slice(start, start + pageSize)
})

const visiblePages = computed(() => {
  const total = totalPages.value
  const current = currentPage.value
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages = []
  if (current <= 4) {
    pages.push(1, 2, 3, 4, 5, '...', total)
  } else if (current >= total - 3) {
    pages.push(1, '...', total - 4, total - 3, total - 2, total - 1, total)
  } else {
    pages.push(1, '...', current - 1, current, current + 1, '...', total)
  }
  return pages
})

const totalDocs = computed(() => normalizedDocs.value.length)
const sourceTypes = computed(() => new Set(normalizedDocs.value.map((doc) => doc.sourceType)).size)
const highRiskCount = computed(() => normalizedDocs.value.filter((doc) => doc.riskLevel === '高').length)

const riskDistribution = computed(() => {
  const total = normalizedDocs.value.length
  const high = Math.round((normalizedDocs.value.filter((doc) => doc.riskLevel === '高').length / total) * 100)
  const medium = Math.round((normalizedDocs.value.filter((doc) => doc.riskLevel === '中').length / total) * 100)
  const low = 100 - high - medium
  return { high, medium, low }
})

watch([searchQuery, activeCategory, sortOrder], () => {
  currentPage.value = 1
  expandedId.value = null
})

watch(totalPages, (value) => {
  if (currentPage.value > value) currentPage.value = value
})

function resolveTone(doc) {
  const keywordText = `${doc.category}${doc.keywords.join('')}`
  if (keywordText.includes('数据')) return 'data'
  if (['ESG', '环保', '碳', 'CBAM'].some((k) => keywordText.includes(k))) return 'esg'
  if (doc.sourceType === '国际规则') return 'global'
  if (doc.sourceType.includes('企业')) return 'corporate'
  if (doc.sourceType.includes('新闻')) return 'news'
  return 'policy'
}

function getToneClass(doc) {
  const toneMap = { policy: 'tone-policy', news: 'tone-news', corporate: 'tone-corporate', global: 'tone-global', data: 'tone-data', esg: 'tone-esg' }
  return toneMap[doc.tone] || 'tone-policy'
}

function selectCategory(key) {
  activeCategory.value = key
}

function toggleDetail(id) {
  expandedId.value = expandedId.value === id ? null : id
}

function resetFilters() {
  activeCategory.value = 'all'
  searchQuery.value = ''
}

function setPage(page) {
  currentPage.value = Math.min(Math.max(page, 1), totalPages.value)
  expandedId.value = null
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<style scoped>
.library-page {
  position: relative;
  min-height: 100vh;
  background: transparent;
}

/* 页面头部 */
.page-header {
  position: relative;
  padding: var(--space-16) 0 var(--space-12);
  background: var(--color-bg-secondary);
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
    linear-gradient(rgba(26, 24, 20, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(26, 24, 20, 0.03) 1px, transparent 1px);
  background-size: 48px 48px;
}

.header-content {
  position: relative;
  max-width: 800px;
  margin: 0 auto;
  text-align: center;
}

.page-title {
  font-family: var(--font-display);
  font-size: var(--text-4xl);
  font-weight: 700;
  color: var(--color-text-primary);
  margin-bottom: var(--space-3);
  letter-spacing: var(--tracking-tight);
}

.page-desc {
  font-size: var(--text-lg);
  color: var(--color-text-secondary);
  margin-bottom: var(--space-8);
}

/* 搜索框 */
.search-wrapper {
  display: flex;
  gap: var(--space-3);
  max-width: 640px;
  margin: 0 auto;
}

.search-input-group {
  position: relative;
  flex: 1;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: var(--space-4);
  color: var(--color-text-muted);
  pointer-events: none;
}

.search-input {
  width: 100%;
  height: 52px;
  padding: 0 var(--space-12) 0 var(--space-12);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-bg-card);
  font-size: var(--text-base);
  transition: border-color var(--duration-fast) var(--ease-out-expo), box-shadow var(--duration-fast) var(--ease-out-expo);
}

.search-input:focus {
  outline: none;
  border-color: var(--color-accent-primary);
  box-shadow: 0 0 0 4px var(--color-accent-primary-light);
}

.search-clear {
  position: absolute;
  right: var(--space-4);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: var(--radius-full);
  color: var(--color-text-muted);
  transition: background var(--duration-fast), color var(--duration-fast);
}

.search-clear:hover {
  background: var(--color-bg-soft);
  color: var(--color-text-primary);
}

.search-btn {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  height: 52px;
  padding: 0 var(--space-6);
}

.search-stats {
  margin-top: var(--space-4);
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.search-stats strong {
  color: var(--color-accent-primary);
}

/* 主内容区 */
.library-content-section {
  padding: var(--space-10) 0 var(--space-16);
}

/* 文档对比区域 */
.compare-section {
  margin-bottom: var(--space-6);
}

/* 智能推荐区域 */
.recommend-section {
  margin-bottom: var(--space-6);
}

.library-layout {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: var(--space-8);
}

/* 侧边栏 */
.library-sidebar {
  position: sticky;
  top: calc(var(--header-height) + var(--space-6));
  height: fit-content;
}

.sidebar-section {
  padding: var(--space-5);
  background: var(--color-bg-card);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-card);
  margin-bottom: var(--space-5);
}

.sidebar-title {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-text-secondary);
  margin-bottom: var(--space-4);
  text-transform: uppercase;
  letter-spacing: var(--tracking-wider);
}

.category-nav {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.category-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  transition: all var(--duration-fast) var(--ease-out-expo);
}

.category-item:hover {
  background: var(--color-bg-secondary);
  color: var(--color-text-primary);
}

.category-item.is-active {
  background: var(--color-accent-primary);
  color: var(--color-text-inverse);
}

.category-item.is-active .category-count {
  background: rgba(255, 255, 255, 0.2);
  color: var(--color-text-inverse);
}

.category-count {
  font-size: var(--text-xs);
  font-weight: 600;
  padding: var(--space-0-5) var(--space-2);
  background: var(--color-bg-secondary);
  border-radius: var(--radius-full);
}

/* 数据概览 */
.insight-cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-3);
}

.insight-item {
  padding: var(--space-4);
  background: var(--color-bg-secondary);
  border-radius: var(--radius-md);
  text-align: center;
}

.insight-item.highlight {
  grid-column: 1 / -1;
  background: var(--color-risk-high-bg);
}

.insight-value {
  display: block;
  font-size: var(--text-2xl);
  font-weight: 700;
  color: var(--color-text-primary);
}

.insight-item.highlight .insight-value {
  color: var(--color-risk-high);
}

.insight-label {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

/* 风险分布 */
.risk-distribution {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.risk-item {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.risk-bar {
  height: 6px;
  background: var(--color-bg-soft);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.risk-fill {
  height: 100%;
  border-radius: var(--radius-full);
  transition: width var(--duration-slow) var(--ease-out-expo);
}

.risk-fill.high { background: var(--color-risk-high); }
.risk-fill.medium { background: var(--color-risk-medium); }
.risk-fill.low { background: var(--color-risk-low); }

.risk-info {
  display: flex;
  justify-content: space-between;
  font-size: var(--text-xs);
}

.risk-label { color: var(--color-text-muted); }
.risk-value { font-weight: 600; color: var(--color-text-secondary); }

/* 工具栏 */
.library-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4) var(--space-5);
  background: var(--color-bg-card);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  margin-bottom: var(--space-5);
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.results-count {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

.results-count strong {
  color: var(--color-text-primary);
}

.active-filter {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-3);
  background: var(--color-accent-primary-light);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  color: var(--color-accent-primary);
}

.clear-filter {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border-radius: var(--radius-full);
  transition: background var(--duration-fast);
}

.clear-filter:hover {
  background: rgba(198, 93, 59, 0.2);
}

.sort-group {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.sort-label {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.sort-btn {
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  transition: all var(--duration-fast);
}

.sort-btn:hover {
  background: var(--color-bg-secondary);
}

.sort-btn.is-active {
  background: var(--color-text-primary);
  color: var(--color-text-inverse);
}

/* 文献卡片 */
.document-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.document-card {
  padding: var(--space-6);
}

.card-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: var(--space-4);
}

.card-meta {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.type-badge {
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: 600;
  background: var(--color-bg-secondary);
  color: var(--color-text-secondary);
}

.type-badge.tone-policy { background: var(--color-accent-secondary-light); color: var(--color-accent-secondary); }
.type-badge.tone-news { background: var(--color-accent-sage-light); color: var(--color-accent-sage); }
.type-badge.tone-corporate { background: rgba(212, 165, 116, 0.15); color: #B8860B; }
.type-badge.tone-global { background: rgba(107, 142, 184, 0.15); color: #4A6FA5; }
.type-badge.tone-data { background: rgba(147, 112, 219, 0.12); color: #7B68EE; }
.type-badge.tone-esg { background: var(--color-accent-sage-light); color: var(--color-accent-sage); }

.date {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.risk-badge {
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: 600;
}

.risk-badge.risk-高 { background: var(--color-risk-high-bg); color: var(--color-risk-high); }
.risk-badge.risk-中 { background: var(--color-risk-medium-bg); color: var(--color-risk-medium); }
.risk-badge.risk-低 { background: var(--color-risk-low-bg); color: var(--color-risk-low); }

.card-title {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  font-weight: 600;
  color: var(--color-text-primary);
  margin-bottom: var(--space-3);
  line-height: var(--leading-snug);
}

.card-summary {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: var(--leading-relaxed);
  margin-bottom: var(--space-4);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-bottom: var(--space-4);
}

.tag {
  padding: var(--space-1) var(--space-2);
  background: var(--color-bg-secondary);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border);
}

.card-info {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.region, .source {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.card-actions {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.action-btn {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  font-size: var(--text-xs);
  font-weight: 500;
  color: var(--color-text-secondary);
  transition: all var(--duration-fast);
}

.action-btn:hover {
  background: var(--color-bg-secondary);
  color: var(--color-text-primary);
}

.action-btn.external:hover {
  color: var(--color-accent-primary);
}

.action-btn svg {
  transition: transform var(--duration-fast);
}

.action-btn svg.is-rotated {
  transform: rotate(180deg);
}

/* 展开详情 */
.card-detail {
  margin-top: var(--space-5);
  padding-top: var(--space-5);
  border-top: 1px solid var(--color-border);
}

.detail-section {
  margin-bottom: var(--space-5);
}

.detail-section:last-child {
  margin-bottom: 0;
}

.detail-section h4 {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-accent-primary);
  margin-bottom: var(--space-3);
}

.detail-section p {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: var(--leading-relaxed);
}

.analysis-result {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.result-item {
  display: flex;
  gap: var(--space-4);
}

.result-label {
  flex-shrink: 0;
  width: 80px;
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--color-text-muted);
}

.result-value {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

/* 展开动画 */
.expand-enter-active,
.expand-leave-active {
  transition: all var(--duration-normal) var(--ease-out-expo);
  overflow: hidden;
}

.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  max-height: 0;
  margin-top: 0;
  padding-top: 0;
}

.expand-enter-to,
.expand-leave-from {
  opacity: 1;
  max-height: 500px;
}

/* 空状态 */
.empty-state {
  padding: var(--space-16) var(--space-8);
  text-align: center;
  background: var(--color-bg-card);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-card);
}

.empty-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 80px;
  height: 80px;
  margin: 0 auto var(--space-6);
  background: var(--color-bg-secondary);
  border-radius: var(--radius-full);
  color: var(--color-text-muted);
}

.empty-state h3 {
  font-size: var(--text-xl);
  font-weight: 600;
  color: var(--color-text-primary);
  margin-bottom: var(--space-2);
}

.empty-state p {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
  margin-bottom: var(--space-6);
}

/* 分页 */
.pagination-wrapper {
  margin-top: var(--space-8);
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
}

.page-btn {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  transition: all var(--duration-fast);
}

.page-btn:hover:not(:disabled) {
  background: var(--color-bg-secondary);
  color: var(--color-text-primary);
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-numbers {
  display: flex;
  align-items: center;
  gap: var(--space-1);
}

.page-number {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 36px;
  height: 36px;
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--color-text-secondary);
  transition: all var(--duration-fast);
}

.page-number:hover:not(:disabled):not(.is-ellipsis) {
  background: var(--color-bg-secondary);
}

.page-number.is-active {
  background: var(--color-accent-primary);
  color: var(--color-text-inverse);
}

.page-number.is-ellipsis {
  cursor: default;
}

.pagination-info {
  text-align: center;
  margin-top: var(--space-4);
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

/* 动画 */
.animate-fade-in-up {
  animation: fadeInUp var(--duration-slow) var(--ease-out-expo) both;
}

.delay-200 { animation-delay: 200ms; }
.delay-300 { animation-delay: 300ms; }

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
  .library-layout {
    grid-template-columns: 240px 1fr;
    gap: var(--space-6);
  }
}

@media (max-width: 768px) {
  .library-layout {
    grid-template-columns: 1fr;
  }
  
  .library-sidebar {
    position: static;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: var(--space-4);
  }
  
  .sidebar-section {
    margin-bottom: 0;
  }
  
  .page-title {
    font-size: var(--text-3xl);
  }
  
  .search-wrapper {
    flex-direction: column;
  }
  
  .search-btn {
    width: 100%;
    justify-content: center;
  }
  
  .library-toolbar {
    flex-direction: column;
    gap: var(--space-3);
    align-items: flex-start;
  }
  
  .card-footer {
    flex-direction: column;
    gap: var(--space-4);
    align-items: flex-start;
  }
  
  .card-info {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-2);
  }
}

@media (max-width: 480px) {
  .library-sidebar {
    grid-template-columns: 1fr;
  }
  
  .insight-cards {
    grid-template-columns: 1fr;
  }
  
  .insight-item.highlight {
    grid-column: 1;
  }
}
</style>
