<template>
  <div class="doc-recommend-card">
    <div class="card-header">
      <div class="header-left">
        <h3>
          <SparklesIcon />
          智能文档推荐
        </h3>
        <p>基于内容相似度与合规关联的个性化推荐</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-sm btn-ghost" @click="refreshRecommendations">
          <RefreshIcon />
          刷新推荐
        </button>
      </div>
    </div>

    <!-- 当前分析文档 -->
    <div class="current-doc-section">
      <div class="section-label">
        <TargetIcon />
        当前分析文档
      </div>
      <div class="current-doc-selector">
        <select v-model="selectedDocId" class="doc-select" @change="updateRecommendations">
          <option value="">选择参考文档...</option>
          <option v-for="doc in allDocs" :key="doc.id" :value="doc.id">
            {{ doc.title }}
          </option>
        </select>
      </div>
      <div v-if="currentDoc" class="current-doc-preview">
        <div class="preview-header">
          <span class="preview-title">{{ currentDoc.title }}</span>
          <span class="preview-badge" :class="`risk-${currentDoc.riskLevel}`">{{ currentDoc.riskLevel }}风险</span>
        </div>
        <div class="preview-meta">
          <span class="meta-item">
            <MapPinIcon />
            {{ currentDoc.region }}
          </span>
          <span class="meta-item">
            <FolderIcon />
            {{ currentDoc.category }}
          </span>
        </div>
        <div class="preview-tags">
          <span v-for="keyword in currentDoc.keywords.slice(0, 4)" :key="keyword" class="tag-item">
            {{ keyword }}
          </span>
        </div>
      </div>
    </div>

    <!-- 推荐分类筛选 -->
    <div class="recommend-filter">
      <div class="filter-label">推荐类型：</div>
      <div class="filter-tabs">
        <button 
          v-for="tab in filterTabs" 
          :key="tab.key"
          class="filter-tab"
          :class="{ active: activeFilter === tab.key }"
          @click="activeFilter = tab.key"
        >
          <component :is="tab.icon" />
          {{ tab.label }}
          <span class="tab-count">{{ getRecommendCount(tab.key) }}</span>
        </button>
      </div>
    </div>

    <!-- 推荐列表 -->
    <div class="recommend-list" v-if="filteredRecommendations.length">
      <div 
        v-for="(rec, index) in filteredRecommendations" 
        :key="rec.doc.id"
        class="recommend-item"
        :style="{ animationDelay: `${index * 50}ms` }"
      >
        <div class="recommend-score">
          <div class="score-ring">
            <div class="score-value">{{ rec.score }}%</div>
            <div class="score-label">相关度</div>
          </div>
          <div class="score-bar">
            <div class="score-fill" :style="{ width: `${rec.score}%` }"></div>
          </div>
        </div>
        
        <div class="recommend-content">
          <div class="content-header">
            <span class="content-title">{{ rec.doc.title }}</span>
            <span class="content-badge" :class="`risk-${rec.doc.riskLevel}`">{{ rec.doc.riskLevel }}风险</span>
          </div>
          <div class="content-summary">{{ rec.doc.summary.slice(0, 80) }}...</div>
          <div class="content-meta">
            <span class="meta-item">
              <MapPinIcon />
              {{ rec.doc.region }}
            </span>
            <span class="meta-item">
              <CalendarIcon />
              {{ rec.doc.publishDate }}
            </span>
          </div>
        </div>
        
        <div class="recommend-reasons">
          <div class="reason-label">
            <LightbulbIcon />
            推荐理由
          </div>
          <div class="reason-list">
            <span v-for="(reason, rIndex) in rec.reasons.slice(0, 3)" :key="rIndex" class="reason-tag">
              {{ reason }}
            </span>
          </div>
        </div>
        
        <div class="recommend-actions">
          <RouterLink 
            :to="`/library?search=${encodeURIComponent(rec.doc.title)}`"
            class="action-btn primary"
          >
            <EyeIcon />
            查看详情
          </RouterLink>
          <button class="action-btn" @click="addToCompare(rec.doc)">
            <CompareIcon />
            加入对比
          </button>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div class="empty-state" v-else>
      <div class="empty-icon">
        <SearchIcon />
      </div>
      <h4>暂无推荐文档</h4>
      <p>请先选择一个参考文档，系统将为您智能推荐相关合规文献</p>
    </div>

    <!-- 推荐统计 -->
    <div class="recommend-stats" v-if="recommendations.length">
      <div class="stat-item">
        <span class="stat-icon">
          <FileIcon />
        </span>
        <span class="stat-value">{{ recommendations.length }}</span>
        <span class="stat-label">推荐总数</span>
      </div>
      <div class="stat-item">
        <span class="stat-icon">
          <TrendingUpIcon />
        </span>
        <span class="stat-value">{{ avgScore }}%</span>
        <span class="stat-label">平均相关度</span>
      </div>
      <div class="stat-item">
        <span class="stat-icon">
          <GlobeIcon />
        </span>
        <span class="stat-value">{{ uniqueRegions }}</span>
        <span class="stat-label">覆盖地区</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import docs from '../../data/complianceDocs.json'

