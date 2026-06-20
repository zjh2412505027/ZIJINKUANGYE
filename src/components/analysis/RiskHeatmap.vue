<template>
  <div class="risk-heatmap-card">
    <div class="card-header">
      <h3>
        <HeatmapIcon />
        地域风险热力图
      </h3>
      <p>各地区风险分布可视化</p>
    </div>
    
    <div class="heatmap-container">
      <div class="heatmap-controls">
        <div class="control-group">
          <label class="control-label">风险类型</label>
          <select v-model="selectedRiskType" class="control-select">
            <option value="overall">综合风险</option>
            <option value="political">政治风险</option>
            <option value="economic">经济风险</option>
            <option value="social">社会风险</option>
            <option value="environmental">环境风险</option>
          </select>
        </div>
      </div>
      
      <div class="heatmap-grid">
        <div 
          v-for="region in filteredRegions" 
          :key="region.name"
          class="heatmap-cell"
          :class="getRiskClass(region.riskLevel)"
          @mouseenter="showTooltip($event, region)"
          @mouseleave="hideTooltip"
          @click="selectRegion(region)"
        >
          <span class="region-name">{{ region.name }}</span>
          <span class="risk-value">{{ getRiskValue(region) }}</span>
          <div class="risk-indicator" :class="region.riskLevel"></div>
        </div>
      </div>
      
      <div class="heatmap-legend">
        <span class="legend-label">低风险</span>
        <div class="legend-gradient"></div>
        <span class="legend-label">高风险</span>
      </div>
    </div>

    <!-- 详情弹窗 -->
    <div v-if="activeRegion" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <div class="modal-title-row">
            <h4>{{ activeRegion.name }}</h4>
            <span class="risk-badge" :class="activeRegion.riskLevel">
              {{ getRiskLevelText(activeRegion.riskLevel) }}
            </span>
          </div>
          <button class="close-btn" @click="closeModal">
            <XIcon />
          </button>
        </div>
        
        <div class="modal-body">
          <div class="detail-section overview">
            <div class="overview-grid">
              <div class="overview-item">
                <div class="overview-value" :class="activeRegion.riskLevel">
                  {{ getRiskValue(activeRegion) }}
                </div>
                <div class="overview-label">风险指数</div>
              </div>
              <div class="overview-item">
                <div class="overview-value">{{ activeRegion.impact }}</div>
                <div class="overview-label">影响范围</div>
              </div>
              <div class="overview-item">
                <div class="overview-value">{{ activeRegion.probability }}%</div>
                <div class="overview-label">发生概率</div>
              </div>
              <div class="overview-item">
                <div class="overview-value">{{ activeRegion.trend }}</div>
                <div class="overview-label">趋势</div>
              </div>
            </div>
          </div>
          
          <div class="detail-section">
            <h5>风险概述</h5>
            <p>{{ activeRegion.description }}</p>
          </div>
          
          <div class="detail-section">
            <h5>风险构成</h5>
            <div class="risk-composition">
              <div 
                v-for="(item, key) in activeRegion.riskComposition" 
                :key="key"
                class="composition-item"
              >
                <span class="composition-label">{{ key }}</span>
                <div class="composition-bar">
                  <div 
                    class="composition-fill" 
                    :style="{ width: item + '%', background: getCompositionColor(key) }"
                  ></div>
                </div>
                <span class="composition-value">{{ item }}%</span>
              </div>
            </div>
          </div>
          
          <div class="detail-section">
            <h5>主要风险点</h5>
            <ul class="risk-points">
              <li v-for="(point, index) in activeRegion.riskPoints" :key="index">
                <AlertCircleIcon />
                {{ point }}
              </li>
            </ul>
          </div>
          
          <div class="detail-section">
            <h5>应对建议</h5>
            <ul class="suggestion-list">
              <li v-for="(suggestion, index) in activeRegion.suggestions" :key="index">
                <CheckCircleIcon />
                {{ suggestion }}
              </li>
            </ul>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeModal">
            <XIcon />
            关闭
          </button>
          <button class="btn btn-primary" @click="viewDetails">
            <EyeIcon />
            查看详情
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const HeatmapIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 8 13 18 5 18 5 2 13 12 23 2"/><polygon points="16 22 8 12 8 22"/></svg>`
}

const XIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`
}

const AlertCircleIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>`
}

const CheckCircleIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>`
}

const EyeIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`
}

