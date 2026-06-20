<template>
  <div class="knowledge-graph-card">
    <div class="card-header">
      <div class="header-left">
        <h3>
          <NetworkIcon />
          知识图谱
        </h3>
        <p>政策-风险-地区关联网络</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-sm btn-ghost" @click="resetView">
          <RefreshIcon />
          重置视图
        </button>
        <button class="btn btn-sm btn-secondary" @click="toggleFullscreen">
          <MaximizeIcon v-if="!isFullscreen" />
          <MinimizeIcon v-else />
          {{ isFullscreen ? '退出全屏' : '全屏' }}
        </button>
      </div>
    </div>

    <div class="graph-container" ref="graphContainer">
      <!-- 图例 -->
      <div class="graph-legend">
        <div class="legend-item" v-for="type in nodeTypes" :key="type.id">
          <span class="legend-dot" :style="{ background: type.color }"></span>
          <span class="legend-label">{{ type.label }}</span>
        </div>
      </div>

      <!-- 控制面板 -->
      <div class="graph-controls">
        <div class="control-group">
          <label>节点类型</label>
          <div class="checkbox-group">
            <label v-for="type in nodeTypes" :key="type.id" class="checkbox-label">
              <input 
                type="checkbox" 
                v-model="type.visible" 
                @change="updateGraph"
              />
              <span class="checkbox-text" :style="{ color: type.color }">{{ type.label }}</span>
            </label>
          </div>
        </div>
        <div class="control-group">
          <label>关系类型</label>
          <div class="checkbox-group">
            <label v-for="link in linkTypes" :key="link.id" class="checkbox-label">
              <input 
                type="checkbox" 
                v-model="link.visible" 
                @change="updateGraph"
              />
              <span class="checkbox-text">{{ link.label }}</span>
            </label>
          </div>
        </div>
        <div class="control-group">
          <label>显示选项</label>
          <div class="checkbox-group">
            <label class="checkbox-label">
              <input type="checkbox" v-model="showLabels" @change="updateGraph" />
              <span class="checkbox-text">显示标签</span>
            </label>
            <label class="checkbox-label">
              <input type="checkbox" v-model="enablePhysics" @change="togglePhysics" />
              <span class="checkbox-text">物理引擎</span>
            </label>
          </div>
        </div>
      </div>

      <!-- SVG画布 -->
      <svg ref="svgRef" class="graph-svg"></svg>

      <!-- 加载状态 -->
      <div v-if="isLoading" class="loading-overlay">
        <div class="loading-spinner"></div>
        <span>加载图谱数据...</span>
      </div>

      <!-- 选中节点详情面板 -->
      <Transition name="slide">
        <div v-if="selectedNode" class="node-detail-panel">
          <div class="panel-header">
            <div class="node-type-badge" :style="{ background: getNodeColor(selectedNode.type) }">
              {{ getNodeTypeName(selectedNode.type) }}
            </div>
            <button class="close-btn" @click="selectedNode = null">
              <XIcon />
            </button>
          </div>
          <div class="panel-body">
            <h4 class="node-title">{{ selectedNode.name }}</h4>
            <div class="node-description">{{ selectedNode.description }}</div>
            
            <div class="node-metrics" v-if="selectedNode.metrics">
              <div class="metric-item" v-for="(value, key) in selectedNode.metrics" :key="key">
                <span class="metric-label">{{ key }}</span>
                <span class="metric-value">{{ value }}</span>
              </div>
            </div>

            <div class="related-nodes">
              <h5>关联节点</h5>
              <div class="related-list">
                <div 
                  v-for="related in selectedNode.relatedNodes" 
                  :key="related.id"
                  class="related-item"
                  @click="focusNode(related)"
                >
                  <span class="related-dot" :style="{ background: getNodeColor(related.type) }"></span>
                  <span class="related-name">{{ related.name }}</span>
                  <span class="related-link-type">{{ related.linkType }}</span>
                </div>
              </div>
            </div>

            <div class="panel-actions">
              <button class="btn btn-sm btn-primary" @click="viewDetails">
                <EyeIcon />
                查看详情
              </button>
              <button class="btn btn-sm btn-secondary" @click="expandRelations">
                <PlusIcon />
                展开关联
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </div>

    <!-- 统计信息 -->
    <div class="graph-stats">
      <div class="stat-item">
        <span class="stat-value">{{ visibleNodes.length }}</span>
        <span class="stat-label">节点</span>
      </div>
      <div class="stat-divider"></div>
      <div class="stat-item">
        <span class="stat-value">{{ visibleLinks.length }}</span>
        <span class="stat-label">关系</span>
      </div>
      <div class="stat-divider"></div>
      <div class="stat-item">
        <span class="stat-value">{{ graphData.depth }}</span>
        <span class="stat-label">层级</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import * as d3 from 'd3'