// 图标组件
const SparklesIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>`
}

const RefreshIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>`
}

const TargetIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`
}

const MapPinIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`
}

const FolderIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>`
}

const CalendarIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line cx="8" cy="2" x2="8" y2="0"/><line cx="16" cy="2" x2="16" y2="0"/><line cx="3" cy="10" x2="21" y2="10"/></svg>`
}

const LightbulbIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>`
}

const EyeIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`
}

const CompareIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2l2-2h10l2 2h2"/></svg>`
}

const SearchIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`
}

const FileIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>`
}

const TrendingUpIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>`
}

const GlobeIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`
}

const TagIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/></svg>`
}

const AlertIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`
}

const LayersIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12.83 2.18 2.19 1.06c.35.17.57.52.57.9v1.73c0 .55-.47.99-1.04 1.1l-2.75.55a2.01 2.01 0 0 1-1.45-.27l-2.19-1.06a.96.96 0 0 1-.57-.9V2.88c0-.55.47-.99 1.04-1.1l2.75-.55a2.01 2.01 0 0 1 1.45.27Z"/><path d="M3.08 8.72 5.27 7.66c.35-.17.57-.52.57-.9V5.03c0-.55-.47-.99-1.04-1.1l-2.75-.55A2.01 2.01 0 0 0 .6 3.65l2.19 1.06c.35.17.57.52.57.9v1.73c0 .55-.47.99-1.04 1.1l-2.75.55a2.01 2.01 0 0 1-1.45-.27Z"/><path d="m12.83 15.18 2.19 1.06c.35.17.57.52.57.9v1.73c0 .55-.47.99-1.04 1.1l-2.75.55a2.01 2.01 0 0 1-1.45-.27l-2.19-1.06a.96.96 0 0 1-.57-.9v-1.73c0-.55.47-.99 1.04-1.1l2.75-.55a2.01 2.01 0 0 1 1.45.27Z"/></svg>`
}

// 状态
const selectedDocId = ref('')
const activeFilter = ref('all')
const recommendations = ref([])
const allDocs = ref(docs)

// 推荐分类标签
const filterTabs = [
  { key: 'all', label: '全部推荐', icon: SparklesIcon },
  { key: 'keyword', label: '关键词相似', icon: TagIcon },
  { key: 'region', label: '同地区', icon: GlobeIcon },
  { key: 'risk', label: '同风险等级', icon: AlertIcon },
  { key: 'category', label: '同主题', icon: LayersIcon }
]

// 当前选中的文档
const currentDoc = computed(() => {
  if (!selectedDocId.value) return null
  return allDocs.value.find(d => d.id === selectedDocId.value)
})

// 筛选后的推荐列表
const filteredRecommendations = computed(() => {
  if (activeFilter.value === 'all') {
    return recommendations.value
  }
  return recommendations.value.filter(rec => rec.type === activeFilter.value)
})

// 各分类推荐数量
const getRecommendCount = (key) => {
  if (key === 'all') return recommendations.value.length
  return recommendations.value.filter(rec => rec.type === key).length
}

// 平均相关度
const avgScore = computed(() => {
  if (!recommendations.value.length) return 0
  const total = recommendations.value.reduce((sum, rec) => sum + rec.score, 0)
  return Math.round(total / recommendations.value.length)
})

// 覆盖地区数量
const uniqueRegions = computed(() => {
  const regions = new Set(recommendations.value.map(rec => rec.doc.region))
  return regions.size
})