const selectedRiskType = ref('overall')
const activeRegion = ref(null)
const tooltipRegion = ref(null)
const tooltipPos = ref({ x: 0, y: 0 })

const heatmapData = ref([
  { 
    name: '海南自贸港', 
    riskLevel: 'medium', 
    riskValue: 2.3, 
    impact: '高', 
    probability: 45,
    trend: '↑ 上升',
    description: '政策利好持续释放，但需关注跨境资金流动监管和数据安全合规要求。',
    riskComposition: { '政策风险': 30, '资金风险': 40, '数据合规': 30 },
    riskPoints: [
      '跨境资金流动监管趋严',
      '数据跨境传输合规要求',
      '自由贸易账户政策变化'
    ],
    suggestions: [
      '建立跨境资金管理体系',
      '完善数据合规制度',
      '关注政策动态更新'
    ]
  },
  { 
    name: '香港', 
    riskLevel: 'low', 
    riskValue: 1.2, 
    impact: '中', 
    probability: 25,
    trend: '→ 稳定',
    description: '成熟的金融市场，合规环境稳定，适合作为区域资金管理中心。',
    riskComposition: { '市场风险': 20, '汇率风险': 30, '政策风险': 50 },
    riskPoints: [
      '港币汇率波动',
      '金融政策变化',
      '地缘政治影响'
    ],
    suggestions: [
      '利用香港金融优势',
      '建立汇率风险管理',
      '关注政策变化'
    ]
  },
  { 
    name: '新加坡', 
    riskLevel: 'low', 
    riskValue: 1.1, 
    impact: '中', 
    probability: 20,
    trend: '→ 稳定',
    description: '全球金融中心，监管体系完善，营商环境优良。',
    riskComposition: { '市场风险': 25, '政策风险': 25, '汇率风险': 50 },
    riskPoints: [
      '外汇管制宽松',
      '税收政策稳定',
      '监管透明度高'
    ],
    suggestions: [
      '考虑设立区域总部',
      '利用税收协定',
      '建立合规团队'
    ]
  },
  { 
    name: '澳大利亚', 
    riskLevel: 'high', 
    riskValue: 3.5, 
    impact: '高', 
    probability: 55,
    trend: '↑ 上升',
    description: '矿产资源丰富，但环保法规严格，原住民权益保护要求高。',
    riskComposition: { '环境风险': 45, '社区风险': 30, '政策风险': 25 },
    riskPoints: [
      '环保审批严格',
      '原住民土地诉求',
      '碳减排要求'
    ],
    suggestions: [
      '加强环境评估',
      '建立社区沟通机制',
      '关注碳排放政策'
    ]
  },
  { 
    name: '智利', 
    riskLevel: 'high', 
    riskValue: 3.8, 
    impact: '高', 
    probability: 60,
    trend: '↑ 上升',
    description: '铜矿资源大国，劳工风险需关注，矿业政策时有调整。',
    riskComposition: { '劳工风险': 40, '政策风险': 40, '市场风险': 20 },
    riskPoints: [
      '工会势力强大',
      '矿业税费调整',
      '社区关系复杂'
    ],
    suggestions: [
      '建立良好劳工关系',
      '关注政策变化',
      '加强社区沟通'
    ]
  },
  { 
    name: '秘鲁', 
    riskLevel: 'critical', 
    riskValue: 4.2, 
    impact: '极高', 
    probability: 70,
    trend: '↑ 上升',
    description: '政治不稳定，矿业政策频繁变动，社会冲突风险高。',
    riskComposition: { '政治风险': 50, '政策风险': 30, '社会风险': 20 },
    riskPoints: [
      '矿业法修订频繁',
      '社区抗议活动',
      '政府政策不确定性'
    ],
    suggestions: [
      '密切关注政策动向',
      '建立危机应对机制',
      '多元化投资分散风险'
    ]
  },
  { 
    name: '刚果(金)', 
    riskLevel: 'critical', 
    riskValue: 4.8, 
    impact: '极高', 
    probability: 85,
    trend: '→ 稳定',
    description: '地缘政治风险高，安全形势严峻，但矿产资源极其丰富。',
    riskComposition: { '安全风险': 55, '政治风险': 30, '运营风险': 15 },
    riskPoints: [
      '武装冲突持续',
      '基础设施薄弱',
      '腐败风险高'
    ],
    suggestions: [
      '加强安全保障',
      '建立本地合作伙伴',
      '购买政治风险保险'
    ]
  },
  { 
    name: '赞比亚', 
    riskLevel: 'high', 
    riskValue: 3.6, 
    impact: '高', 
    probability: 58,
    trend: '↑ 上升',
    description: '矿业政策调整频繁，税务风险较大，营商环境有待改善。',
    riskComposition: { '税务风险': 45, '政策风险': 35, '运营风险': 20 },
    riskPoints: [
      '矿业税率调整',
      '税务争议频发',
      '政府债务问题'
    ],
    suggestions: [
      '税务筹划优化',
      '建立本地合规团队',
      '关注政府政策'
    ]
  },
  { 
    name: '南非', 
    riskLevel: 'medium', 
    riskValue: 2.8, 
    impact: '中', 
    probability: 40,
    trend: '→ 稳定',
    description: '基础设施完善，但劳工问题突出，电力供应不稳定。',
    riskComposition: { '运营风险': 35, '劳工风险': 30, '政策风险': 35 },
    riskPoints: [
      '电力供应紧张',
      '劳工罢工频繁',
      '矿业宪章修订'
    ],
    suggestions: [
      '备用发电设施',
      '建立良好劳资关系',
      '关注政策变化'
    ]
  },
  { 
    name: '印尼', 
    riskLevel: 'medium', 
    riskValue: 2.5, 
    impact: '中', 
    probability: 42,
    trend: '↓ 下降',
    description: '镍矿资源丰富，出口政策需关注，环保法规趋严。',
    riskComposition: { '政策风险': 40, '环境风险': 35, '市场风险': 25 },
    riskPoints: [
      '矿产出口限制',
      '环保法规收紧',
      '地方保护主义'
    ],
    suggestions: [
      '建立本地加工能力',
      '加强环保合规',
      '多元化原料来源'
    ]
  },
  { 
    name: '菲律宾', 
    riskLevel: 'high', 
    riskValue: 3.2, 
    impact: '高', 
    probability: 52,
    trend: '↑ 上升',
    description: '矿产资源丰富，环保法规趋严，许可证延期问题突出。',
    riskComposition: { '许可风险': 40, '环境风险': 35, '政策风险': 25 },
    riskPoints: [
      '许可证审批延迟',
      '环保要求提高',
      '社区反对声音'
    ],
    suggestions: [
      '提前准备许可申请',
      '加强环保投入',
      '建立社区关系'
    ]
  },
  { 
    name: '蒙古国', 
    riskLevel: 'medium', 
    riskValue: 2.4, 
    impact: '中', 
    probability: 38,
    trend: '→ 稳定',
    description: '煤矿资源丰富，基础设施待完善，矿权纠纷时有发生。',
    riskComposition: { '法律风险': 35, '运营风险': 40, '政策风险': 25 },
    riskPoints: [
      '矿权纠纷频繁',
      '基础设施薄弱',
      '政府效率较低'
    ],
    suggestions: [
      '审查矿权文件',
      '建立本地合作',
      '耐心沟通协调'
    ]
  },
  { 
    name: '巴西', 
    riskLevel: 'medium', 
    riskValue: 2.7, 
    impact: '中', 
    probability: 45,
    trend: '↓ 下降',
    description: '铁矿石资源丰富，政治环境改善，但环保要求严格。',
    riskComposition: { '环境风险': 40, '政策风险': 30, '市场风险': 30 },
    riskPoints: [
      '环保审批严格',
      '原住民权益',
      '物流成本较高'
    ],
    suggestions: [
      '加强环境评估',
      '建立社区关系',
      '优化物流方案'
    ]
  },
  { 
    name: '墨西哥', 
    riskLevel: 'medium', 
    riskValue: 2.6, 
    impact: '中', 
    probability: 43,
    trend: '→ 稳定',
    description: '银矿资源丰富，靠近北美市场，但安全风险需关注。',
    riskComposition: { '安全风险': 35, '政策风险': 35, '运营风险': 30 },
    riskPoints: [
      '治安问题',
      '能源政策变化',
      '工会关系'
    ],
    suggestions: [
      '加强安全措施',
      '关注能源政策',
      '建立本地团队'
    ]
  },
  { 
    name: '加拿大', 
    riskLevel: 'low', 
    riskValue: 1.5, 
    impact: '低', 
    probability: 28,
    trend: '→ 稳定',
    description: '矿业大国，监管体系完善，环保标准高。',
    riskComposition: { '环境风险': 45, '政策风险': 30, '市场风险': 25 },
    riskPoints: [
      '环保标准严格',
      '原住民协商',
      '项目周期长'
    ],
    suggestions: [
      '提前环境评估',
      '原住民协商',
      '耐心推进项目'
    ]
  },
  { 
    name: '哈萨克斯坦', 
    riskLevel: 'medium', 
    riskValue: 2.2, 
    impact: '中', 
    probability: 35,
    trend: '→ 稳定',
    description: '铀矿资源丰富，营商环境改善，但地缘政治影响需关注。',
    riskComposition: { '政治风险': 40, '政策风险': 30, '运营风险': 30 },
    riskPoints: [
      '地缘政治影响',
      '政策执行效率',
      '基础设施'
    ],
    suggestions: [
      '关注地缘政治',
      '建立政府关系',
      '基础设施投资'
    ]
  }
])