// 图标组件
const NetworkIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2"/><circle cx="12" cy="5" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="5" cy="12" r="2"/><circle cx="12" cy="19" r="2"/><path d="M12 7v3"/><path d="M14 12h-4"/><path d="M17 14l-3-2"/><path d="M7 14l3-2"/></svg>`
}

const RefreshIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>`
}

const MaximizeIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>`
}

const MinimizeIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14h6v6"/><path d="M20 10h-6V4"/><path d="M14 10l7-7"/><path d="M3 21l7-7"/></svg>`
}

const XIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`
}

const EyeIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`
}

const PlusIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>`
}

// 状态
const graphContainer = ref(null)
const svgRef = ref(null)
const isLoading = ref(true)
const isFullscreen = ref(false)
const selectedNode = ref(null)
const showLabels = ref(true)
const enablePhysics = ref(true)

// 节点类型配置
const nodeTypes = ref([
  { id: 'policy', label: '政策法规', color: '#3B82F6', visible: true },
  { id: 'risk', label: '风险事件', color: '#EF4444', visible: true },
  { id: 'region', label: '地区', color: '#10B981', visible: true },
  { id: 'company', label: '企业', color: '#F59E0B', visible: true }
])

// 关系类型配置
const linkTypes = ref([
  { id: 'causes', label: '导致', visible: true },
  { id: 'affects', label: '影响', visible: true },
  { id: 'located', label: '位于', visible: true },
  { id: 'regulates', label: '监管', visible: true }
])

// 图谱数据
const graphData = ref({
  nodes: [],
  links: [],
  depth: 3
})

// D3相关
let svg = null
let simulation = null
let zoom = null
let g = null

// 计算属性
const visibleNodes = computed(() => {
  return graphData.value.nodes.filter(node => {
    const typeConfig = nodeTypes.value.find(t => t.id === node.type)
    return typeConfig?.visible
  })
})

const visibleLinks = computed(() => {
  const visibleNodeIds = visibleNodes.value.map(n => n.id)
  return graphData.value.links.filter(link => {
    const sourceId = typeof link.source === 'object' ? link.source.id : link.source
    const targetId = typeof link.target === 'object' ? link.target.id : link.target
    const linkConfig = linkTypes.value.find(l => l.id === link.type)
    return visibleNodeIds.includes(sourceId) && 
           visibleNodeIds.includes(targetId) && 
           linkConfig?.visible
  })
})

// 获取节点颜色
const getNodeColor = (type) => {
  const typeConfig = nodeTypes.value.find(t => t.id === type)
  return typeConfig?.color || '#999'
}

// 获取节点类型名称
const getNodeTypeName = (type) => {
  const typeConfig = nodeTypes.value.find(t => t.id === type)
  return typeConfig?.label || type
}

// 初始化图谱
const initGraph = async () => {
  isLoading.value = true
  
  // 模拟加载数据
  await loadGraphData()
  
  // 初始化D3
  if (!svgRef.value) return
  
  const container = graphContainer.value
  const width = container.clientWidth
  const height = container.clientHeight
  
  svg = d3.select(svgRef.value)
    .attr('width', width)
    .attr('height', height)
    .attr('viewBox', [0, 0, width, height])
  
  // 清除旧内容
  svg.selectAll('*').remove()
  
  // 添加缩放
  zoom = d3.zoom()
    .scaleExtent([0.2, 4])
    .on('zoom', (event) => {
      g.attr('transform', event.transform)
    })
  
  svg.call(zoom)
  
  // 创建主容器
  g = svg.append('g')
  
  // 添加箭头标记
  const defs = svg.append('defs')
  
  linkTypes.value.forEach(link => {
    defs.append('marker')
      .attr('id', `arrow-${link.id}`)
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 20)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('fill', 'rgba(250, 248, 245, 0.5)')
      .attr('d', 'M0,-5L10,0L0,5')
  })
  
  // 创建力模拟
  simulation = d3.forceSimulation(graphData.value.nodes)
    .force('link', d3.forceLink(graphData.value.links)
      .id(d => d.id)
      .distance(120))
    .force('charge', d3.forceManyBody().strength(-300))
    .force('center', d3.forceCenter(width / 2, height / 2))
    .force('collision', d3.forceCollide().radius(40))
  
  // 绘制连接线
  const link = g.append('g')
    .attr('class', 'links')
    .selectAll('line')
    .data(graphData.value.links)
    .enter()
    .append('line')
    .attr('class', 'link')
    .attr('stroke', d => {
      const linkConfig = linkTypes.value.find(l => l.id === d.type)
      return linkConfig?.visible ? 'rgba(250, 248, 245, 0.3)' : 'transparent'
    })
    .attr('stroke-width', 2)
    .attr('marker-end', d => `url(#arrow-${d.type})`)
  
  // 绘制节点组
  const node = g.append('g')
    .attr('class', 'nodes')
    .selectAll('g')
    .data(graphData.value.nodes)
    .enter()
    .append('g')
    .attr('class', 'node')
    .call(d3.drag()
      .on('start', dragStarted)
      .on('drag', dragged)
      .on('end', dragEnded))
    .on('click', (event, d) => {
      event.stopPropagation()
      selectNode(d)
    })
    .on('mouseenter', (event, d) => {
      highlightRelations(d)
    })
    .on('mouseleave', () => {
      resetHighlight()
    })
  
  // 节点圆圈
  node.append('circle')
    .attr('r', d => d.type === 'risk' ? 18 : 15)
    .attr('fill', d => getNodeColor(d.type))
    .attr('stroke', '#FAF8F5')
    .attr('stroke-width', 2)
    .attr('class', 'node-circle')
  
  // 节点图标
  node.append('text')
    .attr('class', 'node-icon')
    .attr('text-anchor', 'middle')
    .attr('dy', '0.35em')
    .attr('font-size', '12px')
    .attr('fill', '#FAF8F5')
    .text(d => getNodeIcon(d.type))
  
  // 节点标签
  const labels = node.append('text')
    .attr('class', 'node-label')
    .attr('text-anchor', 'middle')
    .attr('dy', 35)
    .attr('font-size', '11px')
    .attr('fill', 'rgba(250, 248, 245, 0.8)')
    .text(d => d.name)
    .style('opacity', showLabels.value ? 1 : 0)
  
  // 更新位置
  simulation.on('tick', () => {
    link
      .attr('x1', d => d.source.x)
      .attr('y1', d => d.source.y)
      .attr('x2', d => d.target.x)
      .attr('y2', d => d.target.y)
    
    node.attr('transform', d => `translate(${d.x},${d.y})`)
  })
  
  isLoading.value = false
}

