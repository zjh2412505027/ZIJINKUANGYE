<template>
  <div class="document-compare-card">
    <div class="card-header">
      <div class="header-left">
        <h3>
          <CompareIcon />
          文档对比分析
        </h3>
        <p>多文档差异比对与可视化分析</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-sm btn-ghost" @click="clearCompare">
          <RefreshIcon />
          清空对比
        </button>
        <button class="btn btn-sm btn-secondary" @click="exportReport">
          <DownloadIcon />
          导出报告
        </button>
      </div>
    </div>

    <!-- 文档选择器 -->
    <div class="document-selector">
      <div class="selector-item">
        <label>原始文档</label>
        <select v-model="selectedDocA" class="doc-select" @change="loadDocA">
          <option value="">选择文档...</option>
          <option v-for="doc in availableDocs" :key="doc.id" :value="doc.id">
            {{ doc.title }} ({{ doc.version || '当前版本' }})
          </option>
        </select>
      </div>
      <div class="selector-item">
        <label>对比文档</label>
        <select v-model="selectedDocB" class="doc-select" @change="loadDocB">
          <option value="">选择文档...</option>
          <option v-for="doc in availableDocs" :key="doc.id" :value="doc.id">
            {{ doc.title }} ({{ doc.version || '当前版本' }})
          </option>
        </select>
      </div>
      <button class="btn btn-primary" :disabled="!selectedDocA || !selectedDocB" @click="startCompare">
        <PlayIcon />
        开始对比
      </button>
    </div>

    <!-- 对比视图 -->
    <div class="compare-container" v-if="isComparing">
      <!-- 差异统计 -->
      <div class="diff-stats">
        <div class="stat-item added">
          <span class="stat-icon">+</span>
          <span class="stat-value">{{ addedCount }}</span>
          <span class="stat-label">新增内容</span>
        </div>
        <div class="stat-item removed">
          <span class="stat-icon">-</span>
          <span class="stat-value">{{ removedCount }}</span>
          <span class="stat-label">删除内容</span>
        </div>
        <div class="stat-item modified">
          <span class="stat-icon">~</span>
          <span class="stat-value">{{ modifiedCount }}</span>
          <span class="stat-label">修改内容</span>
        </div>
        <div class="stat-item unchanged">
          <span class="stat-icon">=</span>
          <span class="stat-value">{{ unchangedCount }}</span>
          <span class="stat-label">未变化</span>
        </div>
        <div class="stat-item similarity">
          <span class="stat-icon">%</span>
          <span class="stat-value">{{ similarityRate }}%</span>
          <span class="stat-label">相似度</span>
        </div>
      </div>

      <!-- 差异类型筛选 -->
      <div class="diff-filter">
        <label>显示差异类型：</label>
        <div class="filter-buttons">
          <button 
            class="filter-btn"
            :class="{ active: showAdded }"
            @click="showAdded = !showAdded"
          >
            <span class="dot added"></span>
            新增
          </button>
          <button 
            class="filter-btn"
            :class="{ active: showRemoved }"
            @click="showRemoved = !showRemoved"
          >
            <span class="dot removed"></span>
            删除
          </button>
          <button 
            class="filter-btn"
            :class="{ active: showModified }"
            @click="showModified = !showModified"
          >
            <span class="dot modified"></span>
            修改
          </button>
          <button 
            class="filter-btn"
            :class="{ active: showUnchanged }"
            @click="showUnchanged = !showUnchanged"
          >
            <span class="dot unchanged"></span>
            相同
          </button>
        </div>
      </div>

      <!-- 双栏对比视图 -->
      <div class="compare-panels">
        <div class="panel left-panel">
          <div class="panel-header">
            <span class="panel-title">{{ docA?.title || '原始文档' }}</span>
            <span class="panel-version">{{ docA?.version || '版本A' }}</span>
          </div>
          <div class="panel-content" ref="panelA">
            <div 
              v-for="(block, index) in filteredDiffBlocks" 
              :key="`a-${index}`"
              class="diff-block"
              :class="block.type"
            >
              <span class="block-marker" v-if="block.type === 'removed'">-</span>
              <span class="block-marker" v-else-if="block.type === 'added' && !block.contentA">+</span>
              <span class="block-marker" v-else-if="block.type === 'modified'">~</span>
              <span class="block-content" v-html="highlightDiff(block.contentA, block.type, 'a')"></span>
            </div>
          </div>
        </div>

        <div class="panel right-panel">
          <div class="panel-header">
            <span class="panel-title">{{ docB?.title || '对比文档' }}</span>
            <span class="panel-version">{{ docB?.version || '版本B' }}</span>
          </div>
          <div class="panel-content" ref="panelB">
            <div 
              v-for="(block, index) in filteredDiffBlocks" 
              :key="`b-${index}`"
              class="diff-block"
              :class="block.type"
            >
              <span class="block-marker" v-if="block.type === 'added'">+</span>
              <span class="block-marker" v-else-if="block.type === 'removed' && !block.contentB">-</span>
              <span class="block-marker" v-else-if="block.type === 'modified'">~</span>
              <span class="block-content" v-html="highlightDiff(block.contentB, block.type, 'b')"></span>
            </div>
          </div>
        </div>
      </div>

      <!-- 差异详情列表 -->
      <div class="diff-details">
        <div class="details-header">
          <h4>差异详情</h4>
          <span class="details-count">{{ diffBlocks.length }}处差异</span>
        </div>
        <div class="details-list">
          <div 
            v-for="(block, index) in diffBlocks.filter(b => b.type !== 'unchanged')" 
            :key="index"
            class="detail-item"
            :class="block.type"
            @click="scrollToBlock(index)"
          >
            <div class="detail-header">
              <span class="detail-type">{{ getDiffTypeText(block.type) }}</span>
              <span class="detail-line">第{{ block.lineNumber }}行</span>
            </div>
            <div class="detail-content">
              <div class="content-a" v-if="block.contentA">
                <span class="content-label">原文：</span>
                <span class="content-text">{{ block.contentA }}</span>
              </div>
              <div class="content-b" v-if="block.contentB">
                <span class="content-label">新文：</span>
                <span class="content-text">{{ block.contentB }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div class="empty-state" v-else>
      <div class="empty-icon">
        <CompareIcon />
      </div>
      <h4>选择文档开始对比</h4>
      <p>请从上方选择两个文档进行差异分析</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

// 图标组件
const CompareIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2l2-2h10l2 2h2"/></svg>`
}

const RefreshIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>`
}

const DownloadIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>`
}

const PlayIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"/></svg>`
}

// 状态
const selectedDocA = ref('')
const selectedDocB = ref('')
const isComparing = ref(false)
const showAdded = ref(true)
const showRemoved = ref(true)
const showModified = ref(true)
const showUnchanged = ref(true)
const panelA = ref(null)
const panelB = ref(null)

const docA = ref(null)
const docB = ref(null)
const diffBlocks = ref([])

// 可用文档列表
const availableDocs = ref([
  { id: 'doc1', title: '海南自贸港跨境资金管理办法', version: '2021版', content: '海南自由贸易港跨境资金管理办法\n\n第一章 总则\n\n第一条 为规范海南自由贸易港跨境资金流动管理，促进贸易投资自由化便利化，根据《海南自由贸易港法》等相关法律法规，制定本办法。\n\n第二条 本办法适用于在海南自由贸易港内开展的跨境资金流动活动。\n\n第三条 跨境资金流动应当遵循安全、高效、便捷的原则，确保资金流动的合法合规。\n\n第二章 账户管理\n\n第四条 企业可在海南自由贸易港开设自由贸易账户（FT账户），用于开展跨境资金业务。\n\n第五条 FT账户资金可自由兑换，不受外汇管制限制。\n\n第六条 企业应当建立健全的账户管理制度，确保账户资金安全。' },
  { id: 'doc2', title: '海南自贸港跨境资金管理办法', version: '2024修订版', content: '海南自由贸易港跨境资金管理办法\n\n第一章 总则\n\n第一条 为规范海南自由贸易港跨境资金流动管理，促进贸易投资自由化便利化，保障金融安全，根据《海南自由贸易港法》等相关法律法规，制定本办法。\n\n第二条 本办法适用于在海南自由贸易港内开展的跨境资金流动活动，包括但不限于跨境投资、跨境贸易、跨境融资等。\n\n第三条 跨境资金流动应当遵循安全、高效、便捷、透明的原则，确保资金流动的合法合规。\n\n第二章 账户管理\n\n第四条 企业可在海南自由贸易港开设自由贸易账户（FT账户），用于开展跨境资金业务。账户开设需向监管部门备案。\n\n第五条 FT账户资金可自由兑换，不受外汇管制限制。但大额资金流动需提前报告。\n\n第六条 企业应当建立健全的账户管理制度，确保账户资金安全。建立风险预警机制。\n\n第三章 风险管理\n\n第七条 企业应当建立跨境资金风险管理体系，包括风险评估、风险监控、风险应对等环节。\n\n第八条 监管部门有权对跨境资金流动进行监督检查，企业应当配合。' },
  { id: 'doc3', title: 'CBAM碳边境调节机制实施条例', version: '欧盟2023版', content: '碳边境调节机制（CBAM）实施条例\n\n第一条 本条例规定了碳边境调节机制的实施细则。\n\n第二条 CBAM适用于进口到欧盟的以下商品：钢铁、铝业、水泥、化肥、电力。\n\n第三条 进口商应当购买CBAM证书，证书价格基于欧盟碳排放交易体系（ETS）的碳价。\n\n第四条 进口商应当每季度报告进口商品的碳排放量。\n\n第五条 CBAM将于2026年正式实施，2023-2025年为过渡期。' },
  { id: 'doc4', title: 'CBAM碳边境调节机制实施条例', version: '2026正式版', content: '碳边境调节机制（CBAM）实施条例\n\n第一条 本条例规定了碳边境调节机制的实施细则，旨在防止碳泄漏。\n\n第二条 CBAM适用于进口到欧盟的以下商品：钢铁、铝业、水泥、化肥、电力、氢气。\n\n第三条 进口商应当购买CBAM证书，证书价格基于欧盟碳排放交易体系（ETS）的碳价，每周调整。\n\n第四条 进口商应当每季度报告进口商品的碳排放量，报告需经第三方认证。\n\n第五条 CBAM将于2026年正式实施，过渡期结束。\n\n第六条 未遵守本条例的进口商将面临罚款，罚款金额为未购买证书金额的三倍。' },
  { id: 'doc5', title: '矿业环保合规指南', version: 'v1.0', content: '矿业环保合规指南\n\n一、环境影响评估\n\n矿业项目开工前应当进行环境影响评估，评估内容包括：\n1. 生态环境影响\n2. 水资源影响\n3. 大气环境影响\n4. 固体废物处理\n\n二、环保设施建设\n\n矿业企业应当建设以下环保设施：\n1. 废水处理系统\n2. 废气处理设备\n3. 固废堆放场所\n\n三、环保监测\n\n企业应当定期进行环保监测，监测数据应当保存备查。' },
  { id: 'doc6', title: '矿业环保合规指南', version: 'v2.0', content: '矿业环保合规指南\n\n一、环境影响评估\n\n矿业项目开工前应当进行环境影响评估，评估内容包括：\n1. 生态环境影响\n2. 水资源影响\n3. 大气环境影响\n4. 固体废物处理\n5. 噪声影响\n6. 土壤影响\n\n二、环保设施建设\n\n矿业企业应当建设以下环保设施：\n1. 废水处理系统\n2. 废气处理设备\n3. 固废堆放场所\n4. 噪声隔离设施\n5. 生态修复设施\n\n三、环保监测\n\n企业应当定期进行环保监测，监测数据应当保存备查。\n监测频率：废水每月一次，废气每季度一次。\n\n四、碳排放管理\n\n企业应当建立碳排放管理体系，定期报告碳排放数据。' }
])

