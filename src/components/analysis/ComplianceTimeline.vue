<template>
  <div class="timeline-card">
    <div class="card-header">
      <div class="header-left">
        <h3>
          <HistoryIcon />
          合规时间线
        </h3>
        <p>追踪全球矿业合规政策演变与重大事件</p>
      </div>
      <div class="header-actions">
        <div class="view-toggle">
          <button 
            class="toggle-btn" 
            :class="{ active: viewMode === 'vertical' }"
            @click="viewMode = 'vertical'"
            title="垂直视图"
          >
            <VerticalIcon />
          </button>
          <button 
            class="toggle-btn" 
            :class="{ active: viewMode === 'horizontal' }"
            @click="viewMode = 'horizontal'"
            title="水平视图"
          >
            <HorizontalIcon />
          </button>
        </div>
        <div class="range-selector">
          <select v-model="selectedRange" class="range-select" @change="filterTimeline">
            <option value="all">全部时间</option>
            <option value="1y">近一年</option>
            <option value="3y">近三年</option>
            <option value="5y">近五年</option>
          </select>
        </div>
      </div>
    </div>

    <!-- 事件统计 -->
    <div class="event-stats">
      <div class="stat-card">
        <div class="stat-icon policy">
          <FileTextIcon />
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ policyCount }}</span>
          <span class="stat-label">政策发布</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon risk">
          <AlertTriangleIcon />
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ riskCount }}</span>
          <span class="stat-label">风险事件</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon update">
          <RefreshCwIcon />
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ updateCount }}</span>
          <span class="stat-label">政策更新</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon milestone">
          <StarIcon />
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ milestoneCount }}</span>
          <span class="stat-label">里程碑</span>
        </div>
      </div>
    </div>

    <!-- 垂直时间线 -->
    <div v-if="viewMode === 'vertical'" class="timeline-vertical">
      <div class="timeline-track">
        <div 
          v-for="(group, year) in groupedEvents" 
          :key="year"
          class="year-group"
        >
          <div class="year-label">{{ year }}</div>
          <div class="year-events">
            <div 
              v-for="(event, index) in group" 
              :key="event.id"
              class="timeline-item"
              :class="{ active: selectedEvent?.id === event.id, 'is-future': event.isFuture }"
              @click="selectEvent(event)"
            >
              <div class="item-dot">
                <component :is="getEventIcon(event.type)" />
              </div>
              <div class="item-line"></div>
              <div class="item-content">
                <div class="content-header">
                  <span class="content-date">{{ formatDate(event.date) }}</span>
                  <span class="content-badge" :class="event.type">{{ event.typeLabel }}</span>
                </div>
                <h4 class="content-title">{{ event.title }}</h4>
                <p class="content-desc">{{ event.description }}</p>
                <div class="content-meta">
                  <span v-if="event.region" class="meta-tag">
                    <MapPinIcon />
                    {{ event.region }}
                  </span>
                  <span v-if="event.impact" class="meta-tag">
                    <TrendingUpIcon />
                    {{ event.impact }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 水平时间线 -->
    <div v-else class="timeline-horizontal">
      <div class="horizontal-track" ref="horizontalTrack">
        <div 
          v-for="event in filteredEvents" 
          :key="event.id"
          class="horizontal-item"
          :class="{ active: selectedEvent?.id === event.id, 'is-future': event.isFuture }"
          @click="selectEvent(event)"
        >
          <div class="item-connector"></div>
          <div class="item-circle">
            <component :is="getEventIcon(event.type)" />
          </div>
          <div class="item-info">
            <span class="info-date">{{ formatDate(event.date) }}</span>
            <span class="info-title">{{ event.title }}</span>
          </div>
        </div>
      </div>
      <div class="scroll-controls">
        <button class="scroll-btn" @click="scrollTimeline(-1)">
          <ChevronLeftIcon />
        </button>
        <div class="scroll-bar">
          <div class="scroll-thumb" :style="{ left: scrollPosition + '%' }"></div>
        </div>
        <button class="scroll-btn" @click="scrollTimeline(1)">
          <ChevronRightIcon />
        </button>
      </div>
    </div>

    <!-- 事件详情面板 -->
    <div v-if="selectedEvent" class="event-detail-panel">
      <div class="detail-header">
        <div class="detail-title">
          <component :is="getEventIcon(selectedEvent.type)" />
          <h3>{{ selectedEvent.title }}</h3>
        </div>
        <button class="close-btn" @click="selectedEvent = null">
          <XIcon />
        </button>
      </div>
      <div class="detail-content">
        <div class="detail-section">
          <div class="section-label">基本信息</div>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">日期</span>
              <span class="info-value">{{ selectedEvent.date }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">类型</span>
              <span class="info-value badge" :class="selectedEvent.type">{{ selectedEvent.typeLabel }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">地区</span>
              <span class="info-value">{{ selectedEvent.region }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">影响程度</span>
              <span class="info-value">{{ selectedEvent.impact }}</span>
            </div>
          </div>
        </div>
        <div class="detail-section">
          <div class="section-label">事件描述</div>
          <p class="detail-desc">{{ selectedEvent.description }}</p>
        </div>
        <div v-if="selectedEvent.impactDetails" class="detail-section">
          <div class="section-label">影响分析</div>
          <ul class="impact-list">
            <li v-for="(item, index) in selectedEvent.impactDetails" :key="index">
              <span class="list-icon">
                <CheckCircleIcon />
              </span>
              {{ item }}
            </li>
          </ul>
        </div>
        <div v-if="selectedEvent.recommendations" class="detail-section">
          <div class="section-label">合规建议</div>
          <ul class="recommendation-list">
            <li v-for="(item, index) in selectedEvent.recommendations" :key="index">
              <span class="list-icon">
                <LightbulbIcon />
              </span>
              {{ item }}
            </li>
          </ul>
        </div>
      </div>
      <div class="detail-footer">
        <button class="footer-btn primary">
          <FileTextIcon />
          查看相关文档
        </button>
        <button class="footer-btn">
          <ShareIcon />
          分享
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

// 图标组件
const HistoryIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`
}

const VerticalIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><circle cx="12" cy="12" r="2"/></svg>`
}

const HorizontalIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h18"/><circle cx="12" cy="12" r="2"/></svg>`
}

const FileTextIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>`
}

const AlertTriangleIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`
}

const RefreshCwIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>`
}

const StarIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`
}

const MapPinIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`
}

const TrendingUpIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>`
}

const ChevronLeftIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`
}

const ChevronRightIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`
}

const XIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`
}

const CheckCircleIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`
}

const LightbulbIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>`
}

const ShareIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/></svg>`
}

const PolicyIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>`
}

const RiskIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`
}

const UpdateIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>`
}

const MilestoneIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`
}

// 状态
const viewMode = ref('vertical')
const selectedRange = ref('all')
const selectedEvent = ref(null)
const scrollPosition = ref(0)
const horizontalTrack = ref(null)

// Mock数据 - 合规时间线事件
const timelineEvents = ref([
  {
    id: 1,
    date: '2021-06-01',
    type: 'policy',
    typeLabel: '政策发布',
    title: '海南自贸港跨境资金流动管理办法',
    description: '海南自贸港发布跨境资金流动管理办法，实施更加开放的外汇管理政策，支持自贸港建设发展。',
    region: '中国海南',
    impact: '高',
    impactDetails: [
      '简化跨境资金流动审批流程',
      '支持企业开展新型跨境金融业务',
      '推动自贸港金融开放创新'
    ],
    recommendations: [
      '关注政策实施细则',
      '评估跨境业务机会',
      '完善内部合规流程'
    ],
    isFuture: false
  },
  {
    id: 2,
    date: '2022-03-15',
    type: 'risk',
    typeLabel: '风险事件',
    title: '欧盟碳边境调节机制(CBAM)提案发布',
    description: '欧盟正式提出碳边境调节机制提案，计划对进口高碳排放产品征收碳关税，影响钢铁、铝等行业。',
    region: '欧盟',
    impact: '高',
    impactDetails: [
      '出口欧盟产品成本增加',
      '需要建立碳排放核算体系',
      '推动产业绿色转型'
    ],
    recommendations: [
      '建立碳排放监测体系',
      '评估产品碳足迹',
      '制定减排计划'
    ],
    isFuture: false
  },
  {
    id: 3,
    date: '2022-12-01',
    type: 'milestone',
    typeLabel: '里程碑',
    title: 'RCEP正式生效实施',
    description: '区域全面经济伙伴关系协定(RCEP)正式生效，全球最大自由贸易区诞生。',
    region: '亚太地区',
    impact: '中',
    impactDetails: [
      '降低区域贸易壁垒',
      '促进成员国间投资',
      '优化供应链布局'
    ],
    recommendations: [
      '研究RCEP规则',
      '开拓东盟市场',
      '优化区域产业链'
    ],
    isFuture: false
  },
  {
    id: 4,
    date: '2023-01-01',
    type: 'update',
    typeLabel: '政策更新',
    title: '中国个人信息保护法正式实施',
    description: '《中华人民共和国个人信息保护法》正式实施，加强个人信息跨境传输监管。',
    region: '中国',
    impact: '中',
    impactDetails: [
      '个人信息出境需进行安全评估',
      '数据本地化存储要求',
      '加强个人信息权利保护'
    ],
    recommendations: [
      '开展数据合规审计',
      '完善数据跨境传输机制',
      '制定数据安全政策'
    ],
    isFuture: false
  },
  {
    id: 5,
    date: '2023-10-15',
    type: 'policy',
    typeLabel: '政策发布',
    title: '新加坡绿色能源法案',
    description: '新加坡发布绿色能源法案，推动可再生能源发展，设定碳中和目标。',
    region: '新加坡',
    impact: '中',
    impactDetails: [
      '鼓励绿色能源投资',
      '推动能源转型',
      '建立碳市场机制'
    ],
    recommendations: [
      '关注绿色投资机会',
      '评估碳市场参与',
      '制定可持续发展策略'
    ],
    isFuture: false
  },
  {
    id: 6,
    date: '2024-01-01',
    type: 'risk',
    typeLabel: '风险事件',
    title: '美国扩大对中国矿业制裁',
    description: '美国宣布扩大对中国矿业企业的制裁范围，涉及稀土等关键矿产领域。',
    region: '美国',
    impact: '高',
    impactDetails: [
      '供应链中断风险',
      '融资渠道受限',
      '市场准入壁垒'
    ],
    recommendations: [
      '评估供应链风险',
      '多元化市场布局',
      '加强合规审查'
    ],
    isFuture: false
  },
  {
    id: 7,
    date: '2024-06-01',
    type: 'milestone',
    typeLabel: '里程碑',
    title: '全球首个矿业ESG标准发布',
    description: '国际矿业协会发布全球首个统一的ESG披露标准，推动行业可持续发展。',
    region: '全球',
    impact: '中',
    impactDetails: [
      '统一ESG披露框架',
      '提升行业透明度',
      '影响投资决策'
    ],
    recommendations: [
      '对标国际标准',
      '完善ESG报告',
      '提升可持续发展能力'
    ],
    isFuture: false
  },
  {
    id: 8,
    date: '2025-01-01',
    type: 'policy',
    typeLabel: '政策发布',
    title: '中国矿产资源法修订',
    description: '中国矿产资源法完成修订，加强矿产资源保护与合理开发利用。',
    region: '中国',
    impact: '中',
    impactDetails: [
      '强化资源保护',
      '规范开采行为',
      '推动绿色矿山建设'
    ],
    recommendations: [
      '研究新法要求',
      '评估合规影响',
      '调整开采计划'
    ],
    isFuture: false
  },
  {
    id: 9,
    date: '2025-03-15',
    type: 'update',
    typeLabel: '政策更新',
    title: 'CBAM过渡期结束',
    description: '欧盟碳边境调节机制过渡期结束，正式进入碳关税征收阶段。',
    region: '欧盟',
    impact: '高',
    impactDetails: [
      '碳关税正式开征',
      '增加出口成本',
      '推动全球碳定价'
    ],
    recommendations: [
      '完善碳排放数据',
      '制定应对策略',
      '寻求碳减排方案'
    ],
    isFuture: false
  },
  {
    id: 10,
    date: '2026-01-01',
    type: 'milestone',
    typeLabel: '里程碑',
    title: '中国碳市场扩容',
    description: '中国全国碳市场扩容至钢铁、水泥等行业，覆盖更多高排放企业。',
    region: '中国',
    impact: '中',
    impactDetails: [
      '碳市场规模扩大',
      '碳排放成本显性化',
      '推动减排投资'
    ],
    recommendations: [
      '参与碳市场交易',
      '优化碳排放管理',
      '探索碳金融工具'
    ],
    isFuture: false
  },
  {
    id: 11,
    date: '2026-06-01',
    type: 'policy',
    typeLabel: '政策发布',
    title: '东盟矿业投资新政策',
    description: '东盟发布新的矿业投资政策，优化投资环境，吸引外资进入。',
    region: '东盟',
    impact: '中',
    impactDetails: [
      '简化投资审批',
      '提供税收优惠',
      '加强基础设施建设'
    ],
    recommendations: [
      '评估东盟投资机会',
      '研究政策细节',
      '制定市场进入策略'
    ],
    isFuture: false
  },
  {
    id: 12,
    date: '2026-12-01',
    type: 'risk',
    typeLabel: '风险事件',
    title: '全球矿产价格波动预警',
    description: '受地缘政治影响，全球关键矿产价格出现大幅波动，影响矿业企业经营。',
    region: '全球',
    impact: '高',
    impactDetails: [
      '成本不确定性增加',
      '供应链稳定性下降',
      '利润空间压缩'
    ],
    recommendations: [
      '建立价格风险管理',
      '多元化采购渠道',
      '优化库存策略'
    ],
    isFuture: false
  },
  {
    id: 13,
    date: '2027-01-01',
    type: 'milestone',
    typeLabel: '里程碑',
    title: '全球可持续矿业倡议启动',
    description: '联合国启动全球可持续矿业倡议，推动矿业可持续发展目标实现。',
    region: '全球',
    impact: '低',
    impactDetails: [
      '推动可持续采矿实践',
      '促进国际合作',
      '提升行业标准'
    ],
    recommendations: [
      '关注倡议进展',
      '参与国际合作',
      '提升可持续性表现'
    ],
    isFuture: true
  },
  {
    id: 14,
    date: '2027-06-01',
    type: 'policy',
    typeLabel: '政策发布',
    title: '欧盟关键矿产法案实施',
    description: '欧盟关键矿产法案正式实施，加强对关键矿产供应链的战略控制。',
    region: '欧盟',
    impact: '高',
    impactDetails: [
      '关键矿产储备要求',
      '供应链审查加强',
      '本地化生产鼓励'
    ],
    recommendations: [
      '评估供应链风险',
      '建立多元化供应',
      '关注本地生产机会'
    ],
    isFuture: true
  }
])