// 获取节点图标
const getNodeIcon = (type) => {
  const icons = {
    policy: '📋',
    risk: '⚠️',
    region: '📍',
    company: '🏢'
  }
  return icons[type] || '●'
}

// 拖拽事件
function dragStarted(event, d) {
  if (!event.active) simulation.alphaTarget(0.3).restart()
  d.fx = d.x
  d.fy = d.y
}

function dragged(event, d) {
  d.fx = event.x
  d.fy = event.y
}

function dragEnded(event, d) {
  if (!event.active) simulation.alphaTarget(0)
  if (!enablePhysics.value) {
    d.fx = d.x
    d.fy = d.y
  } else {
    d.fx = null
    d.fy = null
  }
}

// 选中节点
const selectNode = (node) => {
  selectedNode.value = node
}

// 高亮关联关系
const highlightRelations = (node) => {
  const relatedIds = new Set()
  relatedIds.add(node.id)
  
  graphData.value.links.forEach(link => {
    const sourceId = typeof link.source === 'object' ? link.source.id : link.source
    const targetId = typeof link.target === 'object' ? link.target.id : link.target
    
    if (sourceId === node.id) relatedIds.add(targetId)
    if (targetId === node.id) relatedIds.add(sourceId)
  })
  
  svg.selectAll('.node-circle')
    .attr('opacity', d => relatedIds.has(d.id) ? 1 : 0.3)
    .attr('stroke-width', d => d.id === node.id ? 4 : 2)
  
  svg.selectAll('.link')
    .attr('stroke-opacity', d => {
      const sourceId = typeof d.source === 'object' ? d.source.id : d.source
      const targetId = typeof d.target === 'object' ? d.target.id : d.target
      return (sourceId === node.id || targetId === node.id) ? 1 : 0.1
    })
    .attr('stroke-width', d => {
      const sourceId = typeof d.source === 'object' ? d.source.id : d.source
      const targetId = typeof d.target === 'object' ? d.target.id : d.target
      return (sourceId === node.id || targetId === node.id) ? 3 : 2
    })
}