// 计算推荐
const calculateRecommendations = (doc) => {
  if (!doc) return []
  
  const results = []
  const otherDocs = allDocs.value.filter(d => d.id !== doc.id)
  
  otherDocs.forEach(targetDoc => {
    let score = 0
    const reasons = []
    let type = 'all'
    
    // 1. 关键词相似度 (权重40%)
    const keywordScore = calculateKeywordSimilarity(doc.keywords, targetDoc.keywords)
    if (keywordScore > 30) {
      score += keywordScore * 0.4
      const commonKeywords = doc.keywords.filter(k => targetDoc.keywords.includes(k))
      if (commonKeywords.length > 0) {
        reasons.push(`关键词匹配: ${commonKeywords.slice(0, 3).join(', ')}`)
        type = 'keyword'
      }
    }
    
    // 2. 地区相似度 (权重25%)
    if (doc.region === targetDoc.region) {
      score += 25
      reasons.push(`同地区: ${doc.region}`)
      if (type !== 'keyword') type = 'region'
    } else if (doc.country === targetDoc.country) {
      score += 15
      reasons.push(`同国家: ${doc.country}`)
    }
    
    // 3. 风险等级相似度 (权重15%)
    if (doc.riskLevel === targetDoc.riskLevel) {
      score += 15
      reasons.push(`同风险等级: ${doc.riskLevel}风险`)
      if (type !== 'keyword' && type !== 'region') type = 'risk'
    }
    
    // 4. 主题类别相似度 (权重20%)
    if (doc.category === targetDoc.category) {
      score += 20
      reasons.push(`同主题: ${doc.category}`)
      if (type !== 'keyword' && type !== 'region' && type !== 'risk') type = 'category'
    }
    
    // 5. 业务阶段相似度
    const stageOverlap = doc.businessStage.filter(s => targetDoc.businessStage.includes(s))
    if (stageOverlap.length > 0) {
      score += stageOverlap.length * 5
      reasons.push(`业务阶段匹配: ${stageOverlap[0]}`)
    }
    
    // 只保留相关度>20%的推荐
    if (score > 20) {
      results.push({
        doc: targetDoc,
        score: Math.min(Math.round(score), 100),
        reasons,
        type
      })
    }
  })
  
  // 按相关度排序
  return results.sort((a, b) => b.score - a.score).slice(0, 10)
}

// 计算关键词相似度
const calculateKeywordSimilarity = (keywordsA, keywordsB) => {
  const setA = new Set(keywordsA)
  const setB = new Set(keywordsB)
  const intersection = new Set([...setA].filter(k => setB.has(k)))
  const union = new Set([...setA, ...setB])
  
  if (union.size === 0) return 0
  return Math.round((intersection.size / union.size) * 100)
}

// 更新推荐
const updateRecommendations = () => {
  if (currentDoc.value) {
    recommendations.value = calculateRecommendations(currentDoc.value)
  } else {
    recommendations.value = []
  }
}

// 刷新推荐
const refreshRecommendations = () => {
  updateRecommendations()
}

// 加入对比
const addToCompare = (doc) => {
  alert(`已将 "${doc.title}" 加入对比列表`)
}

// 初始化
onMounted(() => {
  // 默认选择第一个文档
  if (allDocs.value.length > 0) {
    selectedDocId.value = allDocs.value[0].id
    updateRecommendations()
  }
})
</script>

<style scoped>
.doc-recommend-card {
  background: rgba(26, 24, 20, 0.85);
  border-radius: var(--radius-xl);
  border: 1px solid rgba(198, 93, 59, 0.2);
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.header-left h3 {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-lg);
  font-weight: 600;
  color: var(--color-text-inverse);
  margin-bottom: var(--space-1);
}

.header-left h3 svg {
  color: #C65D3B;
}

.header-left p {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.6);
}

.header-actions {
  display: flex;
  gap: var(--space-2);
}

/* 当前文档区域 */
.current-doc-section {
  padding: var(--space-4);
  background: rgba(13, 12, 10, 0.5);
  border-radius: var(--radius-lg);
}

.section-label {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-xs);
  font-weight: 600;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: var(--space-3);
  text-transform: uppercase;
}

.doc-select {
  width: 100%;
  padding: var(--space-2) var(--space-3);
  background: rgba(26, 24, 20, 0.8);
  border: 1px solid rgba(250, 248, 245, 0.15);
  border-radius: var(--radius-md);
  color: #FAF8F5;
  font-size: var(--text-sm);
  cursor: pointer;
}

.doc-select:focus {
  outline: none;
  border-color: #C65D3B;
}

.current-doc-preview {
  margin-top: var(--space-4);
  padding: var(--space-3);
  background: rgba(198, 93, 59, 0.1);
  border: 1px solid rgba(198, 93, 59, 0.2);
  border-radius: var(--radius-md);
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-2);
}

.preview-title {
  font-size: var(--text-sm);
  font-weight: 600;
  color: #FAF8F5;
}

.preview-badge {
  padding: 2px 8px;
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  font-weight: 600;
}

.preview-badge.risk-高 { background: rgba(179, 58, 58, 0.2); color: #f0a08d; }
.preview-badge.risk-中 { background: rgba(198, 139, 57, 0.2); color: #f0d4a0; }
.preview-badge.risk-低 { background: rgba(90, 138, 107, 0.2); color: #93d0bd; }

.preview-meta {
  display: flex;
  gap: var(--space-3);
  margin-bottom: var(--space-2);
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.6);
}

.preview-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.tag-item {
  padding: 2px 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.7);
}

/* 推荐筛选 */
.recommend-filter {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.filter-label {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.6);
}

.filter-tabs {
  display: flex;
  gap: var(--space-2);
}

.filter-tab {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-md);
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  transition: all 0.2s;
}