// 统计数据
const addedCount = computed(() => diffBlocks.value.filter(b => b.type === 'added').length)
const removedCount = computed(() => diffBlocks.value.filter(b => b.type === 'removed').length)
const modifiedCount = computed(() => diffBlocks.value.filter(b => b.type === 'modified').length)
const unchangedCount = computed(() => diffBlocks.value.filter(b => b.type === 'unchanged').length)

const similarityRate = computed(() => {
  const total = diffBlocks.value.length
  if (total === 0) return 100
  return Math.round((unchangedCount.value / total) * 100)
})

// 筛选后的差异块
const filteredDiffBlocks = computed(() => {
  return diffBlocks.value.filter(block => {
    if (block.type === 'added' && !showAdded.value) return false
    if (block.type === 'removed' && !showRemoved.value) return false
    if (block.type === 'modified' && !showModified.value) return false
    if (block.type === 'unchanged' && !showUnchanged.value) return false
    return true
  })
})

// 加载文档A
const loadDocA = () => {
  if (!selectedDocA.value) {
    docA.value = null
    return
  }
  docA.value = availableDocs.value.find(d => d.id === selectedDocA.value)
}

// 加载文档B
const loadDocB = () => {
  if (!selectedDocB.value) {
    docB.value = null
    return
  }
  docB.value = availableDocs.value.find(d => d.id === selectedDocB.value)
}