const resetHighlight = () => {
  svg.selectAll('.node-circle')
    .attr('opacity', 1)
    .attr('stroke-width', 2)
  
  svg.selectAll('.link')
    .attr('stroke-opacity', 1)
    .attr('stroke-width', 2)
}

// 加载图谱数据
const loadGraphData = async () => {
  // 模拟数据加载
  await new Promise(resolve => setTimeout(resolve, 500))
  
  graphData.value = {
    depth: 3,
    nodes: [
      // 政策法规
      { id: 'p1', type: 'policy', name: '海南自贸港法', description: '海南自由贸易港法确立了贸易投资自由化便利化的基本原则', metrics: { '发布年份': '2021', '适用范围': '海南省', '重要程度': '★★★★★' } },
      { id: 'p2', type: 'policy', name: 'CBAM碳关税', description: '欧盟碳边境调节机制，对进口商品征收碳关税', metrics: { '实施年份': '2026', '覆盖行业': '钢铁、铝业等', '重要程度': '★★★★☆' } },
      { id: 'p3', type: 'policy', name: '矿业法修订', description: '国内外矿业法规的最新修订动态', metrics: { '修订次数': '3次', '涉及国家': '12个', '重要程度': '★★★☆☆' } },
      { id: 'p4', type: 'policy', name: '数据跨境法规', description: '数据跨境传输的安全评估和合规要求', metrics: { '发布时间': '2022', '适用范围': '全国', '重要程度': '★★★★☆' } },
      
      // 风险事件
      { id: 'r1', type: 'risk', name: '环保合规风险', description: '矿业项目面临的环保法规遵从风险', metrics: { '风险等级': '高', '发生概率': '35%', '影响程度': '重大' } },
      { id: 'r2', type: 'risk', name: '碳关税成本增加', description: 'CBAM实施导致的成本上升风险', metrics: { '风险等级': '高', '成本影响': '+15%', '影响程度': '重大' } },
      { id: 'r3', type: 'risk', name: '数据泄露风险', description: '跨境数据传输中的数据安全风险', metrics: { '风险等级': '中', '发生概率': '20%', '影响程度': '较大' } },
      { id: 'r4', type: 'risk', name: '劳工权益风险', description: '海外矿业项目的劳工法规风险', metrics: { '风险等级': '中', '发生概率': '25%', '影响程度': '较大' } },
      { id: 'r5', type: 'risk', name: '政策变动风险', description: '法规政策频繁调整带来的不确定性', metrics: { '风险等级': '高', '发生概率': '40%', '影响程度': '重大' } },
      
      // 地区
      { id: 'g1', type: 'region', name: '海南自贸港', description: '国内重要的矿业投资目的地', metrics: { '投资热度': '高', '政策支持': '强', '风险等级': '低' } },
      { id: 'g2', type: 'region', name: '刚果(金)', description: '全球重要的铜钴矿产地', metrics: { '资源丰富度': '极高', '政治风险': '高', '风险等级': '极高' } },
      { id: 'g3', type: 'region', name: '澳大利亚', description: '成熟的矿业投资环境', metrics: { '投资热度': '高', '政策稳定性': '高', '风险等级': '低' } },
      { id: 'g4', type: 'region', name: '南美地区', description: '锂矿等新能源矿产重要产地', metrics: { '资源丰富度': '高', '政策稳定性': '中', '风险等级': '中' } },
      
      // 企业
      { id: 'c1', type: 'company', name: '紫金矿业', description: '国际化矿业集团，在多个国家有投资项目', metrics: { '海外项目': '15个', '业务覆盖': '9个国家', '合规评级': 'A级' } }
    ],
    links: [
      // 政策法规 -> 风险
      { source: 'p1', target: 'r1', type: 'causes', description: '环保要求提高导致合规风险增加' },
      { source: 'p2', target: 'r2', type: 'causes', description: '碳关税直接增加生产成本' },
      { source: 'p3', target: 'r5', type: 'causes', description: '法规修订增加政策不确定性' },
      { source: 'p4', target: 'r3', type: 'causes', description: '数据跨境限制增加合规难度' },
      
      // 风险 -> 风险
      { source: 'r1', target: 'r5', type: 'causes', description: '环保事件可能引发政策收紧' },
      { source: 'r2', target: 'r5', type: 'causes', description: '成本压力可能影响合规投入' },
      
      // 地区 -> 风险
      { source: 'g2', target: 'r4', type: 'causes', description: '地区劳工法规不完善' },
      { source: 'g3', target: 'r1', type: 'affects', description: '严格环保法规影响项目推进' },
      { source: 'g4', target: 'r5', type: 'affects', description: '政策变动频繁增加风险' },
      
      // 政策法规 -> 地区
      { source: 'p1', target: 'g1', type: 'regulates', description: '海南自贸港法适用地区' },
      { source: 'p2', target: 'g3', type: 'affects', description: '欧盟碳关税影响澳大利亚出口' },
      { source: 'p2', target: 'g4', type: 'affects', description: '碳关税影响南美矿产出口' },
      
      // 地区 -> 企业
      { source: 'g1', target: 'c1', type: 'located', description: '紫金矿业在海南有投资项目' },
      { source: 'g2', target: 'c1', type: 'located', description: '紫金矿业在刚果有铜矿项目' },
      { source: 'g3', target: 'c1', type: 'located', description: '紫金矿业在澳大利亚有金矿项目' },
      
      // 企业 -> 风险
      { source: 'c1', target: 'r1', type: 'causes', description: '矿业开发活动可能引发环保风险' },
      { source: 'c1', target: 'r2', type: 'affects', description: '面临碳关税成本压力' }
    ]
  }
  
  // 为每个节点添加关联节点
  graphData.value.nodes.forEach(node => {
    const relatedNodes = []
    graphData.value.links.forEach(link => {
      const sourceId = typeof link.source === 'object' ? link.source.id : link.source
      const targetId = typeof link.target === 'object' ? link.target.id : link.target
      const linkConfig = linkTypes.value.find(l => l.id === link.type)
      
      if (sourceId === node.id) {
        const target = graphData.value.nodes.find(n => n.id === targetId)
        if (target) {
          relatedNodes.push({
            id: target.id,
            name: target.name,
            type: target.type,
            linkType: linkConfig?.label || link.type
          })
        }
      }
      if (targetId === node.id) {
        const source = graphData.value.nodes.find(n => n.id === sourceId)
        if (source) {
          relatedNodes.push({
            id: source.id,
            name: source.name,
            type: source.type,
            linkType: linkConfig?.label || link.type
          })
        }
      }
    })
    node.relatedNodes = relatedNodes
  })
}