.filter-tab:hover {
  background: rgba(255, 255, 255, 0.08);
}

.filter-tab.active {
  background: rgba(198, 93, 59, 0.15);
  border-color: rgba(198, 93, 59, 0.3);
  color: #FAF8F5;
}

.tab-count {
  padding: 1px 6px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
}

.filter-tab.active .tab-count {
  background: rgba(198, 93, 59, 0.3);
}

/* 推荐列表 */
.recommend-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.recommend-item {
  display: grid;
  grid-template-columns: 80px 1fr auto;
  gap: var(--space-4);
  padding: var(--space-4);
  background: rgba(13, 12, 10, 0.5);
  border-radius: var(--radius-lg);
  border: 1px solid rgba(255, 255, 255, 0.05);
  transition: all 0.3s;
  animation: fadeInUp 0.5s ease-out both;
}

.recommend-item:hover {
  background: rgba(13, 12, 10, 0.7);
  border-color: rgba(198, 93, 59, 0.2);
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 相关度评分 */
.recommend-score {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
}

.score-ring {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  border-radius: var(--radius-full);
  background: rgba(198, 93, 59, 0.15);
  border: 2px solid rgba(198, 93, 59, 0.3);
}

.score-value {
  font-size: var(--text-lg);
  font-weight: 700;
  color: #C65D3B;
}

.score-label {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
}

.score-bar {
  width: 60px;
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.score-fill {
  height: 100%;
  background: linear-gradient(90deg, #C65D3B, #f0a08d);
  border-radius: var(--radius-full);
  transition: width 0.5s ease-out;
}

/* 推荐内容 */
.recommend-content {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.content-title {
  font-size: var(--text-sm);
  font-weight: 600;
  color: #FAF8F5;
}

.content-badge {
  padding: 2px 8px;
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  font-weight: 600;
}

.content-badge.risk-高 { background: rgba(179, 58, 58, 0.2); color: #f0a08d; }
.content-badge.risk-中 { background: rgba(198, 139, 57, 0.2); color: #f0d4a0; }
.content-badge.risk-低 { background: rgba(90, 138, 107, 0.2); color: #93d0bd; }

.content-summary {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.6);
  line-height: 1.4;
}

.content-meta {
  display: flex;
  gap: var(--space-3);
}

/* 推荐理由 */
.recommend-reasons {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  align-self: center;
}

.reason-label {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
}

.reason-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.reason-tag {
  padding: 2px 8px;
  background: rgba(198, 93, 59, 0.1);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.7);
}

/* 推荐操作 */
.recommend-actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  align-self: center;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  padding: var(--space-2) var(--space-3);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-md);
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  transition: all 0.2s;
  text-decoration: none;
}

.action-btn:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #FAF8F5;
}

.action-btn.primary {
  background: rgba(198, 93, 59, 0.15);
  border-color: rgba(198, 93, 59, 0.3);
  color: #C65D3B;
}

.action-btn.primary:hover {
  background: rgba(198, 93, 59, 0.25);
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--space-12);
  text-align: center;
}

.empty-icon {
  width: 48px;
  height: 48px;
  color: rgba(198, 93, 59, 0.3);
  margin-bottom: var(--space-4);
}

.empty-state h4 {
  font-size: var(--text-base);
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: var(--space-2);
}

.empty-state p {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.5);
}

/* 推荐统计 */
.recommend-stats {
  display: flex;
  justify-content: center;
  gap: var(--space-6);
  padding: var(--space-4);
  background: rgba(13, 12, 10, 0.5);
  border-radius: var(--radius-lg);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.stat-icon {
  width: 20px;
  height: 20px;
  color: rgba(198, 93, 59, 0.5);
}

.stat-value {
  font-size: var(--text-lg);
  font-weight: 700;
  color: #FAF8F5;
}

.stat-label {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
}

/* 响应式 */
@media (max-width: 768px) {
  .recommend-item {
    grid-template-columns: 1fr;
  }
  
  .recommend-score {
    flex-direction: row;
    justify-content: flex-start;
  }
  
  .recommend-reasons,
  .recommend-actions {
    flex-direction: row;
    align-self: flex-start;
  }
  
  .filter-tabs {
    flex-wrap: wrap;
  }
  
  .recommend-stats {
    flex-wrap: wrap;
    gap: var(--space-4);
  }
}
</style>