// 开始对比
const startCompare = () => {
  if (!docA.value || !docB.value) return
  
  isComparing.value = true
  diffBlocks.value = computeDiff(docA.value.content, docB.value.content)
}

// 计算差异（简化版diff算法）
const computeDiff = (textA, textB) => {
  const linesA = textA.split('\n')
  const linesB = textB.split('\n')
  const blocks = []
  
  // 使用最长公共子序列算法
  const lcs = findLCS(linesA, linesB)
  
  let i = 0, j = 0, k = 0
  
  while (i < linesA.length || j < linesB.length) {
    if (k < lcs.length && i < linesA.length && j < linesB.length && 
        linesA[i] === lcs[k] && linesB[j] === lcs[k]) {
      // 相同行
      blocks.push({
        type: 'unchanged',
        contentA: linesA[i],
        contentB: linesB[j],
        lineNumber: i + 1
      })
      i++
      j++
      k++
    } else if (i < linesA.length && (k >= lcs.length || linesA[i] !== lcs[k])) {
      // A中有但B中没有（删除）
      if (j < linesB.length && linesB[j] !== lcs[k]) {
        // B中也有新内容（修改）
        blocks.push({
          type: 'modified',
          contentA: linesA[i],
          contentB: linesB[j],
          lineNumber: i + 1
        })
        i++
        j++
      } else {
        blocks.push({
          type: 'removed',
          contentA: linesA[i],
          contentB: '',
          lineNumber: i + 1
        })
        i++
      }
    } else if (j < linesB.length && (k >= lcs.length || linesB[j] !== lcs[k])) {
      // B中有但A中没有（新增）
      blocks.push({
        type: 'added',
        contentA: '',
        contentB: linesB[j],
        lineNumber: j + 1
      })
      j++
    }
  }
  
  return blocks
}

// 查找最长公共子序列
const findLCS = (arrA, arrB) => {
  const m = arrA.length
  const n = arrB.length
  
  // 创建DP表
  const dp = Array(m + 1).fill(null).map(() => Array(n + 1).fill(0))
  
  // 填充DP表
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (arrA[i - 1] === arrB[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1])
      }
    }
  }
  
  // 回溯找出LCS
  const lcs = []
  let i = m, j = n
  while (i > 0 && j > 0) {
    if (arrA[i - 1] === arrB[j - 1]) {
      lcs.unshift(arrA[i - 1])
      i--
      j--
    } else if (dp[i - 1][j] > dp[i][j - 1]) {
      i--
    } else {
      j--
    }
  }
  
  return lcs
}

// 高亮差异内容
const highlightDiff = (content, type, side) => {
  if (!content) return ''
  
  // 根据差异类型添加高亮样式
  let highlighted = content
  
  // 处理修改类型的具体字符差异
  if (type === 'modified') {
    // 这里可以进一步细化字符级别的差异
    highlighted = `<span class="highlight-${type}">${content}</span>`
  }
  
  return highlighted
}