// 更新图谱
const updateGraph = () => {
  if (!svg) return
  
  // 更新节点可见性
  svg.selectAll('.node')
    .style('display', d => {
      const typeConfig = nodeTypes.value.find(t => t.id === d.type)
      return typeConfig?.visible ? 'block' : 'none'
    })
  
  // 更新连接线可见性
  svg.selectAll('.link')
    .attr('stroke', d => {
      const sourceId = typeof d.source === 'object' ? d.source.id : d.source
      const targetId = typeof d.target === 'object' ? d.target.id : d.target
      const sourceNode = graphData.value.nodes.find(n => n.id === sourceId)
      const targetNode = graphData.value.nodes.find(n => n.id === targetId)
      const typeConfig = linkTypes.value.find(l => l.id === d.type)
      
      if (sourceNode && targetNode) {
        const sourceTypeConfig = nodeTypes.value.find(t => t.id === sourceNode.type)
        const targetTypeConfig = nodeTypes.value.find(t => t.id === targetNode.type)
        
        if (sourceTypeConfig?.visible && targetTypeConfig?.visible && typeConfig?.visible) {
          return 'rgba(250, 248, 245, 0.3)'
        }
      }
      return 'transparent'
    })
    .attr('marker-end', d => {
      const sourceId = typeof d.source === 'object' ? d.source.id : d.source
      const targetId = typeof d.target === 'object' ? d.target.id : d.target
      const sourceNode = graphData.value.nodes.find(n => n.id === sourceId)
      const targetNode = graphData.value.nodes.find(n => n.id === targetId)
      const typeConfig = linkTypes.value.find(l => l.id === d.type)
      
      if (sourceNode && targetNode) {
        const sourceTypeConfig = nodeTypes.value.find(t => t.id === sourceNode.type)
        const targetTypeConfig = nodeTypes.value.find(t => t.id === targetNode.type)
        
        if (sourceTypeConfig?.visible && targetTypeConfig?.visible && typeConfig?.visible) {
          return `url(#arrow-${d.type})`
        }
      }
      return 'none'
    })
  
  // 更新标签可见性
  svg.selectAll('.node-label')
    .style('opacity', showLabels.value ? 1 : 0)
}