const filteredRegions = computed(() => {
  return heatmapData.value
})

const getRiskClass = (level) => {
  return `risk-${level}`
}

const getRiskLevelText = (level) => {
  const texts = {
    critical: '极高风险',
    high: '高风险',
    medium: '中风险',
    low: '低风险'
  }
  return texts[level] || level
}

const getRiskValue = (region) => {
  return region.riskValue
}

const getCompositionColor = (key) => {
  const colors = {
    '政策风险': '#B33A3A',
    '资金风险': '#C65D3B',
    '数据合规': '#C68B39',
    '市场风险': '#5A8A6B',
    '汇率风险': '#8B6914',
    '环境风险': '#6B8E7D',
    '社区风险': '#BBA2FF',
    '劳工风险': '#F5B09E',
    '安全风险': '#F0A08D',
    '政治风险': '#E87D7D',
    '运营风险': '#D4A574',
    '税务风险': '#9FB7FF',
    '许可风险': '#E2C581'
  }
  return colors[key] || '#C65D3B'
}

const showTooltip = (event, region) => {
  tooltipRegion.value = region
  tooltipPos.value = { x: event.clientX, y: event.clientY }
}

const hideTooltip = () => {
  tooltipRegion.value = null
}

const selectRegion = (region) => {
  activeRegion.value = region
}