// 筛选后的事件
const filteredEvents = computed(() => {
  let events = [...timelineEvents.value]
  
  // 按时间范围筛选
  if (selectedRange.value !== 'all') {
    const now = new Date()
    let yearsAgo = 0
    switch (selectedRange.value) {
      case '1y': yearsAgo = 1; break
      case '3y': yearsAgo = 3; break
      case '5y': yearsAgo = 5; break
    }
    const cutoffDate = new Date(now.getFullYear() - yearsAgo, now.getMonth(), now.getDate())
    events = events.filter(e => new Date(e.date) >= cutoffDate)
  }
  
  // 按日期排序
  return events.sort((a, b) => new Date(b.date) - new Date(a.date))
})

// 按年份分组的事件（垂直视图）
const groupedEvents = computed(() => {
  const groups = {}
  filteredEvents.value.forEach(event => {
    const year = event.date.split('-')[0]
    if (!groups[year]) {
      groups[year] = []
    }
    groups[year].push(event)
  })
  // 按年份降序排列
  return Object.fromEntries(Object.entries(groups).sort(([a], [b]) => b - a))
})

// 统计数据
const policyCount = computed(() => timelineEvents.value.filter(e => e.type === 'policy').length)
const riskCount = computed(() => timelineEvents.value.filter(e => e.type === 'risk').length)
const updateCount = computed(() => timelineEvents.value.filter(e => e.type === 'update').length)
const milestoneCount = computed(() => timelineEvents.value.filter(e => e.type === 'milestone').length)