// 切换物理引擎
const togglePhysics = () => {
  if (!simulation) return
  
  if (enablePhysics.value) {
    simulation.alpha(0.3).restart()
  } else {
    simulation.stop()
    graphData.value.nodes.forEach(d => {
      d.fx = d.x
      d.fy = d.y
    })
  }
}

// 重置视图
const resetView = () => {
  if (!svg || !zoom) return
  
  svg.transition()
    .duration(750)
    .call(zoom.transform, d3.zoomIdentity)
}

// 全屏切换
const toggleFullscreen = () => {
  if (!document.fullscreenElement) {
    graphContainer.value.requestFullscreen()
    isFullscreen.value = true
  } else {
    document.exitFullscreen()
    isFullscreen.value = false
  }
}

// 聚焦节点
const focusNode = (node) => {
  const d = graphData.value.nodes.find(n => n.id === node.id)
  if (d) {
    selectNode(d)
  }
}

// 查看详情
const viewDetails = () => {
  if (!selectedNode.value) return
  console.log('查看详情:', selectedNode.value)
}

// 展开关联
const expandRelations = () => {
  if (!selectedNode.value) return
  console.log('展开关联:', selectedNode.value)
}

// 监听窗口大小变化
const handleResize = () => {
  if (svg && graphContainer.value) {
    const width = graphContainer.value.clientWidth
    const height = graphContainer.value.clientHeight
    svg.attr('width', width).attr('height', height)
    if (simulation) {
      simulation.force('center', d3.forceCenter(width / 2, height / 2))
      simulation.alpha(0.3).restart()
    }
  }
}

// 生命周期
onMounted(() => {
  initGraph()
  window.addEventListener('resize', handleResize)
  document.addEventListener('fullscreenchange', () => {
    isFullscreen.value = !!document.fullscreenElement
    setTimeout(handleResize, 100)
  })
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  if (simulation) {
    simulation.stop()
  }
})
</script>

