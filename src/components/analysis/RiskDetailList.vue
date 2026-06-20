<template>
  <div class="risk-detail-card">
    <div class="card-header">
      <div class="header-left">
        <h3>
          <ListIcon />
          风险详情列表
        </h3>
        <p>高风险事项及应对建议</p>
      </div>
      <div class="filter-tabs">
        <button 
          v-for="tab in filterTabs" 
          :key="tab.value"
          class="filter-tab"
          :class="{ 'is-active': activeFilter === tab.value }"
          @click="activeFilter = tab.value"
        >
          {{ tab.label }}
          <span class="tab-count">{{ getFilterCount(tab.value) }}</span>
        </button>
      </div>
    </div>

    <!-- 高级筛选 -->
    <div class="advanced-filters">
      <div class="filter-row">
        <div class="filter-group">
          <label class="filter-label">风险类型</label>
          <select v-model="selectedCategory" class="filter-select">
            <option value="all">全部类型</option>
            <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
          </select>
        </div>
        <div class="filter-group">
          <label class="filter-label">地区</label>
          <select v-model="selectedRegion" class="filter-select">
            <option value="all">全部地区</option>
            <option v-for="region in regions" :key="region" :value="region">{{ region }}</option>
          </select>
        </div>
        <div class="filter-group">
          <label class="filter-label">优先级</label>
          <select v-model="selectedPriority" class="filter-select">
            <option value="all">全部优先级</option>
            <option value="urgent">紧急</option>
            <option value="normal">常规</option>
            <option value="monitor">监控</option>
          </select>
        </div>
        <button class="filter-reset" @click="resetFilters">
          <RefreshIcon />
          重置筛选
        </button>
      </div>
    </div>

    <!-- 统计摘要 -->
    <div class="stats-bar">
      <div class="stat-item">
        <span class="stat-value">{{ filteredRisks.length }}</span>
        <span class="stat-label">风险事项</span>
      </div>
      <div class="stat-divider"></div>
      <div class="stat-item">
        <span class="stat-value high">{{ highRiskCount }}</span>
        <span class="stat-label">高风险</span>
      </div>
      <div class="stat-item">
        <span class="stat-value medium">{{ mediumRiskCount }}</span>
        <span class="stat-label">中风险</span>
      </div>
      <div class="stat-item">
        <span class="stat-value low">{{ lowRiskCount }}</span>
        <span class="stat-label">低风险</span>
      </div>
    </div>
    
    <div class="risk-list">
      <div 
        v-for="risk in filteredRisks" 
        :key="risk.id"
        class="risk-item"
        :class="[risk.level, { 'is-expanded': expandedRisks.includes(risk.id) }]"
      >
        <div class="risk-header" @click="toggleExpand(risk.id)">
          <div class="risk-icon" :class="risk.level">
            <component :is="getRiskIcon(risk.level)" />
          </div>
          <div class="risk-info">
            <div class="risk-title-row">
              <h4 class="risk-title">{{ risk.title }}</h4>
              <span class="risk-tag">{{ risk.category }}</span>
              <span class="priority-badge" :class="risk.priority">
                {{ getPriorityText(risk.priority) }}
              </span>
            </div>
            <div class="risk-meta">
              <span class="meta-item">
                <GlobeIcon />
                {{ risk.region }}
              </span>
              <span class="meta-item">
                <ClockIcon />
                {{ risk.updatedAt }}
              </span>
              <span class="meta-item">
                <AlertIcon />
                {{ risk.probability }}%概率
              </span>
              <span class="meta-item">
                <TrendingIcon />
                {{ risk.trend }}
              </span>
            </div>
          </div>
          <div class="risk-indicators">
            <div class="probability-bar">
              <div class="probability-fill" :style="{ width: risk.probability + '%' }"></div>
            </div>
            <button class="expand-btn">
              <component :is="expandedRisks.includes(risk.id) ? ChevronUpIcon : ChevronDownIcon" />
            </button>
          </div>
        </div>
        
        <div v-if="expandedRisks.includes(risk.id)" class="risk-detail">
          <div class="detail-header">
            <div class="risk-score">
              <div class="score-ring" :class="risk.level">
                <span class="score-value">{{ risk.riskScore }}</span>
                <span class="score-label">风险评分</span>
              </div>
            </div>
            <div class="risk-metrics-row">
              <div class="metric-box">
                <span class="metric-icon probability"></span>
                <span class="metric-num">{{ risk.probability }}%</span>
                <span class="metric-text">发生概率</span>
              </div>
              <div class="metric-box">
                <span class="metric-icon impact"></span>
                <span class="metric-num">{{ risk.impact }}</span>
                <span class="metric-text">影响程度</span>
              </div>
              <div class="metric-box">
                <span class="metric-icon timeline"></span>
                <span class="metric-num">{{ risk.timeline }}</span>
                <span class="metric-text">时间窗口</span>
              </div>
              <div class="metric-box">
                <span class="metric-icon severity"></span>
                <span class="metric-num">{{ risk.severity }}</span>
                <span class="metric-text">严重程度</span>
              </div>
            </div>
          </div>

          <div class="detail-content">
            <div class="detail-section">
              <h5>
                <FileTextIcon />
                风险描述
              </h5>
              <p>{{ risk.description }}</p>
            </div>
            
            <div class="detail-section">
              <h5>
                <AlertTriangleIcon />
                潜在后果
              </h5>
              <div class="consequence-grid">
                <div 
                  v-for="(consequence, index) in risk.consequences" 
                  :key="index"
                  class="consequence-card"
                >
                  <AlertCircleIcon />
                  <span>{{ consequence }}</span>
                </div>
              </div>
            </div>
            
            <div class="detail-section">
              <h5>
                <LightbulbIcon />
                应对建议
              </h5>
              <div class="suggestion-grid">
                <div 
                  v-for="(suggestion, index) in risk.suggestions" 
                  :key="index"
                  class="suggestion-card"
                  :class="{ 'is-completed': risk.completedSuggestions?.includes(index) }"
                >
                  <div class="suggestion-checkbox">
                    <CheckCircleIcon v-if="risk.completedSuggestions?.includes(index)" />
                    <CircleIcon v-else />
                  </div>
                  <span>{{ suggestion }}</span>
                </div>
              </div>
            </div>
            
            <div class="detail-section">
              <h5>
                <UsersIcon />
                责任部门
              </h5>
              <div class="departments">
                <span 
                  v-for="dept in risk.departments" 
                  :key="dept"
                  class="dept-tag"
                >
                  {{ dept }}
                </span>
              </div>
            </div>
            
            <div class="detail-section">
              <h5>
                <LinkIcon />
                关联文献
              </h5>
              <div class="related-docs">
                <div 
                  v-for="doc in risk.relatedDocs" 
                  :key="doc.id"
                  class="doc-card"
                >
                  <FileIcon />
                  <div class="doc-info">
                    <span class="doc-title">{{ doc.title }}</span>
                    <span class="doc-source">{{ doc.source }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="detail-footer">
            <button class="action-btn primary">
              <EditIcon />
              编辑
            </button>
            <button class="action-btn secondary">
              <BellIcon />
              设置提醒
            </button>
            <button class="action-btn secondary">
              <ShareIcon />
              分享
            </button>
            <button class="action-btn danger">
              <ArchiveIcon />
              归档
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="filteredRisks.length === 0" class="empty-state">
      <SearchXIcon />
      <p>未找到符合条件的风险事项</p>
      <button class="btn btn-secondary" @click="resetFilters">
        清除筛选条件
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const ListIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`
}

const AlertTriangleIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`
}

const AlertCircleIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>`
}

const CheckCircleIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>`
}

const CircleIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/></svg>`
}

const GlobeIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M22 12a14.5 14.5 0 0 1 0 20 14.5 14.5 0 0 1 0-20"/></svg>`
}

const ClockIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`
}

const AlertIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`
}

const TrendingIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/></svg>`
}

const ChevronDownIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`
}

const ChevronUpIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>`
}

const FileTextIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>`
}

const LightbulbIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22c5.523 0 10-4.477 10-10V5c0-1.105-.895-2-2-2h-1.343c.532-.948.843-2.005.843-3.2 0-2.21-1.79-4-4-4-1.411 0-2.65.81-3.342 2-.691-1.19-1.931-2-3.342-2-2.21 0-4 1.79-4 4 0 1.195.311 2.252.843 3.2H6c-1.105 0-2 .895-2 2v7c0 5.523 4.477 10 10 10z"/></svg>`
}

const UsersIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`
}

const LinkIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`
}

const FileIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>`
}

const EditIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>`
}

const BellIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`
}

const ShareIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 16.5a3.5 3.5 0 0 0-2.5-5.5 4 4 0 0 0-8 0 3.5 3.5 0 0 0-2.5 5.5"/><path d="M16 16.5V14a6 6 0 0 0-12 0v2.5"/></svg>`
}

const ArchiveIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="10" x="3" y="4" rx="2"/><path d="M3 14h18"/><path d="M8 20h8"/><path d="M10 14v6"/><path d="M14 14v6"/></svg>`
}

const RefreshIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>`
}

const SearchXIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/><path d="M11 7v4h4"/></svg>`
}

const activeFilter = ref('all')
const selectedCategory = ref('all')
const selectedRegion = ref('all')
const selectedPriority = ref('all')
const expandedRisks = ref([])

const risks = ref([
  {
    id: 1,
    title: '秘鲁矿业政策重大调整',
    category: '政策合规',
    region: '秘鲁',
    level: 'critical',
    priority: 'urgent',
    probability: 85,
    impact: '极高',
    riskScore: 88,
    timeline: '30天',
    severity: '极高',
    trend: '↑ 上升',
    updatedAt: '2024-01-15',
    description: '秘鲁政府宣布修订矿业法，大幅提高矿区使用费至12%，并要求外资企业必须与当地企业合作经营。新法规将于2024年3月正式生效。',
    consequences: [
      '直接增加矿业运营成本约15-20%',
      '现有投资协议可能面临重新谈判',
      '项目审批流程变长，时间成本增加',
      '可能触发投资者-国家争端解决机制'
    ],
    suggestions: [
      '立即审查现有合同条款，评估影响',
      '与当地合作伙伴协商应对策略',
      '关注政策执行细则的出台',
      '考虑购买政治风险保险'
    ],
    departments: ['法律合规部', '战略投资部', '海外运营部'],
    relatedDocs: [
      { id: 1, title: '秘鲁新矿业法草案', source: '秘鲁矿业部' },
      { id: 2, title: '国际投资争端解决指南', source: '国际法研究所' }
    ]
  },
  {
    id: 2,
    title: '刚果(金)地缘政治风险升级',
    category: '地缘政治',
    region: '刚果(金)',
    level: 'critical',
    priority: 'urgent',
    probability: 80,
    impact: '极高',
    riskScore: 85,
    timeline: '立即',
    severity: '极高',
    trend: '→ 稳定',
    updatedAt: '2024-01-12',
    description: '刚果(金)东部地区武装冲突持续升级，已有多家矿业公司暂停运营。联合国维和部队已加强部署，但安全形势依然严峻。',
    consequences: [
      '人员安全面临直接威胁',
      '生产设施可能遭到破坏',
      '供应链中断风险加剧',
      '保险费用大幅上升'
    ],
    suggestions: [
      '评估员工安全撤离方案',
      '购买战争风险保险',
      '与当地社区建立沟通渠道',
      '制定应急响应计划'
    ],
    departments: ['安全管理部', '海外运营部', '风险管理部'],
    relatedDocs: [
      { id: 3, title: '刚果(金)安全形势报告', source: '联合国' },
      { id: 4, title: '政治风险评估指南', source: '世界银行' }
    ]
  },
  {
    id: 3,
    title: '智利劳工法规改革',
    category: '劳动合规',
    region: '智利',
    level: 'high',
    priority: 'normal',
    probability: 75,
    impact: '高',
    riskScore: 72,
    timeline: '60天',
    severity: '高',
    trend: '↑ 上升',
    updatedAt: '2024-01-10',
    description: '智利国会通过新劳工法，规定矿业工人最低工资提高30%，并缩短工作时间。新法规将显著增加劳动力成本。',
    consequences: [
      '劳动力成本大幅上升',
      '可能引发劳资纠纷',
      '项目盈利能力下降',
      '需要重新评估投资回报'
    ],
    suggestions: [
      '重新测算项目成本',
      '与工会进行建设性谈判',
      '提高生产效率抵消成本',
      '考虑自动化替代方案'
    ],
    departments: ['人力资源部', '海外运营部', '财务部'],
    relatedDocs: [
      { id: 5, title: '智利新劳工法全文', source: '智利劳动部' },
      { id: 6, title: '跨境用工合规指南', source: '国际劳工组织' }
    ]
  },
  {
    id: 4,
    title: '印尼镍矿出口限制',
    category: '贸易合规',
    region: '印尼',
    level: 'high',
    priority: 'normal',
    probability: 70,
    impact: '高',
    riskScore: 70,
    timeline: '45天',
    severity: '高',
    trend: '↓ 下降',
    updatedAt: '2024-01-08',
    description: '印尼政府宣布将进一步限制镍矿原矿出口，鼓励在本地进行深加工。这将影响全球镍供应格局。',
    consequences: [
      '原料供应渠道受阻',
      '镍价波动风险增加',
      '供应链重构成本上升',
      '可能引发国际贸易争端'
    ],
    suggestions: [
      '建立多元化原料供应渠道',
      '评估在印尼本地建厂的可行性',
      '关注国际仲裁进展',
      '加强库存管理'
    ],
    departments: ['供应链部', '采购部', '国际贸易部'],
    relatedDocs: [
      { id: 7, title: '印尼矿产出口政策', source: '印尼贸易部' },
      { id: 8, title: '全球镍市场分析', source: '世界金属统计局' }
    ]
  },
  {
    id: 5,
    title: '澳大利亚环保审批收紧',
    category: '环境合规',
    region: '澳大利亚',
    level: 'high',
    priority: 'monitor',
    probability: 65,
    impact: '高',
    riskScore: 65,
    timeline: '90天',
    severity: '高',
    trend: '↑ 上升',
    updatedAt: '2024-01-05',
    description: '澳大利亚联邦政府加强矿业项目环保审批，要求更严格的环境影响评估，特别是水资源和生物多样性保护方面。',
    consequences: [
      '项目审批周期延长',
      '环保合规成本增加',
      '项目可能被要求进行重大设计变更',
      '公众反对声浪可能加剧'
    ],
    suggestions: [
      '提前进行详细的环境评估',
      '建立社区沟通机制',
      '采用更环保的开采技术',
      '预留充足的审批时间'
    ],
    departments: ['环境管理部', '项目开发部', '合规部'],
    relatedDocs: [
      { id: 9, title: '澳大利亚环保法规', source: '澳大利亚环境部' },
      { id: 10, title: '环境影响评估指南', source: '世界自然保护联盟' }
    ]
  },
  {
    id: 6,
    title: '赞比亚税务政策调整',
    category: '税务合规',
    region: '赞比亚',
    level: 'high',
    priority: 'normal',
    probability: 60,
    impact: '高',
    riskScore: 63,
    timeline: '60天',
    severity: '高',
    trend: '↑ 上升',
    updatedAt: '2024-01-03',
    description: '赞比亚政府宣布提高矿业企业所得税税率至35%，并引入新的暴利税条款。这是继2023年之后的又一次重大税务调整。',
    consequences: [
      '税后利润大幅减少',
      '投资吸引力下降',
      '可能引发撤资潮',
      '需要重新协商税收协定'
    ],
    suggestions: [
      '进行税务规划优化',
      '评估投资重新配置方案',
      '与政府进行税收协商',
      '关注区域税收竞争态势'
    ],
    departments: ['财务部', '税务筹划部', '海外运营部'],
    relatedDocs: [
      { id: 11, title: '赞比亚新税法', source: '赞比亚财政部' },
      { id: 12, title: '跨境税务筹划指南', source: 'OECD' }
    ]
  },
  {
    id: 7,
    title: '菲律宾矿业许可证延期问题',
    category: '许可合规',
    region: '菲律宾',
    level: 'medium',
    priority: 'monitor',
    probability: 50,
    impact: '中',
    riskScore: 52,
    timeline: '120天',
    severity: '中',
    trend: '→ 稳定',
    updatedAt: '2024-01-02',
    description: '菲律宾政府对矿业许可证延期采取更严格的审查态度，多家矿业公司面临许可证到期问题。环保部门要求企业提交更详细的环境治理方案。',
    consequences: [
      '生产中断风险',
      '投资不确定性增加',
      '需要投入更多环保资金',
      '社区关系管理难度加大'
    ],
    suggestions: [
      '提前准备许可证延期申请',
      '加强环境治理投入',
      '建立与政府的常态化沟通',
      '制定应急生产计划'
    ],
    departments: ['项目开发部', '合规部', '环境管理部'],
    relatedDocs: [
      { id: 13, title: '菲律宾矿业许可政策', source: '菲律宾环境部' },
      { id: 14, title: '矿业许可证管理指南', source: '国际矿业协会' }
    ]
  },
  {
    id: 8,
    title: '蒙古国矿权纠纷风险',
    category: '法律合规',
    region: '蒙古国',
    level: 'medium',
    priority: 'monitor',
    probability: 45,
    impact: '中',
    riskScore: 48,
    timeline: '180天',
    severity: '中',
    trend: '→ 稳定',
    updatedAt: '2023-12-28',
    description: '蒙古国多家矿业项目面临矿权纠纷，部分项目被法院裁定暂停运营。政府正在修订矿业法以解决历史遗留问题。',
    consequences: [
      '项目暂停运营风险',
      '法律诉讼成本增加',
      '投资信心受挫',
      '可能需要重新谈判矿权'
    ],
    suggestions: [
      '审查矿权文件合法性',
      '建立法律风险预警机制',
      '参与行业协会游说',
      '多元化投资分散风险'
    ],
    departments: ['法律合规部', '战略投资部', '风险管理部'],
    relatedDocs: [
      { id: 15, title: '蒙古国矿业法修订草案', source: '蒙古国矿业部' },
      { id: 16, title: '矿权纠纷解决指南', source: '国际商会' }
    ]
  },
  {
    id: 9,
    title: '欧盟CBAM碳边境调节机制',
    category: '环保与碳排放',
    region: '欧洲',
    level: 'medium',
    priority: 'normal',
    probability: 55,
    impact: '中',
    riskScore: 55,
    timeline: '180天',
    severity: '中',
    trend: '↑ 上升',
    updatedAt: '2024-01-18',
    description: '欧盟碳边境调节机制(CBAM)正式实施，要求进口商报告嵌入碳排放，对高碳产品征收碳关税。',
    consequences: [
      '出口成本增加',
      '需要建立碳排放核算体系',
      '面临绿色贸易壁垒',
      '客户要求提高'
    ],
    suggestions: [
      '建立碳足迹核算体系',
      '优化生产工艺降低排放',
      '关注CBAM最新进展',
      '开发低碳产品'
    ],
    departments: ['环境管理部', '国际贸易部', '研发部'],
    relatedDocs: [
      { id: 17, title: '欧盟CBAM法规', source: '欧盟委员会' },
      { id: 18, title: '碳边境调节机制指南', source: '欧洲环境署' }
    ]
  },
  {
    id: 10,
    title: '美国UFLPA强迫劳动法案',
    category: '劳工与人权',
    region: '北美',
    level: 'high',
    priority: 'normal',
    probability: 65,
    impact: '高',
    riskScore: 68,
    timeline: '90天',
    severity: '高',
    trend: '→ 稳定',
    updatedAt: '2024-01-20',
    description: '美国海关加强UFLPA执法，要求进口商提供供应链追溯证据，证明产品不含强迫劳动。',
    consequences: [
      '货物被扣留风险',
      '客户订单流失',
      '供应链追溯成本增加',
      '声誉风险'
    ],
    suggestions: [
      '建立供应链追溯体系',
      '审查供应商合规性',
      '准备尽职调查资料',
      '多元化市场布局'
    ],
    departments: ['供应链部', '合规部', '国际贸易部'],
    relatedDocs: [
      { id: 19, title: 'UFLPA实施细则', source: '美国海关' },
      { id: 20, title: '强迫劳动合规指南', source: '国际劳工组织' }
    ]
  }
])

const filterTabs = [
  { label: '全部', value: 'all' },
  { label: '极高风险', value: 'critical' },
  { label: '高风险', value: 'high' },
  { label: '中风险', value: 'medium' }
]

const categories = computed(() => {
  return [...new Set(risks.value.map(r => r.category))]
})

const regions = computed(() => {
  return [...new Set(risks.value.map(r => r.region))]
})

const filteredRisks = computed(() => {
  return risks.value.filter(risk => {
    if (activeFilter.value !== 'all' && risk.level !== activeFilter.value) return false
    if (selectedCategory.value !== 'all' && risk.category !== selectedCategory.value) return false
    if (selectedRegion.value !== 'all' && risk.region !== selectedRegion.value) return false
    if (selectedPriority.value !== 'all' && risk.priority !== selectedPriority.value) return false
    return true
  })
})

const highRiskCount = computed(() => risks.value.filter(r => r.level === 'critical' || r.level === 'high').length)
const mediumRiskCount = computed(() => risks.value.filter(r => r.level === 'medium').length)
const lowRiskCount = computed(() => risks.value.filter(r => r.level === 'low').length)

const getFilterCount = (value) => {
  if (value === 'all') return risks.value.length
  return risks.value.filter(r => r.level === value).length
}

const getRiskIcon = (level) => {
  const icons = {
    critical: AlertTriangleIcon,
    high: AlertTriangleIcon,
    medium: AlertCircleIcon,
    low: CheckCircleIcon
  }
  return icons[level] || AlertCircleIcon
}

const getPriorityText = (priority) => {
  const texts = {
    urgent: '紧急',
    normal: '常规',
    monitor: '监控'
  }
  return texts[priority] || priority
}

const toggleExpand = (id) => {
  const index = expandedRisks.value.indexOf(id)
  if (index === -1) {
    expandedRisks.value.push(id)
  } else {
    expandedRisks.value.splice(index, 1)
  }
}

const resetFilters = () => {
  activeFilter.value = 'all'
  selectedCategory.value = 'all'
  selectedRegion.value = 'all'
  selectedPriority.value = 'all'
}
</script>

<style scoped>
.risk-detail-card {
  background: rgba(26, 24, 20, 0.85);
  border-radius: var(--radius-xl);
  padding: var(--space-6);
  border: 1px solid rgba(198, 93, 59, 0.2);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--space-4);
  flex-wrap: wrap;
  gap: var(--space-4);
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

.header-left p {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.6);
}

.filter-tabs {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.filter-tab {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-full);
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.7);
  font-size: var(--text-xs);
  border: none;
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-out-expo);
}

.filter-tab:hover {
  background: rgba(255, 255, 255, 0.1);
}

.filter-tab.is-active {
  background: var(--color-accent-primary);
  color: #fff;
}

.tab-count {
  background: rgba(255, 255, 255, 0.2);
  padding: 2px 6px;
  border-radius: var(--radius-full);
  font-size: 10px;
}

/* 高级筛选 */
.advanced-filters {
  background: rgba(255, 255, 255, 0.03);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  margin-bottom: var(--space-4);
}

.filter-row {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.filter-label {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
}

.filter-select {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-md);
  padding: var(--space-2) var(--space-3);
  color: #fff;
  font-size: var(--text-sm);
  cursor: pointer;
  min-width: 140px;
}

.filter-select:focus {
  outline: none;
  border-color: var(--color-accent-primary);
}

.filter-reset {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-2) var(--space-4);
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--radius-md);
  color: rgba(255, 255, 255, 0.8);
  font-size: var(--text-sm);
  cursor: pointer;
  transition: all var(--duration-fast);
}

.filter-reset:hover {
  background: rgba(255, 255, 255, 0.15);
}

/* 统计栏 */
.stats-bar {
  display: flex;
  align-items: center;
  gap: var(--space-6);
  padding: var(--space-4);
  background: rgba(255, 255, 255, 0.03);
  border-radius: var(--radius-lg);
  margin-bottom: var(--space-4);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.stat-value {
  font-size: var(--text-2xl);
  font-weight: 700;
  color: #fff;
}

.stat-value.high { color: #f0a08d; }
.stat-value.medium { color: #f0d4a0; }
.stat-value.low { color: #93d0bd; }

.stat-label {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
}

.stat-divider {
  width: 1px;
  height: 40px;
  background: rgba(255, 255, 255, 0.1);
}

/* 风险列表 */
.risk-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.risk-item {
  background: rgba(255, 255, 255, 0.03);
  border-radius: var(--radius-lg);
  overflow: hidden;
  border-left: 4px solid transparent;
  transition: all var(--duration-fast) var(--ease-out-expo);
}

.risk-item:hover {
  background: rgba(255, 255, 255, 0.05);
}

.risk-item.critical { border-left-color: #B33A3A; }
.risk-item.high { border-left-color: #C65D3B; }
.risk-item.medium { border-left-color: #C68B39; }
.risk-item.low { border-left-color: #5A8A6B; }

.risk-item.is-expanded {
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

/* 风险头部 */
.risk-header {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4);
  cursor: pointer;
}

.risk-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.risk-icon.critical { background: rgba(179, 58, 58, 0.2); color: #f0a08d; }
.risk-icon.high { background: rgba(198, 93, 59, 0.2); color: #f5b09e; }
.risk-icon.medium { background: rgba(198, 139, 57, 0.2); color: #f0d4a0; }
.risk-icon.low { background: rgba(90, 138, 107, 0.2); color: #93d0bd; }

.risk-info {
  flex: 1;
  min-width: 0;
}

.risk-title-row {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-wrap: wrap;
  margin-bottom: var(--space-1);
}

.risk-title {
  font-size: var(--text-base);
  font-weight: 600;
  color: #fff;
}

.risk-tag {
  font-size: var(--text-xs);
  padding: 2px 8px;
  border-radius: var(--radius-full);
  background: rgba(198, 93, 59, 0.2);
  color: #f5b09e;
}

.priority-badge {
  font-size: var(--text-xs);
  padding: 2px 8px;
  border-radius: var(--radius-full);
  font-weight: 600;
}

.priority-badge.urgent { background: rgba(179, 58, 58, 0.3); color: #f0a08d; }
.priority-badge.normal { background: rgba(198, 139, 57, 0.3); color: #f0d4a0; }
.priority-badge.monitor { background: rgba(90, 138, 107, 0.3); color: #93d0bd; }

.risk-meta {
  display: flex;
  gap: var(--space-4);
  flex-wrap: wrap;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
}

.risk-indicators {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--space-2);
}

.probability-bar {
  width: 80px;
  height: 6px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.probability-fill {
  height: 100%;
  background: linear-gradient(90deg, #B33A3A, #C68B39);
  border-radius: var(--radius-full);
  transition: width var(--duration-normal);
}

.expand-btn {
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  padding: var(--space-2);
  border-radius: var(--radius-md);
  transition: all var(--duration-fast);
}

.expand-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}

/* 风险详情 */
.risk-detail {
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  animation: slideDown var(--duration-normal) var(--ease-out-expo);
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 详情头部 */
.detail-header {
  display: flex;
  gap: var(--space-6);
  padding: var(--space-5);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  flex-wrap: wrap;
}

.risk-score {
  flex-shrink: 0;
}

.score-ring {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 4px solid;
}

.score-ring.critical { border-color: rgba(179, 58, 58, 0.3); }
.score-ring.high { border-color: rgba(198, 93, 59, 0.3); }
.score-ring.medium { border-color: rgba(198, 139, 57, 0.3); }
.score-ring.low { border-color: rgba(90, 138, 107, 0.3); }

.score-value {
  font-size: var(--text-2xl);
  font-weight: 700;
  color: #fff;
}

.score-ring.critical .score-value { color: #f0a08d; }
.score-ring.high .score-value { color: #f5b09e; }
.score-ring.medium .score-value { color: #f0d4a0; }
.score-ring.low .score-value { color: #93d0bd; }

.score-label {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.5);
}

.risk-metrics-row {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-4);
}

.metric-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: var(--space-3);
  background: rgba(255, 255, 255, 0.03);
  border-radius: var(--radius-lg);
}

.metric-icon {
  width: 24px;
  height: 24px;
  border-radius: 50%;
}

.metric-icon.probability { background: rgba(179, 58, 58, 0.2); }
.metric-icon.impact { background: rgba(198, 139, 57, 0.2); }
.metric-icon.timeline { background: rgba(90, 138, 107, 0.2); }
.metric-icon.severity { background: rgba(139, 105, 20, 0.2); }

.metric-num {
  font-size: var(--text-lg);
  font-weight: 700;
  color: #fff;
}

.metric-text {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
}

/* 详情内容 */
.detail-content {
  padding: var(--space-5);
}

.detail-section {
  margin-bottom: var(--space-5);
}

.detail-section:last-of-type {
  margin-bottom: 0;
}

.detail-section h5 {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: var(--space-3);
}

.detail-section p {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.6;
}

/* 后果网格 */
.consequence-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-3);
}

.consequence-card {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  padding: var(--space-3);
  background: rgba(179, 58, 58, 0.1);
  border-radius: var(--radius-lg);
  color: #f0a08d;
  font-size: var(--text-sm);
}

/* 建议网格 */
.suggestion-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-3);
}

.suggestion-card {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  padding: var(--space-3);
  background: rgba(90, 138, 107, 0.1);
  border-radius: var(--radius-lg);
  color: #93d0bd;
  font-size: var(--text-sm);
}

.suggestion-card.is-completed {
  opacity: 0.6;
  text-decoration: line-through;
}

.suggestion-checkbox {
  flex-shrink: 0;
}

/* 部门标签 */
.departments {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.dept-tag {
  padding: var(--space-1-5) var(--space-3);
  background: rgba(198, 93, 59, 0.15);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  color: #f5b09e;
}

/* 关联文献 */
.related-docs {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.doc-card {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  background: rgba(255, 255, 255, 0.03);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all var(--duration-fast);
}

.doc-card:hover {
  background: rgba(255, 255, 255, 0.06);
}

.doc-card svg {
  color: rgba(255, 255, 255, 0.4);
}

.doc-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.doc-title {
  font-size: var(--text-sm);
  color: #fff;
}

.doc-source {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
}

/* 详情底部 */
.detail-footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
  padding: var(--space-4);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.action-btn {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-md);
  font-size: var(--text-xs);
  font-weight: 500;
  cursor: pointer;
  border: none;
  transition: all var(--duration-fast);
}

.action-btn.primary {
  background: var(--color-accent-primary);
  color: #fff;
}

.action-btn.primary:hover {
  background: var(--color-accent-primary-hover);
}

.action-btn.secondary {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.8);
}

.action-btn.secondary:hover {
  background: rgba(255, 255, 255, 0.15);
}

.action-btn.danger {
  background: rgba(179, 58, 58, 0.2);
  color: #f0a08d;
}

.action-btn.danger:hover {
  background: rgba(179, 58, 58, 0.3);
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-12);
  color: rgba(255, 255, 255, 0.5);
}

.empty-state svg {
  opacity: 0.5;
}

.empty-state p {
  font-size: var(--text-base);
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-6);
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  font-weight: 600;
  cursor: pointer;
  transition: all var(--duration-fast);
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.2);
}

/* 响应式 */
@media (max-width: 768px) {
  .risk-header {
    flex-wrap: wrap;
  }
  
  .risk-meta {
    gap: var(--space-2);
  }
  
  .risk-indicators {
    width: 100%;
    flex-direction: row;
    justify-content: space-between;
    margin-top: var(--space-3);
  }
  
  .probability-bar {
    flex: 1;
    max-width: 200px;
  }
  
  .risk-metrics-row {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .consequence-grid,
  .suggestion-grid {
    grid-template-columns: 1fr;
  }
  
  .detail-footer {
    flex-wrap: wrap;
  }
  
  .action-btn {
    flex: 1;
    justify-content: center;
  }
}
</style>