// 获取事件图标
const getEventIcon = (type) => {
  switch (type) {
    case 'policy': return PolicyIcon
    case 'risk': return RiskIcon
    case 'update': return UpdateIcon
    case 'milestone': return MilestoneIcon
    default: return FileTextIcon
  }
}

// 格式化日期
const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  const month = date.getMonth() + 1
  const day = date.getDate()
  return `${month}月${day}日`
}

// 选择事件
const selectEvent = (event) => {
  selectedEvent.value = selectedEvent.value?.id === event.id ? null : event
}

// 筛选时间线
const filterTimeline = () => {
  selectedEvent.value = null
}

// 水平时间线滚动
const scrollTimeline = (direction) => {
  if (horizontalTrack.value) {
    const scrollAmount = 200
    horizontalTrack.value.scrollBy({
      left: direction * scrollAmount,
      behavior: 'smooth'
    })
  }
}
</script>

<style scoped>
.timeline-card {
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
  gap: var(--space-3);
  align-items: center;
}

.view-toggle {
  display: flex;
  background: rgba(255, 255, 255, 0.05);
  border-radius: var(--radius-md);
  padding: 2px;
}

.toggle-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: transparent;
  border: none;
  border-radius: var(--radius-sm);
  color: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  transition: all 0.2s;
}

