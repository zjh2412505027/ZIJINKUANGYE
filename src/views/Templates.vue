<template>
  <div class="templates-page">
    <!-- 矿业动态背景 -->
    <MiningBackground />
    
    <!-- 页面头部 -->
    <header class="page-header">
      <div class="container">
        <div class="header-content">
          <h1 class="page-title">合规模板</h1>
          <p class="page-desc">提供可直接使用的合规工具，降低合规操作门槛</p>
        </div>
      </div>
    </header>

    <!-- 模板分类 -->
    <section class="templates-section">
      <div class="container">
        <div class="templates-tabs">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            class="tab-btn"
            :class="{ 'is-active': activeTab === tab.id }"
            @click="activeTab = tab.id"
          >
            <component :is="tab.icon" class="tab-icon" />
            <span>{{ tab.label }}</span>
            <span class="tab-count">{{ tab.count }}</span>
          </button>
        </div>

        <div class="templates-grid">
          <div
            v-for="template in filteredTemplates"
            :key="template.id"
            class="template-card card card-hover"
          >
            <div class="template-header">
              <div class="template-icon" :style="{ background: template.color }">
                <component :is="template.icon" />
              </div>
              <span class="template-badge" :class="template.badgeClass">
                {{ template.badge }}
              </span>
            </div>

            <h3 class="template-title">{{ template.name }}</h3>
            <p class="template-desc">{{ template.description }}</p>

            <div class="template-meta">
              <span class="meta-item">
                <FileIcon />
                {{ template.itemCount }} 项
              </span>
              <span class="meta-item">
                <ClockIcon />
                {{ template.updateCycle }}
              </span>
            </div>

            <div class="template-actions">
              <button class="btn btn-primary" @click="downloadTemplate(template)">
                <DownloadIcon />
                下载模板
              </button>
              <button class="btn btn-secondary" @click="openPreview(template)">
                <EyeIcon />
                预览
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 预览模态框 -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="previewOpen" class="preview-modal" @click.self="previewOpen = false">
          <div class="preview-container">
            <div class="preview-header">
              <h3 class="preview-title">{{ previewTemplate?.name }}</h3>
              <button class="preview-close" @click="previewOpen = false">
                <CloseIcon />
              </button>
            </div>
            <div class="preview-body">
              <div class="preview-section">
                <h4>模板说明</h4>
                <p>{{ previewTemplate?.description }}</p>
              </div>
              <div class="preview-section">
                <h4>包含项目 ({{ previewTemplate?.itemCount }} 项)</h4>
                <ul class="preview-items">
                  <li v-for="(item, index) in previewTemplate?.items" :key="index">
                    <CheckIcon class="item-check" />
                    {{ item }}
                  </li>
                </ul>
              </div>
            </div>
            <div class="preview-footer">
              <button class="btn btn-primary" @click="downloadTemplate(previewTemplate)">
                <DownloadIcon />
                下载模板
              </button>
              <button class="btn btn-secondary" @click="previewOpen = false">
                关闭
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, h } from 'vue'
import MiningBackground from '../components/layout/MiningBackground.vue'

// 图标组件
const ClipboardIcon = {
  render: () => h('svg', { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2' }),
    h('rect', { x: 8, y: 2, width: 8, height: 4, rx: 1, ry: 1 })
  ])
}

const ChecklistIcon = {
  render: () => h('svg', { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('polyline', { points: '9 11 12 14 22 4' }),
    h('path', { d: 'M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11' })
  ])
}

const FileTextIcon = {
  render: () => h('svg', { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' }),
    h('polyline', { points: '14 2 14 8 20 8' }),
    h('line', { x1: 16, y1: 13, x2: 8, y2: 13 }),
    h('line', { x1: 16, y1: 17, x2: 8, y2: 17 }),
    h('polyline', { points: '10 9 9 9 8 9' })
  ])
}