const closeModal = () => {
  activeRegion.value = null
}

const viewDetails = () => {
  closeModal()
}
</script>

<style scoped>
.risk-heatmap-card {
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

.heatmap-container {
  position: relative;
}

.heatmap-controls {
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
}

.control-select:focus {
  outline: none;
  border-color: var(--color-accent-primary);
}

.heatmap-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-3);
}

.heatmap-cell {
  aspect-ratio: 1;
  border-radius: var(--radius-lg);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-out-expo);
  padding: var(--space-2);
  position: relative;
  overflow: hidden;
}

.heatmap-cell:hover {
  transform: scale(1.08);
  z-index: 10;
}

.heatmap-cell.risk-critical { 
  background: linear-gradient(135deg, rgba(179, 58, 58, 0.6), rgba(179, 58, 58, 0.3)); 
  border: 1px solid rgba(179, 58, 58, 0.4);
}
.heatmap-cell.risk-high { 
  background: linear-gradient(135deg, rgba(198, 93, 59, 0.5), rgba(198, 93, 59, 0.25)); 
  border: 1px solid rgba(198, 93, 59, 0.35);
}
.heatmap-cell.risk-medium { 
  background: linear-gradient(135deg, rgba(198, 139, 57, 0.4), rgba(198, 139, 57, 0.2)); 
  border: 1px solid rgba(198, 139, 57, 0.3);
}
.heatmap-cell.risk-low { 
  background: linear-gradient(135deg, rgba(90, 138, 107, 0.4), rgba(90, 138, 107, 0.2)); 
  border: 1px solid rgba(90, 138, 107, 0.3);
}

.region-name {
  font-size: var(--text-sm);
  font-weight: 600;
  color: #fff;
  text-align: center;
  z-index: 1;
}

.risk-value {
  font-size: var(--text-xl);
  font-weight: 700;
  color: #fff;
  margin-top: 4px;
  z-index: 1;
}

.risk-indicator {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  animation: pulse 2s infinite;
  z-index: 1;
}