.toggle-btn:hover {
  color: rgba(255, 255, 255, 0.8);
}

.toggle-btn.active {
  background: rgba(198, 93, 59, 0.2);
  color: #C65D3B;
}

.range-select {
  padding: var(--space-2) var(--space-3);
  background: rgba(26, 24, 20, 0.8);
  border: 1px solid rgba(250, 248, 245, 0.15);
  border-radius: var(--radius-md);
  color: #FAF8F5;
  font-size: var(--text-xs);
  cursor: pointer;
}

.range-select:focus {
  outline: none;
  border-color: #C65D3B;
}

/* 事件统计 */
.event-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-4);
}

.stat-card {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  background: rgba(13, 12, 10, 0.5);
  border-radius: var(--radius-lg);
}

.stat-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-md);
}

.stat-icon.policy {
  background: rgba(107, 142, 184, 0.15);
  color: #6b8eb8;
}

.stat-icon.risk {
  background: rgba(179, 58, 58, 0.15);
  color: #b33a3a;
}

.stat-icon.update {
  background: rgba(198, 139, 57, 0.15);
  color: #c68b39;
}

.stat-icon.milestone {
  background: rgba(90, 138, 107, 0.15);
  color: #5a8a6b;
}

.stat-info {
  display: flex;
  flex-direction: column;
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

/* 垂直时间线 */
.timeline-vertical {
  max-height: 400px;
  overflow-y: auto;
  padding-right: var(--space-2);
}

.timeline-track {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.year-group {
  display: flex;
  flex-direction: column;
}

.year-label {
  font-size: var(--text-base);
  font-weight: 700;
  color: rgba(198, 93, 59, 0.8);
  margin-bottom: var(--space-3);
  padding-left: var(--space-2);
}

.year-events {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.timeline-item {
  display: flex;
  gap: var(--space-3);
  padding: var(--space-3);
  background: rgba(13, 12, 10, 0.3);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all 0.3s;
  border-left: 2px solid transparent;
}

.timeline-item:hover {
  background: rgba(13, 12, 10, 0.6);
  border-left-color: rgba(198, 93, 59, 0.5);
}

.timeline-item.active {
  background: rgba(198, 93, 59, 0.1);
  border-left-color: #C65D3B;
}

.timeline-item.is-future {
  opacity: 0.6;
}

.item-dot {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: rgba(198, 93, 59, 0.2);
  border-radius: var(--radius-full);
  flex-shrink: 0;
  color: #C65D3B;
}

.timeline-item.active .item-dot {
  background: #C65D3B;
  color: white;
}

.item-line {
  width: 2px;
  background: rgba(255, 255, 255, 0.1);
  flex-shrink: 0;
}

.item-content {
  flex: 1;
  min-width: 0;
}

.content-header {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-1);
}

.content-date {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
}

.content-badge {
  padding: 2px 8px;
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  font-weight: 600;
}

.content-badge.policy { background: rgba(107, 142, 184, 0.2); color: #6b8eb8; }
.content-badge.risk { background: rgba(179, 58, 58, 0.2); color: #f0a08d; }
.content-badge.update { background: rgba(198, 139, 57, 0.2); color: #f0d4a0; }
.content-badge.milestone { background: rgba(90, 138, 107, 0.2); color: #93d0bd; }

.content-title {
  font-size: var(--text-sm);
  font-weight: 600;
  color: #FAF8F5;
  margin-bottom: var(--space-1);
}

.content-desc {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.6);
  line-height: 1.4;
  margin-bottom: var(--space-2);
}

.content-meta {
  display: flex;
  gap: var(--space-3);
}

.meta-tag {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
}

/* 水平时间线 */
.timeline-horizontal {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.horizontal-track {
  display: flex;
  gap: var(--space-2);
  overflow-x: auto;
  padding-bottom: var(--space-2);
  scrollbar-width: thin;
}

.horizontal-track::-webkit-scrollbar {
  height: 6px;
}

.horizontal-track::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
  border-radius: var(--radius-full);
}

.horizontal-track::-webkit-scrollbar-thumb {
  background: rgba(198, 93, 59, 0.3);
  border-radius: var(--radius-full);
}

.horizontal-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  min-width: 100px;
  padding: var(--space-3);
  background: rgba(13, 12, 10, 0.3);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
}

.horizontal-item:hover {
  background: rgba(13, 12, 10, 0.6);
}

.horizontal-item.active {
  background: rgba(198, 93, 59, 0.1);
}

.horizontal-item.is-future {
  opacity: 0.6;
}

.item-connector {
  position: absolute;
  top: 50%;
  left: -12px;
  width: 16px;
  height: 2px;
  background: rgba(255, 255, 255, 0.1);
}

.item-circle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: rgba(198, 93, 59, 0.2);
  border-radius: var(--radius-full);
  color: #C65D3B;
  transition: all 0.3s;
}

.horizontal-item.active .item-circle {
  background: #C65D3B;
  color: white;
  transform: scale(1.1);
}

.item-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 4px;
}

.info-date {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
}

.info-title {
  font-size: var(--text-xs);
  color: #FAF8F5;
  font-weight: 500;
  max-width: 100px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.scroll-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
}

.scroll-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-md);
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  transition: all 0.2s;
}