<style scoped>
.knowledge-graph-card {
  background: rgba(26, 24, 20, 0.85);
  border-radius: var(--radius-xl);
  border: 1px solid rgba(198, 93, 59, 0.2);
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  height: 600px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--space-4);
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

.graph-container {
  flex: 1;
  position: relative;
  background: rgba(13, 12, 10, 0.5);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.graph-svg {
  width: 100%;
  height: 100%;
  cursor: grab;
}

.graph-svg:active {
  cursor: grabbing;
}

/* 图例 */
.graph-legend {
  position: absolute;
  top: var(--space-3);
  left: var(--space-3);
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  padding: var(--space-3);
  background: rgba(26, 24, 20, 0.9);
  border-radius: var(--radius-md);
  z-index: 10;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.legend-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.legend-label {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.8);
}

/* 控制面板 */
.graph-controls {
  position: absolute;
  top: var(--space-3);
  right: var(--space-3);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-3);
  background: rgba(26, 24, 20, 0.9);
  border-radius: var(--radius-md);
  z-index: 10;
  max-width: 180px;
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

.checkbox-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  cursor: pointer;
}

.checkbox-label input {
  width: 14px;
  height: 14px;
  accent-color: #C65D3B;
}

.checkbox-text {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.8);
}

/* 节点样式 */
:deep(.node) {
  cursor: pointer;
}

:deep(.node:hover .node-circle) {
  filter: brightness(1.2);
}

:deep(.link) {
  transition: all 0.3s ease;
}

/* 详情面板 */
.node-detail-panel {
  position: absolute;
  top: var(--space-3);
  left: var(--space-3);
  right: 200px;
  bottom: var(--space-3);
  background: rgba(26, 24, 20, 0.95);
  border-radius: var(--radius-lg);
  border: 1px solid rgba(198, 93, 59, 0.3);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  z-index: 20;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-4);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.node-type-badge {
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: 600;
  color: #FAF8F5;
}

.close-btn {
  width: 28px;
  height: 28px;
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

.panel-body {
  flex: 1;
  padding: var(--space-4);
  overflow-y: auto;
}

.node-title {
  font-size: var(--text-lg);
  font-weight: 600;
  color: #FAF8F5;
  margin-bottom: var(--space-3);
}

.node-description {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.6;
  margin-bottom: var(--space-4);
}

.node-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}

.metric-item {
  display: flex;
  flex-direction: column;
  padding: var(--space-2);
  background: rgba(255, 255, 255, 0.05);
  border-radius: var(--radius-md);
}

.metric-label {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
}

.metric-value {
  font-size: var(--text-sm);
  font-weight: 600;
  color: #FAF8F5;
}

.related-nodes {
  margin-bottom: var(--space-4);
}

.related-nodes h5 {
  font-size: var(--text-sm);
  font-weight: 600;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: var(--space-2);
}

.related-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  max-height: 150px;
  overflow-y: auto;
}

.related-item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2);
  background: rgba(255, 255, 255, 0.03);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: background 0.2s;
}

.related-item:hover {
  background: rgba(198, 93, 59, 0.2);
}

.related-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.related-name {
  flex: 1;
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.8);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.related-link-type {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.4);
  flex-shrink: 0;
}

.panel-actions {
  display: flex;
  gap: var(--space-2);
  padding-top: var(--space-3);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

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

/* 统计信息 */
.graph-stats {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
  padding-top: var(--space-4);
  margin-top: var(--space-4);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.stat-value {
  font-size: var(--text-xl);
  font-weight: 700;
  color: #C65D3B;
}

.stat-label {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.6);
}

.stat-divider {
  width: 1px;
  height: 20px;
  background: rgba(255, 255, 255, 0.2);
}

/* 动画 */
.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}

/* 响应式 */
@media (max-width: 768px) {
  .knowledge-graph-card {
    height: 500px;
  }
  
  .graph-controls {
    display: none;
  }
  
  .node-detail-panel {
    right: var(--space-3);
  }
}
</style>