const TableIcon = {
  render: () => h('svg', { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('rect', { x: 3, y: 3, width: 18, height: 18, rx: 2, ry: 2 }),
    h('line', { x1: 3, y1: 9, x2: 21, y2: 9 }),
    h('line', { x1: 3, y1: 15, x2: 21, y2: 15 }),
    h('line', { x1: 9, y1: 3, x2: 9, y2: 21 })
  ])
}

const FileIcon = {
  render: () => h('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' }),
    h('polyline', { points: '14 2 14 8 20 8' })
  ])
}

const ClockIcon = {
  render: () => h('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('circle', { cx: 12, cy: 12, r: 10 }),
    h('polyline', { points: '12 6 12 12 16 14' })
  ])
}

const DownloadIcon = {
  render: () => h('svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }),
    h('polyline', { points: '7 10 12 15 17 10' }),
    h('line', { x1: 12, y1: 15, x2: 12, y2: 3 })
  ])
}

const EyeIcon = {
  render: () => h('svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z' }),
    h('circle', { cx: 12, cy: 12, r: 3 })
  ])
}

const CloseIcon = {
  render: () => h('svg', { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('line', { x1: 18, y1: 6, x2: 6, y2: 18 }),
    h('line', { x1: 6, y1: 6, x2: 18, y2: 18 })
  ])
}

const CheckIcon = {
  render: () => h('svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('polyline', { points: '20 6 9 17 4 12' })
  ])
}

const ShieldIcon = {
  render: () => h('svg', { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' })
  ])
}

const AlertIcon = {
  render: () => h('svg', { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('circle', { cx: 12, cy: 12, r: 10 }),
    h('line', { x1: 12, y1: 8, x2: 12, y2: 12 }),
    h('line', { x1: 12, y1: 16, x2: 12.01, y2: 16 })
  ])
}

const CheckSquareIcon = {
  render: () => h('svg', { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('polyline', { points: '9 11 12 14 22 4' }),
    h('path', { d: 'M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11' })
  ])
}

const FileSpreadsheetIcon = {
  render: () => h('svg', { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' }),
    h('polyline', { points: '14 2 14 8 20 8' }),
    h('line', { x1: 8, y1: 13, x2: 16, y2: 13 }),
    h('line', { x1: 8, y1: 17, x2: 16, y2: 17 })
  ])
}

const activeTab = ref('checklist')
const previewOpen = ref(false)
const previewTemplate = ref(null)

// 预览和下载功能
function openPreview(template) {
  previewTemplate.value = template
  previewOpen.value = true
}