.risk-indicator.critical { background: #B33A3A; }
.risk-indicator.high { background: #C65D3B; }
.risk-indicator.medium { background: #C68B39; }
.risk-indicator.low { background: #5A8A6B; }

@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(1.2); }
}

.heatmap-legend {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-top: var(--space-4);
  justify-content: center;
}

.legend-label {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.6);
}

.legend-gradient {
  width: 200px;
  height: 8px;
  border-radius: var(--radius-full);
  background: linear-gradient(to right, #5A8A6B, #C68B39, #C65D3B, #B33A3A);
}

/* 弹窗样式 */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn var(--duration-fast) ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.modal-content {
  background: rgba(26, 24, 20, 0.98);
  border-radius: var(--radius-xl);
  border: 1px solid rgba(198, 93, 59, 0.3);
  width: 90%;
  max-width: 700px;
  max-height: 85vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  animation: scaleIn var(--duration-normal) var(--ease-out-back);
}

@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: var(--space-5);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.modal-title-row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex-wrap: wrap;
}

.modal-header h4 {
  font-size: var(--text-xl);
  font-weight: 600;
  color: #fff;
  margin: 0;
}

.risk-badge {
  padding: 4px 12px;
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: 600;
}

.risk-badge.critical { background: rgba(179, 58, 58, 0.3); color: #f0a08d; }
.risk-badge.high { background: rgba(198, 93, 59, 0.3); color: #f5b09e; }
.risk-badge.medium { background: rgba(198, 139, 57, 0.3); color: #f0d4a0; }
.risk-badge.low { background: rgba(90, 138, 107, 0.3); color: #93d0bd; }

.close-btn {
  background: rgba(255, 255, 255, 0.1);
  border: none;
  border-radius: var(--radius-md);
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  transition: all var(--duration-fast);
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
}

.modal-body {
  flex: 1;
  padding: var(--space-5);
  overflow-y: auto;
}

.detail-section {
  margin-bottom: var(--space-5);
}

.detail-section:last-of-type {
  margin-bottom: 0;
}

.detail-section h5 {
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

/* 概览网格 */
.overview-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-3);
}

.overview-item {
  background: rgba(255, 255, 255, 0.03);
  padding: var(--space-3);
  border-radius: var(--radius-lg);
  text-align: center;
}

.overview-value {
  font-size: var(--text-2xl);
  font-weight: 700;
  color: #fff;
  line-height: 1.2;
}

.overview-value.critical { color: #f0a08d; }
.overview-value.high { color: #f5b09e; }
.overview-value.medium { color: #f0d4a0; }
.overview-value.low { color: #93d0bd; }

.overview-label {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
  margin-top: 4px;
}

/* 风险构成 */
.risk-composition {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.composition-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.composition-label {
  width: 80px;
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.7);
  flex-shrink: 0;
}

.composition-bar {
  flex: 1;
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.composition-fill {
  height: 100%;
  border-radius: var(--radius-full);
  transition: width var(--duration-normal);
}

.composition-value {
  width: 40px;
  font-size: var(--text-xs);
  font-weight: 600;
  color: #fff;
  text-align: right;
}

/* 风险点列表 */
.risk-points {
  list-style: none;
  padding: 0;
  margin: 0;
}

.risk-points li {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  padding: var(--space-2) 0;
  font-size: var(--text-sm);
  color: #f0a08d;
  border-bottom: 1px solid rgba(179, 58, 58, 0.1);
}

.risk-points li:last-child { border-bottom: none; }

/* 建议列表 */
.suggestion-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.suggestion-list li {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  padding: var(--space-2) 0;
  font-size: var(--text-sm);
  color: #93d0bd;
  border-bottom: 1px solid rgba(90, 138, 107, 0.1);
}

.suggestion-list li:last-child { border-bottom: none; }

/* 弹窗按钮 */
.modal-footer {
  padding: var(--space-5);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  justify-content: flex-end;
  gap: var(--space-3);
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

.btn-primary {
  background: linear-gradient(135deg, #C68B39, #8B6914);
  color: #0C0A08;
  border: none;
}

.btn-primary:hover {
  background: linear-gradient(135deg, #D4A574, #C68B39);
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(198, 137, 57, 0.3);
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
  .heatmap-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .overview-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .composition-label {
    width: 60px;
  }
}

@media (max-width: 480px) {
  .heatmap-grid {
    grid-template-columns: 1fr;
  }
}
</style>