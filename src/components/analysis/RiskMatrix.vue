<template>
  <div class="risk-matrix-card">
    <div class="card-header">
      <h3>
        <MatrixIcon />
        风险矩阵分析
      </h3>
      <p>风险等级 = 发生概率 × 影响程度</p>
    </div>
    
    <div class="matrix-container">
      <div class="matrix-legend">
        <div class="legend-item critical">
          <span class="legend-color"></span>
          <span>极高风险</span>
        </div>
        <div class="legend-item high">
          <span class="legend-color"></span>
          <span>高风险</span>
        </div>
        <div class="legend-item medium">
          <span class="legend-color"></span>
          <span>中风险</span>
        </div>
        <div class="legend-item low">
          <span class="legend-color"></span>
          <span>低风险</span>
        </div>
      </div>
      
      <div class="matrix-grid">
        <div 
          v-for="(row, rowIndex) in matrixData" 
          :key="rowIndex"
          class="matrix-row"
        >
          <div 
            v-for="(cell, colIndex) in row" 
            :key="colIndex"
            class="matrix-cell"
            :class="cell.level"
            @click="showRiskDetail(cell)"
            @mouseenter="hoveredCell = { row: rowIndex, col: colIndex }"
            @mouseleave="hoveredCell = null"
          >
            <div v-if="cell.count > 0" class="cell-content">
              <span class="cell-count">{{ cell.count }}</span>
              <span class="cell-label">{{ cell.label }}</span>
            </div>
            <div v-else class="cell-empty">
              <span class="empty-text">-</span>
            </div>
          </div>
        </div>
      </div>
      
      <div class="matrix-axis">
        <div class="axis-label x-axis">发生概率 →</div>
        <div class="axis-label y-axis">影响程度 ↑</div>
      </div>
      
      <div class="matrix-labels">
        <div class="y-labels">
          <span>极高</span>
          <span>高</span>
          <span>中</span>
          <span>低</span>
        </div>
        <div class="x-labels">
          <span>低</span>
          <span>中</span>
          <span>高</span>
          <span>极高</span>
        </div>
      </div>
    </div>

    <!-- 详情弹窗 -->
    <div v-if="selectedCell" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <div class="modal-title-row">
            <h4>{{ selectedCell.riskType }}</h4>
            <span class="risk-badge" :class="selectedCell.level">{{ getLevelText(selectedCell.level) }}</span>
          </div>
          <button class="close-btn" @click="closeModal">
            <XIcon />
          </button>
        </div>
        
        <div class="modal-body">
          <div class="detail-section">
            <h5>风险描述</h5>
            <p>{{ selectedCell.description }}</p>
          </div>
          
          <div class="detail-section">
            <h5>风险指标</h5>
            <div class="metrics-grid">
              <div class="metric-item">
                <span class="metric-label">风险数量</span>
                <span class="metric-value">{{ selectedCell.count }} 项</span>
              </div>
              <div class="metric-item">
                <span class="metric-label">发生概率</span>
                <span class="metric-value">{{ selectedCell.probability }}%</span>
              </div>
              <div class="metric-item">
                <span class="metric-label">影响程度</span>
                <span class="metric-value">{{ selectedCell.impact }}</span>
              </div>
              <div class="metric-item">
                <span class="metric-label">风险等级</span>
                <span class="metric-value">{{ getLevelText(selectedCell.level) }}</span>
              </div>
            </div>
          </div>
          
          <div class="detail-section">
            <h5>潜在后果</h5>
            <ul class="consequence-list">
              <li v-for="(item, index) in selectedCell.consequences" :key="index">
                <AlertCircleIcon />
                {{ item }}
              </li>
            </ul>
          </div>
          
          <div class="detail-section">
            <h5>应对建议</h5>
            <ul class="suggestion-list">
              <li v-for="(item, index) in selectedCell.suggestions" :key="index">
                <CheckCircleIcon />
                {{ item }}
              </li>
            </ul>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn btn-primary" @click="closeModal">
            <CheckIcon />
            已了解
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const MatrixIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="21" x2="9" y2="3"/><line x1="15" y1="21" x2="15" y2="3"/><line x1="21" y1="9" x2="3" y2="9"/><line x1="21" y1="15" x2="3" y2="15"/></svg>`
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

const CheckIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
}

const hoveredCell = ref(null)
const selectedCell = ref(null)

const matrixData = ref([
  [
    { 
      count: 3, 
      level: 'critical', 
      label: '合规', 
      riskType: '法律合规风险',
      probability: 85,
      impact: '极高',
      description: '涉及跨境矿业运营的法律法规合规问题，包括合同合规、审批流程、许可证管理等方面的风险。',
      consequences: [
        '法律诉讼风险增加',
        '项目审批延迟',
        '罚款及行政处罚',
        '业务运营受限'
      ],
      suggestions: [
        '建立合规审查机制',
        '定期法律风险评估',
        '聘请专业法律顾问',
        '完善合同管理体系'
      ]
    },
    { 
      count: 5, 
      level: 'critical', 
      label: '财务', 
      riskType: '资金跨境风险',
      probability: 80,
      impact: '极高',
      description: '跨境资金流动、外汇管制、汇率波动等方面的风险，直接影响企业资金运作。',
      consequences: [
        '资金周转困难',
        '汇兑损失增加',
        '融资成本上升',
        '现金流不稳定'
      ],
      suggestions: [
        '建立外汇风险管理',
        '多元化融资渠道',
        '使用金融衍生品对冲',
        '优化资金调度'
      ]
    },
    { 
      count: 2, 
      level: 'high', 
      label: '运营', 
      riskType: '供应链风险',
      probability: 65,
      impact: '高',
      description: '全球供应链中断、物流延误、供应商违约等风险。',
      consequences: [
        '原材料供应中断',
        '交付延迟',
        '成本上升',
        '客户流失'
      ],
      suggestions: [
        '多元化供应商',
        '建立安全库存',
        '供应链可视化',
        '应急计划制定'
      ]
    },
    { 
      count: 1, 
      level: 'high', 
      label: '市场', 
      riskType: '价格波动风险',
      probability: 55,
      impact: '高',
      description: '大宗商品价格剧烈波动，影响企业盈利能力。',
      consequences: [
        '利润压缩',
        '项目估值下降',
        '投资回报降低',
        '市场竞争力减弱'
      ],
      suggestions: [
        '价格风险管理',
        '长期合同锁定',
        '产品多元化',
        '成本控制优化'
      ]
    }
  ],
  [
    { 
      count: 4, 
      level: 'high', 
      label: '税务', 
      riskType: '跨境税务风险',
      probability: 70,
      impact: '高',
      description: '跨境税务合规、双重征税、税收协定适用等复杂税务问题。',
      consequences: [
        '税务处罚',
        '额外税负',
        '税务争议',
        '现金流压力'
      ],
      suggestions: [
        '税务筹划优化',
        '利用税收协定',
        '税务合规审查',
        '专业税务咨询'
      ]
    },
    { 
      count: 8, 
      level: 'high', 
      label: '外汇', 
      riskType: '汇率风险',
      probability: 75,
      impact: '高',
      description: '主要货币汇率波动对企业财务状况的影响。',
      consequences: [
        '汇兑损失',
        '财务报表波动',
        '预算偏差',
        '投资者信心影响'
      ],
      suggestions: [
        '汇率风险对冲',
        '货币多元化',
        '定价策略调整',
        '财务预测优化'
      ]
    },
    { 
      count: 6, 
      level: 'medium', 
      label: '合同', 
      riskType: '合同合规风险',
      probability: 50,
      impact: '中',
      description: '合同条款不完善、履约风险、争议解决机制不健全等问题。',
      consequences: [
        '合同纠纷',
        '赔偿责任',
        '商业信誉受损',
        '合作关系破裂'
      ],
      suggestions: [
        '合同模板标准化',
        '合同审查流程',
        '争议解决条款完善',
        '合同管理系统'
      ]
    },
    { 
      count: 3, 
      level: 'medium', 
      label: '用工', 
      riskType: '劳动合规风险',
      probability: 45,
      impact: '中',
      description: '跨境用工、劳务派遣、劳动法规遵守等方面的风险。',
      consequences: [
        '劳动争议',
        '员工流失',
        '监管处罚',
        '企业文化影响'
      ],
      suggestions: [
        '劳动合规审查',
        '员工培训',
        '薪酬福利合规',
        '劳动关系管理'
      ]
    }
  ],
  [
    { 
      count: 5, 
      level: 'medium', 
      label: '环保', 
      riskType: 'ESG合规风险',
      probability: 55,
      impact: '中',
      description: '环境合规、碳排放、可持续发展等方面的要求日益严格。',
      consequences: [
        '环保处罚',
        '项目停工',
        '声誉风险',
        '融资受限'
      ],
      suggestions: [
        'ESG管理体系建设',
        '碳足迹评估',
        '环保技术投入',
        '可持续发展报告'
      ]
    },
    { 
      count: 7, 
      level: 'medium', 
      label: '安全', 
      riskType: '安全生产风险',
      probability: 60,
      impact: '中',
      description: '矿山安全、作业环境、事故预防等方面的风险。',
      consequences: [
        '安全事故',
        '人员伤亡',
        '停产整顿',
        '法律责任'
      ],
      suggestions: [
        '安全管理制度',
        '隐患排查治理',
        '员工安全培训',
        '应急预案演练'
      ]
    },
    { 
      count: 10, 
      level: 'low', 
      label: '数据', 
      riskType: '数据合规风险',
      probability: 35,
      impact: '低',
      description: '数据跨境传输、个人信息保护、数据安全等方面的合规要求。',
      consequences: [
        '数据泄露',
        '监管处罚',
        '客户信任受损',
        '业务限制'
      ],
      suggestions: [
        '数据分类分级',
        '数据安全措施',
        '合规评估',
        '隐私保护制度'
      ]
    },
    { 
      count: 8, 
      level: 'low', 
      label: '知识产权', 
      riskType: 'IP保护风险',
      probability: 30,
      impact: '低',
      description: '专利、商标、商业秘密等知识产权的保护和管理。',
      consequences: [
        '知识产权侵权',
        '研发成果流失',
        '市场竞争劣势',
        '法律诉讼'
      ],
      suggestions: [
        'IP战略规划',
        '专利申请保护',
        '保密协议',
        'IP监控预警'
      ]
    }
  ],
  [
    { 
      count: 6, 
      level: 'low', 
      label: '品牌', 
      riskType: '声誉风险',
      probability: 25,
      impact: '低',
      description: '企业品牌形象、公众舆论、社会责任等方面的声誉管理。',
      consequences: [
        '品牌价值下降',
        '客户流失',
        '投资者信心影响',
        '媒体负面报道'
      ],
      suggestions: [
        '舆情监测',
        '危机公关预案',
        '社会责任活动',
        '品牌维护'
      ]
    },
    { 
      count: 4, 
      level: 'low', 
      label: '合规培训', 
      riskType: '培训风险',
      probability: 20,
      impact: '低',
      description: '员工合规意识培训、知识更新、能力提升等方面的管理。',
      consequences: [
        '合规意识薄弱',
        '违规行为增加',
        '监管处罚',
        '企业文化缺失'
      ],
      suggestions: [
        '定期合规培训',
        '培训效果评估',
        '合规文化建设',
        '知识管理系统'
      ]
    },
    { 
      count: 9, 
      level: 'low', 
      label: '审计', 
      riskType: '内部审计风险',
      probability: 15,
      impact: '低',
      description: '内部审计、内部控制、风险管理体系的完善程度。',
      consequences: [
        '内控缺陷',
        '舞弊风险',
        '审计整改滞后',
        '监管关注'
      ],
      suggestions: [
        '内部审计制度',
        '内控评价',
        '风险评估',
        '持续改进'
      ]
    },
    { 
      count: 12, 
      level: 'low', 
      label: '报告', 
      riskType: '合规报告风险',
      probability: 10,
      impact: '低',
      description: '合规报告编制、披露要求、信息报送等方面的管理。',
      consequences: [
        '报告延误',
        '信息错误',
        '监管处罚',
        '投资者质疑'
      ],
      suggestions: [
        '报告模板标准化',
        '数据质量管理',
        '报告审核流程',
        '披露时间表'
      ]
    }
  ]
])

const getLevelText = (level) => {
  const texts = {
    critical: '极高风险',
    high: '高风险',
    medium: '中风险',
    low: '低风险'
  }
  return texts[level] || level
}

const showRiskDetail = (cell) => {
  if (cell.count > 0) {
    selectedCell.value = cell
  }
}

const closeModal = () => {
  selectedCell.value = null
}
</script>

<style scoped>
.risk-matrix-card {
  background: rgba(26, 24, 20, 0.85);
  border-radius: var(--radius-xl);
  padding: var(--space-6);
  border: 1px solid rgba(198, 93, 59, 0.2);
  position: relative;
  overflow: hidden;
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

.matrix-legend {
  display: flex;
  gap: var(--space-4);
  margin-bottom: var(--space-4);
  flex-wrap: wrap;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.8);
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: var(--radius-sm);
}

.legend-item.critical .legend-color { background: #B33A3A; }
.legend-item.high .legend-color { background: #C65D3B; }
.legend-item.medium .legend-color { background: #C68B39; }
.legend-item.low .legend-color { background: #5A8A6B; }

.matrix-container {
  position: relative;
  padding: var(--space-4);
}

.matrix-grid {
  display: flex;
  flex-direction: column;
  gap: 4px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: var(--radius-lg);
  padding: var(--space-3);
}

.matrix-row {
  display: flex;
  gap: 4px;
}

.matrix-cell {
  flex: 1;
  aspect-ratio: 1;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-out-expo);
  position: relative;
  min-height: 70px;
}

.matrix-cell:hover {
  transform: scale(1.08);
  z-index: 10;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
}

.matrix-cell.critical { 
  background: rgba(179, 58, 58, 0.35); 
  border: 1px solid rgba(179, 58, 58, 0.4);
}
.matrix-cell.high { 
  background: rgba(198, 93, 59, 0.3); 
  border: 1px solid rgba(198, 93, 59, 0.35);
}
.matrix-cell.medium { 
  background: rgba(198, 139, 57, 0.25); 
  border: 1px solid rgba(198, 139, 57, 0.3);
}
.matrix-cell.low { 
  background: rgba(90, 138, 107, 0.25); 
  border: 1px solid rgba(90, 138, 107, 0.3);
}

.cell-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: var(--space-2);
}

.cell-count {
  font-size: var(--text-xl);
  font-weight: 700;
  color: #fff;
  line-height: 1.2;
}

.cell-label {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.85);
  margin-top: 4px;
}

.cell-empty {
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-text {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.2);
}

.matrix-axis {
  position: absolute;
  bottom: -32px;
  right: var(--space-4);
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.axis-label {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
}

.x-axis {
  margin-right: var(--space-6);
}

.y-axis {
  writing-mode: vertical-rl;
  text-orientation: mixed;
  margin-top: var(--space-2);
}

.matrix-labels {
  position: absolute;
  top: var(--space-4);
  left: 0;
  right: 0;
  bottom: var(--space-4);
  pointer-events: none;
}

.y-labels {
  position: absolute;
  left: -50px;
  top: var(--space-3);
  display: flex;
  flex-direction: column;
  justify-content: space-around;
  height: calc(100% - var(--space-6));
}

.y-labels span {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
  text-align: right;
}

.x-labels {
  position: absolute;
  bottom: -28px;
  left: var(--space-3);
  right: 0;
  display: flex;
  justify-content: space-around;
}

.x-labels span {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
}

/* 弹窗样式 */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.8);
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
  max-width: 600px;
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
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.detail-section p {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.6;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-4);
}

.metric-item {
  background: rgba(255, 255, 255, 0.03);
  padding: var(--space-3);
  border-radius: var(--radius-lg);
}

.metric-label {
  display: block;
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 4px;
}

.metric-value {
  display: block;
  font-size: var(--text-base);
  font-weight: 600;
  color: #fff;
}

.consequence-list,
.suggestion-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.consequence-list li,
.suggestion-list li {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  padding: var(--space-2) 0;
  font-size: var(--text-sm);
  line-height: 1.5;
}

.consequence-list li { 
  color: #f0a08d; 
  border-bottom: 1px solid rgba(179, 58, 58, 0.1);
}
.consequence-list li:last-child { border-bottom: none; }

.suggestion-list li { 
  color: #93d0bd; 
  border-bottom: 1px solid rgba(90, 138, 107, 0.1);
}
.suggestion-list li:last-child { border-bottom: none; }

.modal-footer {
  padding: var(--space-5);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  justify-content: flex-end;
}

.modal-footer .btn {
  padding: var(--space-3) var(--space-6);
  font-size: var(--text-sm);
}

.btn-primary {
  background: linear-gradient(135deg, #C68B39, #8B6914);
  color: #0C0A08;
  border: none;
  border-radius: var(--radius-full);
  font-weight: 600;
  cursor: pointer;
  transition: all var(--duration-fast);
}

.btn-primary:hover {
  background: linear-gradient(135deg, #D4A574, #C68B39);
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(198, 137, 57, 0.3);
}
</style>