function downloadTemplate(template) {
  // 模拟下载 - 创建模拟文件内容
  const content = `${template.name}\n\n${template.description}\n\n包含项目：\n${template.items.map((item, i) => `${i + 1}. ${item}`).join('\n')}`
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${template.name}.txt`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

const tabs = [
  { id: 'checklist', label: '检查清单', icon: ChecklistIcon, count: 5 },
  { id: 'report', label: '报告模板', icon: FileTextIcon, count: 4 },
  { id: 'form', label: '表格表单', icon: TableIcon, count: 3 },
]

const templates = [
  {
    id: 'checklist-1',
    category: 'checklist',
    name: '跨境资金合规检查清单',
    description: '涵盖外汇管理、资金池、反洗钱等关键合规检查项',
    itemCount: 24,
    updateCycle: '季度更新',
    icon: ShieldIcon,
    color: 'rgba(198, 93, 59, 0.15)',
    badge: '热门',
    badgeClass: 'badge-hot',
    items: [
      '外汇账户开户资质审核',
      '资金池业务备案情况',
      '大额跨境收支申报记录',
      '反洗钱客户尽职调查',
      '制裁名单筛查机制',
      '跨境支付真实性审核',
      '结售汇额度使用情况',
      '跨境资金流动监测报告'
    ]
  },
  {
    id: 'checklist-2',
    category: 'checklist',
    name: '供应商尽职调查清单',
    description: '针对矿业供应链供应商的背景调查与风险评估',
    itemCount: 18,
    updateCycle: '半年更新',
    icon: AlertIcon,
    color: 'rgba(139, 105, 20, 0.15)',
    badge: '推荐',
    badgeClass: 'badge-new',
    items: [
      '供应商营业执照核实',
      '股权结构与关联方识别',
      '财务状况与信用评估',
      '环保与安全生产资质',
      '冲突矿产供应链追溯',
      '反腐败与商业道德承诺',
      '国际制裁合规声明',
      '定期审计与评估记录'
    ]
  },
  {
    id: 'checklist-3',
    category: 'checklist',
    name: '数据出境安全评估清单',
    description: '个人信息保护法合规检查与数据出境评估',
    itemCount: 15,
    updateCycle: '年度更新',
    icon: CheckSquareIcon,
    color: 'rgba(107, 142, 125, 0.15)',
    badge: '必备',
    badgeClass: 'badge-required',
    items: [
      '数据出境目的与必要性说明',
      '数据类型与敏感程度分类',
      '境外接收方安全保障能力',
      '数据传输安全措施',
      '个人信息主体告知同意',
      '数据存储期限与处理方式',
      '安全评估报告编制',
      '网信部门申报与备案'
    ]
  },
  {
    id: 'report-1',
    category: 'report',
    name: '月度合规报告模板',
    description: '标准化的月度合规工作汇总报告格式',
    itemCount: 12,
    updateCycle: '月度更新',
    icon: FileTextIcon,
    color: 'rgba(159, 131, 183, 0.15)',
    badge: '标准',
    badgeClass: 'badge-standard',
    items: [
      '本月合规工作概述',
      '新增政策法规汇总',
      '风险预警与处置情况',
      '合规培训与宣传开展',
      '内部审计发现与整改',
      '外部监管检查应对',
      '合规指标完成情况',
      '下月工作计划重点'
    ]
  },
  {
    id: 'report-2',
    category: 'report',
    name: 'ESG合规年度报告模板',
    description: '环境、社会、治理信息披露报告标准格式',
    itemCount: 28,
    updateCycle: '年度更新',
    icon: FileSpreadsheetIcon,
    color: 'rgba(90, 138, 107, 0.15)',
    badge: '年度',
    badgeClass: 'badge-new',
    items: [
      '环境保护措施与成效',
      '碳排放与能源消耗数据',
      '废弃物管理与资源回收',
      '社区沟通与公益投入',
      '员工权益与职业健康',
      '供应链劳工权益审核',
      '董事会结构与独立性',
      '商业道德与反腐败政策'
    ]
  },
  {
    id: 'form-1',
    category: 'form',
    name: '交易对手筛查表',
    description: '用于跨境交易对手制裁风险筛查的标准化表格',
    itemCount: 8,
    updateCycle: '实时更新',
    icon: CheckSquareIcon,
    color: 'rgba(179, 58, 58, 0.15)',
    badge: '高风险',
    badgeClass: 'badge-hot',
    items: [
      '交易对手全称与简称',
      '注册地与经营地',
      '股权结构与实际控制人',
      'OFAC制裁名单筛查',
      '联合国制裁名单筛查',
      '欧盟制裁名单筛查',
      '当地制裁名单筛查',
      '高管与关联方筛查'
    ]
  },
]

const filteredTemplates = computed(() => {
  return templates.filter(t => t.category === activeTab.value)
})
</script>

<style scoped>
.templates-page {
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

/* 模板区域 */
.templates-section {
  padding: var(--space-12) 0 var(--space-24);
}

.templates-tabs {
  display: flex;
  gap: var(--space-2);
  margin-bottom: var(--space-8);
  padding: var(--space-2);
  background: var(--color-bg-soft);
  border-radius: var(--radius-xl);
  width: fit-content;
}

.tab-btn {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-6);
  border-radius: var(--radius-lg);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-text-secondary);
  transition: all var(--duration-fast) var(--ease-out-expo);
}

.tab-btn:hover {
  color: var(--color-text-primary);
}

.tab-btn.is-active {
  background: var(--color-bg-card);
  color: var(--color-accent-primary);
  box-shadow: var(--shadow-sm);
}

.tab-icon {
  width: 18px;
  height: 18px;
}

.tab-count {
  padding: var(--space-1) var(--space-2);
  background: var(--color-bg-soft);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: 700;
}

.tab-btn.is-active .tab-count {
  background: var(--color-accent-primary-light);
  color: var(--color-accent-primary);
}

.templates-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-6);
}

.template-card {
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.template-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.template-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-accent-primary);
}

.template-badge {
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: 700;
}

.badge-hot {
  background: rgba(179, 58, 58, 0.1);
  color: var(--color-risk-high);
}

.badge-new {
  background: var(--color-accent-primary-light);
  color: var(--color-accent-primary);
}

.badge-required {
  background: rgba(139, 105, 20, 0.1);
  color: var(--color-accent-secondary);
}

.badge-standard {
  background: rgba(107, 142, 125, 0.1);
  color: var(--color-accent-sage);
}

.template-title {
  font-size: var(--text-lg);
  font-weight: 700;
  color: var(--color-text-primary);
}

.template-desc {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: var(--leading-relaxed);
  flex: 1;
}

.template-meta {
  display: flex;
  gap: var(--space-4);
  padding: var(--space-3) 0;
  border-top: 1px solid var(--color-border);
}

.meta-item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.template-actions {
  display: flex;
  gap: var(--space-3);
  margin-top: auto;
}

.template-actions .btn {
  flex: 1;
  justify-content: center;
}

/* 响应式 */
@media (max-width: 1024px) {
  .templates-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .templates-tabs {
    width: 100%;
    overflow-x: auto;
  }

  .templates-grid {
    grid-template-columns: 1fr;
  }
}

/* 预览模态框 */
.preview-modal {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-4);
  background: var(--color-overlay);
  backdrop-filter: blur(4px);
}

.preview-container {
  width: 100%;
  max-width: 600px;
  max-height: 80vh;
  background: var(--color-bg-card);
  border-radius: var(--radius-2xl);
  box-shadow: var(--shadow-2xl);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-5) var(--space-6);
  border-bottom: 1px solid var(--color-border);
}

.preview-title {
  font-size: var(--text-lg);
  font-weight: 700;
  color: var(--color-text-primary);
}

.preview-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-md);
  color: var(--color-text-muted);
  transition: all var(--duration-fast);
}

.preview-close:hover {
  background: var(--color-bg-soft);
  color: var(--color-text-primary);
}

.preview-body {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-6);
}

.preview-section {
  margin-bottom: var(--space-6);
}

.preview-section:last-child {
  margin-bottom: 0;
}

.preview-section h4 {
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-text-secondary);
  margin-bottom: var(--space-3);
  text-transform: uppercase;
  letter-spacing: var(--tracking-wider);
}

.preview-section p {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: var(--leading-relaxed);
}

.preview-items {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.preview-items li {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  color: var(--color-text-primary);
  padding: var(--space-2) var(--space-3);
  background: var(--color-bg-soft);
  border-radius: var(--radius-md);
}

.item-check {
  color: var(--color-risk-low);
  flex-shrink: 0;
}

.preview-footer {
  display: flex;
  gap: var(--space-3);
  padding: var(--space-5) var(--space-6);
  border-top: 1px solid var(--color-border);
}

.preview-footer .btn {
  flex: 1;
  justify-content: center;
}

/* 模态框动画 */
.modal-enter-active,
.modal-leave-active {
  transition: opacity var(--duration-normal) var(--ease-out-expo);
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .preview-container,
.modal-leave-active .preview-container {
  transition: transform var(--duration-normal) var(--ease-out-expo),
              opacity var(--duration-normal) var(--ease-out-expo);
}

.modal-enter-from .preview-container,
.modal-leave-to .preview-container {
  transform: scale(0.95) translateY(20px);
  opacity: 0;
}
</style>