// 获取差异类型文本
const getDiffTypeText = (type) => {
  const texts = {
    added: '新增',
    removed: '删除',
    modified: '修改',
    unchanged: '相同'
  }
  return texts[type] || type
}

// 滚动到指定差异块
const scrollToBlock = (index) => {
  const blocks = document.querySelectorAll('.diff-block')
  if (blocks[index]) {
    blocks[index].scrollIntoView({ behavior: 'smooth', block: 'center' })
    blocks[index].classList.add('highlight-flash')
    setTimeout(() => {
      blocks[index].classList.remove('highlight-flash')
    }, 1000)
  }
}

// 清空对比
const clearCompare = () => {
  selectedDocA.value = ''
  selectedDocB.value = ''
  docA.value = null
  docB.value = null
  isComparing.value = false
  diffBlocks.value = []
}

// 导出报告
const exportReport = () => {
  if (!isComparing.value) return
  
  const report = {
    docA: docA.value?.title,
    docB: docB.value?.title,
    stats: {
      added: addedCount.value,
      removed: removedCount.value,
      modified: modifiedCount.value,
      unchanged: unchangedCount.value,
      similarity: similarityRate.value
    },
    diffs: diffBlocks.value.filter(b => b.type !== 'unchanged')
  }
  
  // 创建下载内容
  const content = JSON.stringify(report, null, 2)
  const blob = new Blob([content], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  
  // 创建下载链接
  const a = document.createElement('a')
  a.href = url
  a.download = `对比报告_${docA.value?.title}_vs_${docB.value?.title}.json`
  a.click()
  
  URL.revokeObjectURL(url)
}
</script>

<style scoped>
.document-compare-card {
  background: rgba(26, 24, 20, 0.85);
  border-radius: var(--radius-xl);
  border: 1px solid rgba(198, 93, 59, 0.2);
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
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

/* 文档选择器 */
.document-selector {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4);
  background: rgba(26, 24, 20, 0.5);
  border-radius: var(--radius-lg);
}

.selector-item {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  flex: 1;
}

.selector-item label {
  font-size: var(--text-xs);
  font-weight: 600;
  color: rgba(255, 255, 255, 0.6);
  text-transform: uppercase;
}

.doc-select {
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

/* 差异统计 */
.diff-stats {
  display: flex;
  gap: var(--space-4);
  padding: var(--space-3);
  background: rgba(26, 24, 20, 0.5);
  border-radius: var(--radius-lg);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  background: rgba(255, 255, 255, 0.03);
}

.stat-item.added { background: rgba(90, 138, 107, 0.15); }
.stat-item.removed { background: rgba(179, 58, 58, 0.15); }
.stat-item.modified { background: rgba(198, 139, 57, 0.15); }
.stat-item.unchanged { background: rgba(255, 255, 255, 0.05); }
.stat-item.similarity { background: rgba(198, 93, 59, 0.15); }

.stat-icon {
  font-size: var(--text-lg);
  font-weight: 700;
}

.stat-item.added .stat-icon { color: #93d0bd; }
.stat-item.removed .stat-icon { color: #f0a08d; }
.stat-item.modified .stat-icon { color: #f0d4a0; }
.stat-item.unchanged .stat-icon { color: rgba(255, 255, 255, 0.5); }
.stat-item.similarity .stat-icon { color: #C65D3B; }

.stat-value {
  font-size: var(--text-lg);
  font-weight: 700;
  color: #FAF8F5;
}

.stat-label {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.6);
}

/* 差异筛选 */
.diff-filter {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
}

.diff-filter label {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.6);
}

.filter-buttons {
  display: flex;
  gap: var(--space-2);
}

.filter-btn {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-3);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-md);
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  transition: all 0.2s;
}

.filter-btn.active {
  background: rgba(198, 93, 59, 0.15);
  border-color: rgba(198, 93, 59, 0.3);
  color: #FAF8F5;
}

.filter-btn .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.filter-btn .dot.added { background: #93d0bd; }
.filter-btn .dot.removed { background: #f0a08d; }
.filter-btn .dot.modified { background: #f0d4a0; }
.filter-btn .dot.unchanged { background: rgba(255, 255, 255, 0.3); }

/* 对比面板 */
.compare-panels {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-4);
  height: 400px;
}

.panel {
  display: flex;
  flex-direction: column;
  background: rgba(13, 12, 10, 0.5);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-3);
  background: rgba(26, 24, 20, 0.8);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.panel-title {
  font-size: var(--text-sm);
  font-weight: 600;
  color: #FAF8F5;
}

.panel-version {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
  padding: 2px 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-sm);
}

.panel-content {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-3);
}

/* 差异块 */
.diff-block {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  padding: var(--space-2);
  border-radius: var(--radius-md);
  margin-bottom: var(--space-1);
  transition: background 0.2s;
}

.diff-block.unchanged {
  background: transparent;
}

.diff-block.added {
  background: rgba(90, 138, 107, 0.15);
  border-left: 3px solid #93d0bd;
}

.diff-block.removed {
  background: rgba(179, 58, 58, 0.15);
  border-left: 3px solid #f0a08d;
}

.diff-block.modified {
  background: rgba(198, 139, 57, 0.15);
  border-left: 3px solid #f0d4a0;
}

.diff-block.highlight-flash {
  animation: flash 0.5s ease-out;
}

@keyframes flash {
  0%, 100% { background: inherit; }
  50% { background: rgba(198, 93, 59, 0.3); }
}

.block-marker {
  font-size: var(--text-sm);
  font-weight: 700;
  width: 16px;
  flex-shrink: 0;
}

.diff-block.added .block-marker { color: #93d0bd; }
.diff-block.removed .block-marker { color: #f0a08d; }
.diff-block.modified .block-marker { color: #f0d4a0; }

.block-content {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.5;
  word-break: break-all;
}

.block-content :deep(.highlight-modified) {
  background: rgba(198, 139, 57, 0.3);
  padding: 1px 2px;
  border-radius: 2px;
}

/* 差异详情 */
.diff-details {
  background: rgba(26, 24, 20, 0.5);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
}

.details-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-3);
}

.details-header h4 {
  font-size: var(--text-sm);
  font-weight: 600;
  color: #FAF8F5;
}

.details-count {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
}

.details-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  max-height: 200px;
  overflow-y: auto;
}

.detail-item {
  padding: var(--space-3);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.2s;
}

.detail-item.added { background: rgba(90, 138, 107, 0.1); }
.detail-item.removed { background: rgba(179, 58, 58, 0.1); }
.detail-item.modified { background: rgba(198, 139, 57, 0.1); }

.detail-item:hover {
  background: rgba(198, 93, 59, 0.15);
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-2);
}

.detail-type {
  font-size: var(--text-xs);
  font-weight: 600;
  padding: 2px 8px;
  border-radius: var(--radius-sm);
}

.detail-item.added .detail-type { background: rgba(90, 138, 107, 0.2); color: #93d0bd; }
.detail-item.removed .detail-type { background: rgba(179, 58, 58, 0.2); color: #f0a08d; }
.detail-item.modified .detail-type { background: rgba(198, 139, 57, 0.2); color: #f0d4a0; }

.detail-line {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
}

.detail-content {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.content-a,
.content-b {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
}

.content-label {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
  min-width: 40px;
}

.content-text {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.8);
  word-break: break-all;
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
  width: 64px;
  height: 64px;
  color: rgba(198, 93, 59, 0.3);
  margin-bottom: var(--space-4);
}

.empty-state h4 {
  font-size: var(--text-lg);
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: var(--space-2);
}

.empty-state p {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.5);
}

/* 响应式 */
@media (max-width: 768px) {
  .document-selector {
    flex-direction: column;
  }
  
  .compare-panels {
    grid-template-columns: 1fr;
    height: 300px;
  }
  
  .diff-stats {
    flex-wrap: wrap;
  }
}
</style>