.scroll-btn:hover {
  background: rgba(198, 93, 59, 0.15);
  border-color: rgba(198, 93, 59, 0.3);
  color: #FAF8F5;
}

.scroll-bar {
  width: 200px;
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-full);
  position: relative;
}

.scroll-thumb {
  position: absolute;
  top: 0;
  width: 40px;
  height: 100%;
  background: rgba(198, 93, 59, 0.5);
  border-radius: var(--radius-full);
  transition: left 0.3s;
}

/* 事件详情面板 */
.event-detail-panel {
  background: rgba(13, 12, 10, 0.8);
  border-radius: var(--radius-lg);
  border: 1px solid rgba(198, 93, 59, 0.3);
  overflow: hidden;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-4);
  background: rgba(198, 93, 59, 0.1);
}

.detail-title {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-base);
  font-weight: 600;
  color: #FAF8F5;
}

.detail-title svg {
  color: #C65D3B;
}

.close-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  border-radius: var(--radius-md);
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  transition: all 0.2s;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  color: #FAF8F5;
}

.detail-content {
  padding: var(--space-4);
}

.detail-section {
  margin-bottom: var(--space-5);
}

.detail-section:last-child {
  margin-bottom: 0;
}

.section-label {
  font-size: var(--text-xs);
  font-weight: 600;
  color: rgba(255, 255, 255, 0.6);
  text-transform: uppercase;
  margin-bottom: var(--space-3);
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-3);
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.info-label {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
}

.info-value {
  font-size: var(--text-sm);
  color: #FAF8F5;
}

.info-value.badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
}

.info-value.badge.policy { background: rgba(107, 142, 184, 0.2); color: #6b8eb8; }
.info-value.badge.risk { background: rgba(179, 58, 58, 0.2); color: #f0a08d; }
.info-value.badge.update { background: rgba(198, 139, 57, 0.2); color: #f0d4a0; }
.info-value.badge.milestone { background: rgba(90, 138, 107, 0.2); color: #93d0bd; }

.detail-desc {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.6;
}

.impact-list,
.recommendation-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.impact-list li,
.recommendation-list li {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.7);
  list-style: none;
}

.list-icon {
  color: #C65D3B;
  flex-shrink: 0;
}

.detail-footer {
  display: flex;
  gap: var(--space-3);
  padding: var(--space-4);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.footer-btn {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-2) var(--space-4);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  transition: all 0.2s;
}

.footer-btn:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #FAF8F5;
}

.footer-btn.primary {
  background: rgba(198, 93, 59, 0.15);
  border-color: rgba(198, 93, 59, 0.3);
  color: #C65D3B;
}

.footer-btn.primary:hover {
  background: rgba(198, 93, 59, 0.25);
}

/* 响应式 */
@media (max-width: 768px) {
  .event-stats {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .horizontal-item {
    min-width: 80px;
  }
  
  .info-title {
    max-width: 80px;
  }
}
</style>