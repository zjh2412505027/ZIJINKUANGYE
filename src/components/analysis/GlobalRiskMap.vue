<template>
  <div class="global-risk-map-card">
    <div class="card-header">
      <div class="header-left">
        <h3>
          <GlobeIcon />
          全球合规风险地图
        </h3>
        <p>全球矿业项目风险分布与趋势分析</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-sm btn-ghost" @click="refreshData">
          <RefreshIcon />
          刷新数据
        </button>
      </div>
    </div>

    <!-- 控制面板 -->
    <div class="map-controls">
      <div class="control-group">
        <label>风险类型</label>
        <div class="btn-group">
          <button 
            v-for="type in riskTypes" 
            :key="type.id"
            class="btn btn-sm"
            :class="selectedRiskType === type.id ? 'btn-primary' : 'btn-ghost'"
            @click="selectedRiskType = type.id"
          >
            {{ type.label }}
          </button>
        </div>
      </div>
      
      <div class="control-group">
        <label>时间范围</label>
        <div class="time-slider">
          <input 
            type="range" 
            min="0" 
            :max="timePoints.length - 1" 
            v-model="selectedTimeIndex"
            class="slider"
          />
          <div class="time-labels">
            <span>{{ timePoints[0]?.label }}</span>
            <span class="current-time">{{ currentTimeLabel }}</span>
            <span>{{ timePoints[timePoints.length - 1]?.label }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 地图容器 -->
    <div class="map-container" ref="mapContainer">
      <div ref="chartRef" class="chart-wrapper"></div>
      
      <!-- 加载状态 -->
      <div v-if="isLoading" class="loading-overlay">
        <div class="loading-spinner"></div>
        <span>加载地图数据...</span>
      </div>
    </div>

    <!-- 底部统计 -->
    <div class="map-stats">
      <div class="stat-item">
        <span class="stat-value">{{ totalProjects }}</span>
        <span class="stat-label">项目总数</span>
      </div>
      <div class="stat-divider"></div>
      <div class="stat-item">
        <span class="stat-value high">{{ highRiskCount }}</span>
        <span class="stat-label">高风险区域</span>
      </div>
      <div class="stat-divider"></div>
      <div class="stat-item">
        <span class="stat-value medium">{{ mediumRiskCount }}</span>
        <span class="stat-label">中风险区域</span>
      </div>
      <div class="stat-divider"></div>
      <div class="stat-item">
        <span class="stat-value low">{{ lowRiskCount }}</span>
        <span class="stat-label">低风险区域</span>
      </div>
      <div class="stat-divider"></div>
      <div class="stat-item">
        <span class="stat-value">{{ activeCountries }}</span>
        <span class="stat-label">覆盖国家</span>
      </div>
    </div>

    <!-- 区域排名 -->
    <div class="region-ranking">
      <div class="ranking-header">
        <h4>风险区域TOP10</h4>
        <span class="ranking-period">{{ currentTimeLabel }}</span>
      </div>
      <div class="ranking-list">
        <div 
          v-for="(region, index) in topRiskRegions" 
          :key="region.id"
          class="ranking-item"
          @click="focusRegion(region)"
        >
          <span class="ranking-number" :class="getRiskClass(region.riskLevel)">
            {{ index + 1 }}
          </span>
          <div class="region-info">
            <span class="region-name">{{ region.name }}</span>
            <div class="risk-bar">
              <div 
                class="risk-fill" 
                :class="region.riskLevel"
                :style="{ width: region.riskValue + '%' }"
              ></div>
            </div>
          </div>
          <span class="risk-value" :class="region.riskLevel">
            {{ region.riskValue.toFixed(1) }}
          </span>
        </div>
      </div>
    </div>

    <!-- 详情弹窗 -->
    <Transition name="modal">
      <div v-if="selectedRegion" class="detail-modal" @click.self="selectedRegion = null">
        <div class="modal-content">
          <div class="modal-header">
            <div class="region-badge" :class="selectedRegion.riskLevel">
              {{ getRiskLevelText(selectedRegion.riskLevel) }}
            </div>
            <button class="close-btn" @click="selectedRegion = null">
              <XIcon />
            </button>
          </div>
          
          <div class="modal-body">
            <h3 class="region-title">{{ selectedRegion.name }}</h3>
            <p class="region-desc">{{ selectedRegion.description }}</p>
            
            <div class="metrics-grid">
              <div class="metric-card" v-for="metric in selectedRegion.metrics" :key="metric.label">
                <span class="metric-icon" :class="metric.trend">
                  <TrendUpIcon v-if="metric.trend === 'up'" />
                  <TrendDownIcon v-else-if="metric.trend === 'down'" />
                  <MinusIcon v-else />
                </span>
                <div class="metric-content">
                  <span class="metric-value">{{ metric.value }}</span>
                  <span class="metric-label">{{ metric.label }}</span>
                </div>
              </div>
            </div>
            
            <div class="projects-section">
              <h4>相关项目</h4>
              <div class="project-list">
                <div v-for="project in selectedRegion.projects" :key="project.name" class="project-item">
                  <span class="project-name">{{ project.name }}</span>
                  <span class="project-status" :class="project.status">{{ project.statusText }}</span>
                </div>
              </div>
            </div>
            
            <div class="risks-section">
              <h4>主要风险</h4>
              <div class="risk-tags">
                <span v-for="risk in selectedRegion.risks" :key="risk" class="risk-tag" :class="risk.level">
                  {{ risk.name }}
                </span>
              </div>
            </div>
            
            <div class="suggestions-section">
              <h4>应对建议</h4>
              <ul class="suggestion-list">
                <li v-for="(suggestion, index) in selectedRegion.suggestions" :key="index">
                  <CheckCircleIcon />
                  {{ suggestion }}
                </li>
              </ul>
            </div>
          </div>
          
          <div class="modal-footer">
            <button class="btn btn-secondary" @click="selectedRegion = null">关闭</button>
            <button class="btn btn-primary">查看详情</button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import * as echarts from 'echarts/core'
import { MapChart, EffectScatterChart, LinesChart } from 'echarts/charts'
import { 
  VisualMapComponent, 
  TooltipComponent, 
  LegendComponent,
  TitleComponent,
  GeoComponent
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

// 注册ECharts组件
echarts.use([
  MapChart,
  EffectScatterChart,
  LinesChart,
  GeoComponent,
  VisualMapComponent,
  TooltipComponent,
  LegendComponent,
  TitleComponent,
  CanvasRenderer
])

// 图标组件
const GlobeIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`
}

const RefreshIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>`
}

const XIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`
}

const TrendUpIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>`
}

const TrendDownIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></svg>`
}

const MinusIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>`
}

const CheckCircleIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>`
}

// 状态
const chartRef = ref(null)
const mapContainer = ref(null)
const isLoading = ref(true)
const selectedRiskType = ref('overall')
const selectedTimeIndex = ref(4)
const selectedRegion = ref(null)

let chart = null

// 风险类型选项
const riskTypes = [
  { id: 'overall', label: '综合' },
  { id: 'political', label: '政治' },
  { id: 'economic', label: '经济' },
  { id: 'environmental', label: '环境' }
]

// 时间点
const timePoints = [
  { label: '2023Q1', value: '2023-01' },
  { label: '2023Q2', value: '2023-04' },
  { label: '2023Q3', value: '2023-07' },
  { label: '2024Q1', value: '2024-01' },
  { label: '2024Q2', value: '2024-04' },
  { label: '2024Q3', value: '2024-07' },
  { label: '2024Q4', value: '2024-10' },
  { label: '2025Q1', value: '2025-01' }
]

// 当前时间标签
const currentTimeLabel = computed(() => timePoints[selectedTimeIndex.value]?.label || '')

// Mock数据
const mapData = ref({
  regions: [
    {
      id: 'CHN',
      name: '中国',
      riskLevel: 'low',
      riskValue: 2.1,
      description: '海南自贸港政策利好，矿业投资环境稳定',
      risks: [
        { name: '环保合规', level: 'low' },
        { name: '政策稳定性', level: 'low' }
      ],
      metrics: [
        { label: '投资项目', value: '15个', trend: 'up' },
        { label: '风险指数', value: '2.1', trend: 'down' },
        { label: '总投资额', value: '¥50亿', trend: 'up' }
      ],
      projects: [
        { name: '海南铜矿项目', status: 'active', statusText: '进行中' },
        { name: '新疆金矿项目', status: 'active', statusText: '进行中' }
      ],
      suggestions: [
        '充分利用海南自贸港政策优势',
        '加强环保合规管理',
        '关注碳排放政策变化'
      ]
    },
    {
      id: 'AUS',
      name: '澳大利亚',
      riskLevel: 'low',
      riskValue: 1.8,
      description: '成熟矿业市场，监管体系完善',
      risks: [
        { name: '环保法规', level: 'medium' },
        { name: '劳工成本', level: 'medium' }
      ],
      metrics: [
        { label: '投资项目', value: '8个', trend: 'up' },
        { label: '风险指数', value: '1.8', trend: 'stable' },
        { label: '总投资额', value: '$20亿', trend: 'up' }
      ],
      projects: [
        { name: '西澳金矿项目', status: 'active', statusText: '进行中' },
        { name: '昆士兰铜矿项目', status: 'planning', statusText: '规划中' }
      ],
      suggestions: [
        '重视原住民权益协商',
        '加强环保评估',
        '建立本地合规团队'
      ]
    },
    {
      id: 'CAF',
      name: '刚果(金)',
      riskLevel: 'critical',
      riskValue: 4.8,
      description: '资源丰富但安全形势严峻',
      risks: [
        { name: '安全风险', level: 'critical' },
        { name: '政治风险', level: 'high' },
        { name: '腐败风险', level: 'high' }
      ],
      metrics: [
        { label: '投资项目', value: '5个', trend: 'stable' },
        { label: '风险指数', value: '4.8', trend: 'up' },
        { label: '总投资额', value: '$35亿', trend: 'stable' }
      ],
      projects: [
        { name: '科卢韦齐铜矿', status: 'active', statusText: '进行中' },
        { name: '卡莫阿铜矿', status: 'active', statusText: '进行中' }
      ],
      suggestions: [
        '加强安保力量配置',
        '购买政治风险保险',
        '建立本地合作伙伴关系'
      ]
    },
    {
      id: 'ZMB',
      name: '赞比亚',
      riskLevel: 'high',
      riskValue: 3.6,
      description: '矿业政策调整频繁，税务风险较大',
      risks: [
        { name: '税务风险', level: 'high' },
        { name: '政策变动', level: 'high' },
        { name: '电力供应', level: 'medium' }
      ],
      metrics: [
        { label: '投资项目', value: '3个', trend: 'down' },
        { label: '风险指数', value: '3.6', trend: 'up' },
        { label: '总投资额', value: '$15亿', trend: 'stable' }
      ],
      projects: [
        { name: '谦比希铜矿', status: 'active', statusText: '进行中' }
      ],
      suggestions: [
        '优化税务筹划',
        '关注政策变化',
        '考虑电力自建'
      ]
    },
    {
      id: 'CHL',
      name: '智利',
      riskLevel: 'high',
      riskValue: 3.2,
      description: '铜矿资源大国，工会势力强大',
      risks: [
        { name: '劳工风险', level: 'high' },
        { name: '政策不稳定', level: 'medium' },
        { name: '水资源的稀缺', level: 'medium' }
      ],
      metrics: [
        { label: '投资项目', value: '2个', trend: 'up' },
        { label: '风险指数', value: '3.2', trend: 'stable' },
        { label: '总投资额', value: '$25亿', trend: 'up' }
      ],
      projects: [
        { name: '埃尔洛科铜矿', status: 'active', statusText: '进行中' }
      ],
      suggestions: [
        '建立良好劳资关系',
        '关注矿业法修订',
        '水资源循环利用'
      ]
    },
    {
      id: 'PER',
      name: '秘鲁',
      riskLevel: 'high',
      riskValue: 3.8,
      description: '政治不稳定，社会冲突风险高',
      risks: [
        { name: '政治风险', level: 'high' },
        { name: '社区冲突', level: 'high' },
        { name: '政策不确定性', level: 'medium' }
      ],
      metrics: [
        { label: '投资项目', value: '2个', trend: 'stable' },
        { label: '风险指数', value: '3.8', trend: 'up' },
        { label: '总投资额', value: '$18亿', trend: 'stable' }
      ],
      projects: [
        { name: '安塔米纳铜矿', status: 'active', statusText: '进行中' }
      ],
      suggestions: [
        '加强社区沟通',
        '建立危机应对机制',
        '关注大选政策走向'
      ]
    },
    {
      id: 'BRA',
      name: '巴西',
      riskLevel: 'medium',
      riskValue: 2.5,
      description: '铁矿资源丰富，环保要求严格',
      risks: [
        { name: '环保风险', level: 'medium' },
        { name: '原住民权益', level: 'medium' },
        { name: '物流成本', level: 'low' }
      ],
      metrics: [
        { label: '投资项目', value: '4个', trend: 'up' },
        { label: '风险指数', value: '2.5', trend: 'down' },
        { label: '总投资额', value: '$22亿', trend: 'up' }
      ],
      projects: [
        { name: '卡拉加斯铁矿', status: 'active', statusText: '进行中' }
      ],
      suggestions: [
        '重视环境评估',
        '提前处理原住民问题',
        '优化物流方案'
      ]
    },
    {
      id: 'IDN',
      name: '印度尼西亚',
      riskLevel: 'medium',
      riskValue: 2.6,
      description: '镍矿资源丰富，出口政策需关注',
      risks: [
        { name: '政策风险', level: 'medium' },
        { name: '环保法规', level: 'medium' },
        { name: '本地化要求', level: 'low' }
      ],
      metrics: [
        { label: '投资项目', value: '6个', trend: 'up' },
        { label: '风险指数', value: '2.6', trend: 'stable' },
        { label: '总投资额', value: '$30亿', trend: 'up' }
      ],
      projects: [
        { name: '格拉斯贝格铜矿', status: 'active', statusText: '进行中' }
      ],
      suggestions: [
        '建立本地加工能力',
        '加强环保合规',
        '关注镍矿出口政策'
      ]
    },
    {
      id: 'PHL',
      name: '菲律宾',
      riskLevel: 'high',
      riskValue: 3.4,
      description: '矿产资源丰富，许可证延期问题突出',
      risks: [
        { name: '许可风险', level: 'high' },
        { name: '环保风险', level: 'medium' },
        { name: '政策不稳定', level: 'medium' }
      ],
      metrics: [
        { label: '投资项目', value: '3个', trend: 'stable' },
        { label: '风险指数', value: '3.4', trend: 'stable' },
        { label: '总投资额', value: '$12亿', trend: 'stable' }
      ],
      projects: [
        { name: '坦坎铜矿', status: 'active', statusText: '进行中' }
      ],
      suggestions: [
        '提前准备许可申请',
        '加强环保投入',
        '建立良好社区关系'
      ]
    },
    {
      id: 'ZAF',
      name: '南非',
      riskLevel: 'medium',
      riskValue: 2.8,
      description: '基础设施完善，但劳工问题突出',
      risks: [
        { name: '劳工风险', level: 'high' },
        { name: '电力供应', level: 'medium' },
        { name: '政策稳定性', level: 'low' }
      ],
      metrics: [
        { label: '投资项目', value: '2个', trend: 'stable' },
        { label: '风险指数', value: '2.8', trend: 'stable' },
        { label: '总投资额', value: '$10亿', trend: 'stable' }
      ],
      projects: [
        { name: '锰矿项目', status: 'active', statusText: '进行中' }
      ],
      suggestions: [
        '建立良好劳资关系',
        '备用电源方案',
        '关注矿业宪章变化'
      ]
    },
    {
      id: 'MNG',
      name: '蒙古',
      riskLevel: 'medium',
      riskValue: 2.4,
      description: '煤矿资源丰富，基础设施待完善',
      risks: [
        { name: '基础设施', level: 'medium' },
        { name: '政策执行', level: 'medium' },
        { name: '矿权纠纷', level: 'low' }
      ],
      metrics: [
        { label: '投资项目', value: '2个', trend: 'up' },
        { label: '风险指数', value: '2.4', trend: 'down' },
        { label: '总投资额', value: '$8亿', trend: 'up' }
      ],
      projects: [
        { name: '奥尤陶勒盖铜矿', status: 'active', statusText: '进行中' }
      ],
      suggestions: [
        '审查矿权文件',
        '建立本地合作',
        '耐心推进项目'
      ]
    },
    {
      id: 'CAN',
      name: '加拿大',
      riskLevel: 'low',
      riskValue: 1.5,
      description: '矿业大国，监管体系完善',
      risks: [
        { name: '环保标准', level: 'medium' },
        { name: '原住民协商', level: 'medium' },
        { name: '项目周期', level: 'low' }
      ],
      metrics: [
        { label: '投资项目', value: '3个', trend: 'up' },
        { label: '风险指数', value: '1.5', trend: 'stable' },
        { label: '总投资额', value: '$15亿', trend: 'up' }
      ],
      projects: [
        { name: '绿山铜矿', status: 'planning', statusText: '规划中' }
      ],
      suggestions: [
        '提前环境评估',
        '重视原住民协商',
        '耐心推进项目'
      ]
    },
    {
      id: 'KAZ',
      name: '哈萨克斯坦',
      riskLevel: 'medium',
      riskValue: 2.3,
      description: '铀矿资源丰富，地缘政治影响需关注',
      risks: [
        { name: '地缘政治', level: 'medium' },
        { name: '政策执行', level: 'medium' },
        { name: '基础设施', level: 'low' }
      ],
      metrics: [
        { label: '投资项目', value: '1个', trend: 'stable' },
        { label: '风险指数', value: '2.3', trend: 'stable' },
        { label: '总投资额', value: '$5亿', trend: 'stable' }
      ],
      projects: [
        { name: '铀矿项目', status: 'active', statusText: '进行中' }
      ],
      suggestions: [
        '关注地缘政治变化',
        '建立政府关系',
        '考虑基础设施投资'
      ]
    },
    {
      id: 'RUS',
      name: '俄罗斯',
      riskLevel: 'high',
      riskValue: 3.5,
      description: '资源丰富，但受国际制裁影响',
      risks: [
        { name: '制裁风险', level: 'critical' },
        { name: '地缘政治', level: 'critical' },
        { name: '政策不确定性', level: 'high' }
      ],
      metrics: [
        { label: '投资项目', value: '2个', trend: 'down' },
        { label: '风险指数', value: '3.5', trend: 'up' },
        { label: '总投资额', value: '$20亿', trend: 'down' }
      ],
      projects: [
        { name: '贵金属项目', status: 'suspended', statusText: '已暂停' }
      ],
      suggestions: [
        '密切关注制裁动态',
        '考虑资产重组',
        '多元化投资布局'
      ]
    },
    {
      id: 'USA',
      name: '美国',
      riskLevel: 'low',
      riskValue: 1.6,
      description: '矿业法规完善，投资环境稳定',
      risks: [
        { name: '环保要求', level: 'medium' },
        { name: '许可周期', level: 'medium' },
        { name: '劳工成本', level: 'low' }
      ],
      metrics: [
        { label: '投资项目', value: '2个', trend: 'up' },
        { label: '风险指数', value: '1.6', trend: 'stable' },
        { label: '总投资额', value: '$12亿', trend: 'up' }
      ],
      projects: [
        { name: '铜矿项目', status: 'planning', statusText: '规划中' }
      ],
      suggestions: [
        '提前环评准备',
        '预留许可时间',
        '优化成本结构'
      ]
    }
  ]
})

// 统计数据
const totalProjects = computed(() => {
  return mapData.value.regions.reduce((sum, r) => sum + r.metrics[0].value.replace(/\D/g, ''), 0)
})

const highRiskCount = computed(() => 
  mapData.value.regions.filter(r => ['high', 'critical'].includes(r.riskLevel)).length
)

const mediumRiskCount = computed(() => 
  mapData.value.regions.filter(r => r.riskLevel === 'medium').length
)

const lowRiskCount = computed(() => 
  mapData.value.regions.filter(r => r.riskLevel === 'low').length
)

const activeCountries = computed(() => mapData.value.regions.length)

const topRiskRegions = computed(() => {
  return [...mapData.value.regions]
    .sort((a, b) => b.riskValue - a.riskValue)
    .slice(0, 10)
})

// 获取风险等级文本
const getRiskLevelText = (level) => {
  const texts = {
    critical: '极高风险',
    high: '高风险',
    medium: '中风险',
    low: '低风险'
  }
  return texts[level] || level
}

// 获取风险样式类
const getRiskClass = (level) => {
  return `risk-${level}`
}

// 初始化图表
const initChart = async () => {
  if (!chartRef.value) return
  
  isLoading.value = true
  
  // 获取世界地图GeoJSON
  try {
    const response = await fetch('https://geo.datav.aliyun.com/areas_v3/bound/world.json')
    const geoJson = await response.json()
    
    // 注册地图
    echarts.registerMap('world', geoJson)
    
    // 初始化图表
    chart = echarts.init(chartRef.value)
    
    // 更新图表
    updateChart()
    
    // 监听窗口大小变化
    window.addEventListener('resize', handleResize)
    
  } catch (error) {
    console.error('Failed to load map data:', error)
  } finally {
    isLoading.value = false
  }
}

// 更新图表
const updateChart = () => {
  if (!chart) return
  
  const data = mapData.value.regions.map(region => ({
    name: region.name,
    value: region.riskValue,
    id: region.id,
    riskLevel: region.riskLevel
  }))
  
  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(26, 24, 20, 0.95)',
      borderColor: 'rgba(198, 93, 59, 0.3)',
      borderWidth: 1,
      textStyle: {
        color: '#FAF8F5',
        fontSize: 12
      },
      formatter: (params) => {
        if (!params.data) return ''
        const region = mapData.value.regions.find(r => r.name === params.name)
        if (!region) return ''
        
        return `
          <div style="padding: 8px;">
            <div style="font-weight: 600; margin-bottom: 8px;">${region.name}</div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="
                padding: 2px 8px;
                border-radius: 4px;
                font-size: 11px;
                background: ${getRiskBgColor(region.riskLevel)};
                color: ${getRiskColor(region.riskLevel)};
              ">${getRiskLevelText(region.riskLevel)}</span>
              <span style="font-size: 18px; font-weight: 700; color: ${getRiskColor(region.riskLevel)};">${region.riskValue.toFixed(1)}</span>
            </div>
            <div style="margin-top: 8px; font-size: 11px; color: rgba(255,255,255,0.6);">
              ${region.description}
            </div>
          </div>
        `
      }
    },
    visualMap: {
      show: true,
      orient: 'vertical',
      right: 20,
      top: 'center',
      min: 0,
      max: 5,
      calculable: true,
      inRange: {
        color: ['#93d0bd', '#f0d4a0', '#f0a08d', '#B33A3A']
      },
      textStyle: {
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: 11
      },
      pieces: [
        { gt: 4, label: '极高风险', color: '#B33A3A' },
        { gt: 3, lte: 4, label: '高风险', color: '#f0a08d' },
        { gt: 2, lte: 3, label: '中风险', color: '#f0d4a0' },
        { lte: 2, label: '低风险', color: '#93d0bd' }
      ]
    },
    series: [
      {
        name: '全球风险分布',
        type: 'map',
        map: 'world',
        roam: true,
        zoom: 1.2,
        center: [10, 20],
        label: {
          show: false,
          formatter: '{b}',
          fontSize: 10,
          color: 'rgba(255, 255, 255, 0.8)'
        },
        emphasis: {
          label: {
            show: true,
            color: '#FAF8F5'
          },
          itemStyle: {
            areaColor: 'rgba(198, 93, 59, 0.4)'
          }
        },
        itemStyle: {
          areaColor: 'rgba(26, 24, 20, 0.6)',
          borderColor: 'rgba(250, 248, 245, 0.2)',
          borderWidth: 0.5
        },
        data: data
      },
      {
        name: '高风险项目',
        type: 'effectScatter',
        coordinateSystem: 'geo',
        data: mapData.value.regions
          .filter(r => ['critical', 'high'].includes(r.riskLevel))
          .map(r => ({
            name: r.name,
            value: getGeoCoord(r.id)
          })),
        symbolSize: (val, params) => {
          const region = mapData.value.regions.find(r => r.name === params.data.name)
          return region ? Math.min(region.riskValue * 3, 20) : 10
        },
        showEffectOn: 'render',
        rippleEffect: {
          brushType: 'stroke',
          strokeWidth: 2,
          period: 3
        },
        itemStyle: {
          color: '#B33A3A',
          shadowBlur: 10,
          shadowColor: 'rgba(179, 58, 58, 0.5)'
        },
        label: {
          show: true,
          formatter: '{b}',
          position: 'right',
          fontSize: 10,
          color: '#FAF8F5'
        }
      }
    ]
  }
  
  chart.setOption(option)
  
  // 绑定点击事件
  chart.on('click', (params) => {
    if (params.data) {
      const region = mapData.value.regions.find(r => r.name === params.name)
      if (region) {
        selectedRegion.value = region
      }
    }
  })
}

// 获取风险颜色
const getRiskColor = (level) => {
  const colors = {
    critical: '#B33A3A',
    high: '#f0a08d',
    medium: '#f0d4a0',
    low: '#93d0bd'
  }
  return colors[level] || colors.medium
}

// 获取风险背景色
const getRiskBgColor = (level) => {
  const colors = {
    critical: 'rgba(179, 58, 58, 0.2)',
    high: 'rgba(198, 93, 59, 0.2)',
    medium: 'rgba(198, 139, 57, 0.2)',
    low: 'rgba(90, 138, 107, 0.2)'
  }
  return colors[level] || colors.medium
}

// 获取地理坐标
const getGeoCoord = (id) => {
  const coords = {
    'CHN': [104.1954, 35.8617],
    'AUS': [133.7751, -25.2744],
    'CAF': [21.7587, 4.5709],
    'ZMB': [27.8493, -13.1339],
    'CHL': [-71.543, -35.6751],
    'PER': [-75.0152, -9.19],
    'BRA': [-51.9253, -14.235],
    'IDN': [113.9213, -0.7893],
    'PHL': [121.774, 12.8797],
    'ZAF': [22.9375, -30.5595],
    'MNG': [103.8467, 46.8625],
    'CAN': [-106.3468, 56.1304],
    'KAZ': [66.9237, 48.0196],
    'RUS': [99.4653, 61.524],
    'USA': [-95.7129, 37.0902]
  }
  return coords[id] || [0, 0]
}

// 聚焦区域
const focusRegion = (region) => {
  selectedRegion.value = region
}

// 刷新数据
const refreshData = () => {
  isLoading.value = true
  setTimeout(() => {
    updateChart()
    isLoading.value = false
  }, 500)
}

// 监听时间变化
watch(selectedTimeIndex, () => {
  updateChart()
})

// 处理窗口大小变化
const handleResize = () => {
  if (chart) {
    chart.resize()
  }
}

// 生命周期
onMounted(() => {
  initChart()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  if (chart) {
    chart.dispose()
  }
})
</script>

<style scoped>
.global-risk-map-card {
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

/* 控制面板 */
.map-controls {
  display: flex;
  gap: var(--space-6);
  padding: var(--space-4);
  background: rgba(26, 24, 20, 0.5);
  border-radius: var(--radius-lg);
}

.control-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.control-group label {
  font-size: var(--text-xs);
  font-weight: 600;
  color: rgba(255, 255, 255, 0.6);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.btn-group {
  display: flex;
  gap: var(--space-1);
}

.time-slider {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  min-width: 200px;
}

.slider {
  width: 100%;
  height: 4px;
  -webkit-appearance: none;
  appearance: none;
  background: rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-full);
  outline: none;
}

.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  background: #C65D3B;
  border-radius: 50%;
  cursor: pointer;
  transition: transform 0.2s;
}

.slider::-webkit-slider-thumb:hover {
  transform: scale(1.2);
}

.time-labels {
  display: flex;
  justify-content: space-between;
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
}

.current-time {
  color: #C65D3B;
  font-weight: 600;
}

/* 地图容器 */
.map-container {
  position: relative;
  height: 400px;
  background: rgba(13, 12, 10, 0.5);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.chart-wrapper {
  width: 100%;
  height: 100%;
}

/* 统计 */
.map-stats {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
  padding: var(--space-3);
  background: rgba(26, 24, 20, 0.5);
  border-radius: var(--radius-lg);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.stat-value {
  font-size: var(--text-xl);
  font-weight: 700;
  color: var(--color-text-inverse);
}

.stat-value.high { color: #f0a08d; }
.stat-value.medium { color: #f0d4a0; }
.stat-value.low { color: #93d0bd; }

.stat-label {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.6);
}

.stat-divider {
  width: 1px;
  height: 20px;
  background: rgba(255, 255, 255, 0.1);
}

/* 排名列表 */
.region-ranking {
  background: rgba(26, 24, 20, 0.5);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
}

.ranking-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-3);
}

.ranking-header h4 {
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-text-inverse);
}

.ranking-period {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
}

.ranking-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.ranking-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: background 0.2s;
}

.ranking-item:hover {
  background: rgba(255, 255, 255, 0.05);
}

.ranking-number {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--text-xs);
  font-weight: 700;
  flex-shrink: 0;
}

.ranking-number.risk-critical { background: rgba(179, 58, 58, 0.3); color: #f0a08d; }
.ranking-number.risk-high { background: rgba(198, 93, 59, 0.3); color: #f0a08d; }
.ranking-number.risk-medium { background: rgba(198, 139, 57, 0.3); color: #f0d4a0; }
.ranking-number.risk-low { background: rgba(90, 138, 107, 0.3); color: #93d0bd; }

.region-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.region-name {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.9);
}

.risk-bar {
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.risk-fill {
  height: 100%;
  border-radius: var(--radius-full);
  transition: width 0.3s;
}

.risk-fill.critical { background: #B33A3A; }
.risk-fill.high { background: #f0a08d; }
.risk-fill.medium { background: #f0d4a0; }
.risk-fill.low { background: #93d0bd; }

.risk-value {
  font-size: var(--text-sm);
  font-weight: 600;
  min-width: 40px;
  text-align: right;
}

.risk-value.critical { color: #f0a08d; }
.risk-value.high { color: #f0a08d; }
.risk-value.medium { color: #f0d4a0; }
.risk-value.low { color: #93d0bd; }

/* 加载状态 */
.loading-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  background: rgba(13, 12, 10, 0.8);
  z-index: 100;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(198, 93, 59, 0.2);
  border-top-color: #C65D3B;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-overlay span {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.6);
}

/* 详情弹窗 */
.detail-modal {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(8px);
  z-index: 1000;
  padding: var(--space-4);
}

.modal-content {
  background: rgba(26, 24, 20, 0.98);
  border-radius: var(--radius-xl);
  border: 1px solid rgba(198, 93, 59, 0.3);
  width: 100%;
  max-width: 600px;
  max-height: 85vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-4);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.region-badge {
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: 600;
}

.region-badge.critical { background: rgba(179, 58, 58, 0.3); color: #f0a08d; }
.region-badge.high { background: rgba(198, 93, 59, 0.3); color: #f0a08d; }
.region-badge.medium { background: rgba(198, 139, 57, 0.3); color: #f0d4a0; }
.region-badge.low { background: rgba(90, 138, 107, 0.3); color: #93d0bd; }

.close-btn {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-md);
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  color: #FAF8F5;
}

.modal-body {
  padding: var(--space-5);
}

.region-title {
  font-size: var(--text-xl);
  font-weight: 700;
  color: #FAF8F5;
  margin-bottom: var(--space-2);
}

.region-desc {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.6;
  margin-bottom: var(--space-5);
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-3);
  margin-bottom: var(--space-5);
}

.metric-card {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3);
  background: rgba(255, 255, 255, 0.03);
  border-radius: var(--radius-md);
}

.metric-icon {
  width: 28px;
  height: 28px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
}

.metric-icon.up { background: rgba(90, 138, 107, 0.2); color: #93d0bd; }
.metric-icon.down { background: rgba(179, 58, 58, 0.2); color: #f0a08d; }
.metric-icon.stable { background: rgba(198, 139, 57, 0.2); color: #f0d4a0; }

.metric-content {
  display: flex;
  flex-direction: column;
}

.metric-value {
  font-size: var(--text-sm);
  font-weight: 600;
  color: #FAF8F5;
}

.metric-label {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
}

.projects-section,
.risks-section,
.suggestions-section {
  margin-bottom: var(--space-5);
}

.projects-section h4,
.risks-section h4,
.suggestions-section h4 {
  font-size: var(--text-sm);
  font-weight: 600;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: var(--space-3);
}

.project-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.project-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-2);
  background: rgba(255, 255, 255, 0.03);
  border-radius: var(--radius-md);
}

.project-name {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.9);
}

.project-status {
  font-size: var(--text-xs);
  padding: 2px 8px;
  border-radius: var(--radius-full);
}

.project-status.active { background: rgba(90, 138, 107, 0.2); color: #93d0bd; }
.project-status.planning { background: rgba(198, 139, 57, 0.2); color: #f0d4a0; }
.project-status.suspended { background: rgba(179, 58, 58, 0.2); color: #f0a08d; }

.risk-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.risk-tag {
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
}

.risk-tag.critical { background: rgba(179, 58, 58, 0.2); color: #f0a08d; }
.risk-tag.high { background: rgba(198, 93, 59, 0.2); color: #f0a08d; }
.risk-tag.medium { background: rgba(198, 139, 57, 0.2); color: #f0d4a0; }
.risk-tag.low { background: rgba(90, 138, 107, 0.2); color: #93d0bd; }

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
  color: rgba(255, 255, 255, 0.8);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.suggestion-list li:last-child {
  border-bottom: none;
}

.suggestion-list li svg {
  color: #93d0bd;
  flex-shrink: 0;
  margin-top: 2px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-3);
  padding: var(--space-4);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

/* 动画 */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .modal-content,
.modal-leave-active .modal-content {
  transition: transform 0.3s ease, opacity 0.3s ease;
}

.modal-enter-from .modal-content,
.modal-leave-to .modal-content {
  transform: scale(0.95);
  opacity: 0;
}

/* 响应式 */
@media (max-width: 768px) {
  .map-controls {
    flex-direction: column;
  }
  
  .map-container {
    height: 300px;
  }
  
  .map-stats {
    flex-wrap: wrap;
  }
  
  .metrics-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
