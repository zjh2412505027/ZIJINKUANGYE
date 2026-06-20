/**
 * 紫金合规平台模拟后端API服务
 * 
 * 功能：
 * - 提供文献库API
 * - 提供风险分析API
 * - 提供专题追踪API
 * - 提供用户认证API
 * - 提供工作台API
 */

const express = require('express')
const cors = require('cors')
const bodyParser = require('body-parser')
const jwt = require('jsonwebtoken')

const app = express()
const PORT = 3001

// JWT密钥（生产环境应使用环境变量）
const JWT_SECRET = 'zijin-compliance-secret-key-2024'

// 中间件配置
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175'],
  credentials: true
}))

app.use(bodyParser.json())
app.use(bodyParser.urlencoded({ extended: true }))

// 请求日志
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`)
  next()
})

// ============================================
// 模拟数据
// ============================================

// 文献数据（从JSON文件加载）
const documents = require('../src/data/complianceDocs.json')

// 用户数据
const users = [
  {
    id: 1,
    username: 'admin',
    password: 'admin123', // 实际应用中应使用bcrypt加密
    name: '管理员',
    email: 'admin@zijin.com',
    role: 'admin'
  },
  {
    id: 2,
    username: 'user',
    password: 'user123',
    name: '普通用户',
    email: 'user@zijin.com',
    role: 'user'
  }
]

// 收藏数据
let favorites = []

// 笔记数据
let notes = []

// 追踪数据
let tracking = []

// 通知数据
const notifications = [
  {
    id: 1,
    type: 'update',
    title: '新政策更新',
    content: '海南自贸港最新税收政策已更新',
    read: false,
    createdAt: '2026-06-10T10:00:00Z'
  },
  {
    id: 2,
    type: 'alert',
    title: '风险预警',
    content: '发现3条高风险合规文献',
    read: false,
    createdAt: '2026-06-11T14:30:00Z'
  },
  {
    id: 3,
    type: 'reminder',
    title: '合规提醒',
    content: '请关注跨境资金流动合规要求',
    read: true,
    createdAt: '2026-06-09T09:00:00Z'
  }
]

// 专题数据
const topics = [
  {
    id: 'hainan',
    name: '海南自贸港政策',
    description: '海南自由贸易港相关政策法规汇总',
    icon: 'GlobeIcon',
    color: 'rgba(198, 93, 59, 0.1)',
    docCount: 15,
    tags: ['自贸港', '税收优惠', '跨境贸易'],
    updatedAt: '2026-06-10'
  },
  {
    id: 'cross-border',
    name: '跨境资金合规',
    description: '跨境资金流动、外汇管理相关政策',
    icon: 'CurrencyIcon',
    color: 'rgba(139, 105, 20, 0.1)',
    docCount: 12,
    tags: ['外汇', '跨境支付', '资金监管'],
    updatedAt: '2026-06-08'
  },
  {
    id: 'supply-chain',
    name: '矿业供应链',
    description: '矿业供应链合规与贸易便利化',
    icon: 'TruckIcon',
    color: 'rgba(107, 142, 125, 0.12)',
    docCount: 8,
    tags: ['供应链', '贸易', '物流'],
    updatedAt: '2026-06-05'
  },
  {
    id: 'esg',
    name: 'ESG与绿色贸易',
    description: '环境、社会、治理与绿色贸易合规',
    icon: 'LeafIcon',
    color: 'rgba(90, 138, 107, 0.1)',
    docCount: 10,
    tags: ['ESG', '绿色贸易', '可持续发展'],
    updatedAt: '2026-06-07'
  }
]

// 模板数据
const templates = [
  {
    id: 1,
    name: '合规检查清单',
    category: 'checklist',
    description: '企业合规自查清单模板',
    format: 'xlsx',
    downloads: 156,
    tags: ['检查清单', '自查', '合规']
  },
  {
    id: 2,
    name: '风险评估报告',
    category: 'report',
    description: '合规风险评估报告模板',
    format: 'docx',
    downloads: 89,
    tags: ['风险评估', '报告', '分析']
  },
  {
    id: 3,
    name: '合规培训手册',
    category: 'guide',
    description: '员工合规培训手册模板',
    format: 'pdf',
    downloads: 234,
    tags: ['培训', '手册', '员工']
  },
  {
    id: 4,
    name: '政策解读模板',
    category: 'analysis',
    description: '政策解读分析模板',
    format: 'docx',
    downloads: 67,
    tags: ['政策', '解读', '分析']
  }
]

// ============================================
// 认证中间件
// ============================================

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: '未提供认证token'
    })
  }
  
  const token = authHeader.split(' ')[1]
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    req.user = decoded
    next()
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'token无效或已过期'
    })
  }
}

// ============================================
// API路由
// ============================================

// ---------- 认证API ----------

// 登录
app.post('/api/v1/auth/login', (req, res) => {
  const { username, password } = req.body
  
  const user = users.find(u => u.username === username && u.password === password)
  
  if (!user) {
    return res.status(401).json({
      success: false,
      message: '用户名或密码错误'
    })
  }
  
  // 生成JWT token
  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  )
  
  res.json({
    success: true,
    data: {
      token,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        email: user.email,
        role: user.role
      }
    }
  })
})

// 登出
app.post('/api/v1/auth/logout', authMiddleware, (req, res) => {
  res.json({
    success: true,
    message: '登出成功'
  })
})

// 获取用户信息
app.get('/api/v1/auth/profile', authMiddleware, (req, res) => {
  const user = users.find(u => u.id === req.user.id)
  
  if (!user) {
    return res.status(404).json({
      success: false,
      message: '用户不存在'
    })
  }
  
  res.json({
    success: true,
    data: {
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      role: user.role
    }
  })
})

// ---------- 文献库API ----------

// 获取文献列表
app.get('/api/v1/documents', (req, res) => {
  const { page = 1, pageSize = 10, category, region, riskLevel, keyword } = req.query
  
  let filteredDocs = [...documents]
  
  // 筛选
  if (category) {
    filteredDocs = filteredDocs.filter(doc => doc.category === category)
  }
  if (region) {
    filteredDocs = filteredDocs.filter(doc => doc.region === region)
  }
  if (riskLevel) {
    filteredDocs = filteredDocs.filter(doc => doc.riskLevel === riskLevel)
  }
  if (keyword) {
    filteredDocs = filteredDocs.filter(doc => 
      doc.title.includes(keyword) || 
      doc.keywords.some(k => k.includes(keyword))
    )
  }
  
  // 分页
  const total = filteredDocs.length
  const start = (page - 1) * pageSize
  const items = filteredDocs.slice(start, start + parseInt(pageSize))
  
  res.json({
    success: true,
    data: {
      items,
      total,
      page: parseInt(page),
      pageSize: parseInt(pageSize)
    }
  })
})

// 获取文献详情
app.get('/api/v1/documents/:id', (req, res) => {
  const doc = documents.find(d => d.id === parseInt(req.params.id))
  
  if (!doc) {
    return res.status(404).json({
      success: false,
      message: '文献不存在'
    })
  }
  
  res.json({
    success: true,
    data: doc
  })
})

// 搜索文献
app.post('/api/v1/documents/search', (req, res) => {
  const { keyword, filters } = req.body
  
  let results = [...documents]
  
  if (keyword) {
    results = results.filter(doc =>
      doc.title.includes(keyword) ||
      doc.summary.includes(keyword) ||
      doc.keywords.some(k => k.includes(keyword))
    )
  }
  
  if (filters) {
    if (filters.category) {
      results = results.filter(doc => doc.category === filters.category)
    }
    if (filters.region) {
      results = results.filter(doc => doc.region === filters.region)
    }
    if (filters.riskLevel) {
      results = results.filter(doc => doc.riskLevel === filters.riskLevel)
    }
  }
  
  res.json({
    success: true,
    data: {
      items: results,
      total: results.length
    }
  })
})

// 获取文献统计
app.get('/api/v1/documents/stats', (req, res) => {
  const stats = {
    total: documents.length,
    byCategory: {},
    byRegion: {},
    byRiskLevel: {
      high: documents.filter(d => d.riskLevel === '高').length,
      medium: documents.filter(d => d.riskLevel === '中').length,
      low: documents.filter(d => d.riskLevel === '低').length
    },
    bySourceType: {}
  }
  
  documents.forEach(doc => {
    stats.byCategory[doc.category] = (stats.byCategory[doc.category] || 0) + 1
    stats.byRegion[doc.region] = (stats.byRegion[doc.region] || 0) + 1
    stats.bySourceType[doc.sourceType] = (stats.bySourceType[doc.sourceType] || 0) + 1
  })
  
  res.json({
    success: true,
    data: stats
  })
})

// ---------- 风险分析API ----------

// 获取分析概览
app.get('/api/v1/analysis/overview', (req, res) => {
  const overview = {
    totalDocuments: documents.length,
    highRiskCount: documents.filter(d => d.riskLevel === '高').length,
    mediumRiskCount: documents.filter(d => d.riskLevel === '中').length,
    lowRiskCount: documents.filter(d => d.riskLevel === '低').length,
    categories: Object.keys(groupByCategory()).length,
    regions: Object.keys(groupByRegion()).length
  }
  
  res.json({
    success: true,
    data: overview
  })
})

// 获取地区风险分布
app.get('/api/v1/analysis/regions', (req, res) => {
  const regionData = []
  const grouped = groupByRegion()
  
  Object.entries(grouped).forEach(([region, docs]) => {
    regionData.push({
      region,
      total: docs.length,
      high: docs.filter(d => d.riskLevel === '高').length,
      medium: docs.filter(d => d.riskLevel === '中').length,
      low: docs.filter(d => d.riskLevel === '低').length,
      riskIndex: calculateRiskIndex(docs)
    })
  })
  
  res.json({
    success: true,
    data: regionData
  })
})

// 获取分类风险分布
app.get('/api/v1/analysis/categories', (req, res) => {
  const categoryData = []
  const grouped = groupByCategory()
  
  Object.entries(grouped).forEach(([category, docs]) => {
    categoryData.push({
      category,
      count: docs.length,
      percentage: (docs.length / documents.length * 100).toFixed(1)
    })
  })
  
  res.json({
    success: true,
    data: categoryData
  })
})

// 获取业务阶段分布
app.get('/api/v1/analysis/stages', (req, res) => {
  const stageData = []
  const grouped = groupByStage()
  
  Object.entries(grouped).forEach(([stage, docs]) => {
    stageData.push({
      stage,
      count: docs.length,
      percentage: (docs.length / documents.length * 100).toFixed(1)
    })
  })
  
  res.json({
    success: true,
    data: stageData
  })
})

// 获取高风险文献列表
app.get('/api/v1/analysis/high-risk', (req, res) => {
  const highRiskDocs = documents.filter(d => d.riskLevel === '高')
  
  res.json({
    success: true,
    data: highRiskDocs
  })
})

// ---------- 专题API ----------

// 获取专题列表
app.get('/api/v1/topics', (req, res) => {
  res.json({
    success: true,
    data: topics
  })
})

// 获取专题详情
app.get('/api/v1/topics/:id', (req, res) => {
  const topic = topics.find(t => t.id === req.params.id)
  
  if (!topic) {
    return res.status(404).json({
      success: false,
      message: '专题不存在'
    })
  }
  
  res.json({
    success: true,
    data: topic
  })
})

// 获取专题下的文献
app.get('/api/v1/topics/:id/documents', (req, res) => {
  const topic = topics.find(t => t.id === req.params.id)
  
  if (!topic) {
    return res.status(404).json({
      success: false,
      message: '专题不存在'
    })
  }
  
  // 根据专题标签筛选文献
  const topicDocs = documents.filter(doc =>
    doc.keywords.some(k => topic.tags.some(t => k.includes(t) || t.includes(k)))
  )
  
  res.json({
    success: true,
    data: topicDocs
  })
})

// ---------- 模板API ----------

// 获取模板列表
app.get('/api/v1/templates', (req, res) => {
  const { category } = req.query
  
  let filteredTemplates = [...templates]
  
  if (category) {
    filteredTemplates = filteredTemplates.filter(t => t.category === category)
  }
  
  res.json({
    success: true,
    data: filteredTemplates
  })
})

// 获取模板分类
app.get('/api/v1/templates/categories', (req, res) => {
  const categories = [
    { id: 'checklist', name: '检查清单', count: templates.filter(t => t.category === 'checklist').length },
    { id: 'report', name: '报告模板', count: templates.filter(t => t.category === 'report').length },
    { id: 'guide', name: '指南手册', count: templates.filter(t => t.category === 'guide').length },
    { id: 'analysis', name: '分析模板', count: templates.filter(t => t.category === 'analysis').length }
  ]
  
  res.json({
    success: true,
    data: categories
  })
})

// ---------- 工作台API ----------

// 获取收藏列表
app.get('/api/v1/workspace/favorites', authMiddleware, (req, res) => {
  const userFavorites = favorites.filter(f => f.userId === req.user.id)
  
  res.json({
    success: true,
    data: userFavorites
  })
})

// 添加收藏
app.post('/api/v1/workspace/favorites', authMiddleware, (req, res) => {
  const { documentId, title } = req.body
  
  const newFavorite = {
    id: Date.now(),
    userId: req.user.id,
    documentId,
    title,
    createdAt: new Date().toISOString()
  }
  
  favorites.push(newFavorite)
  
  res.json({
    success: true,
    data: newFavorite
  })
})

// 移除收藏
app.delete('/api/v1/workspace/favorites/:id', authMiddleware, (req, res) => {
  const index = favorites.findIndex(f => f.id === parseInt(req.params.id) && f.userId === req.user.id)
  
  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: '收藏不存在'
    })
  }
  
  favorites.splice(index, 1)
  
  res.json({
    success: true,
    message: '收藏已移除'
  })
})

// 获取笔记列表
app.get('/api/v1/workspace/notes', authMiddleware, (req, res) => {
  const userNotes = notes.filter(n => n.userId === req.user.id)
  
  res.json({
    success: true,
    data: userNotes
  })
})

// 创建笔记
app.post('/api/v1/workspace/notes', authMiddleware, (req, res) => {
  const { documentId, title, content } = req.body
  
  const newNote = {
    id: Date.now(),
    userId: req.user.id,
    documentId,
    title,
    content,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
  
  notes.push(newNote)
  
  res.json({
    success: true,
    data: newNote
  })
})

// 更新笔记
app.put('/api/v1/workspace/notes/:id', authMiddleware, (req, res) => {
  const { title, content } = req.body
  const note = notes.find(n => n.id === parseInt(req.params.id) && n.userId === req.user.id)
  
  if (!note) {
    return res.status(404).json({
      success: false,
      message: '笔记不存在'
    })
  }
  
  note.title = title || note.title
  note.content = content || note.content
  note.updatedAt = new Date().toISOString()
  
  res.json({
    success: true,
    data: note
  })
})

// 删除笔记
app.delete('/api/v1/workspace/notes/:id', authMiddleware, (req, res) => {
  const index = notes.findIndex(n => n.id === parseInt(req.params.id) && n.userId === req.user.id)
  
  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: '笔记不存在'
    })
  }
  
  notes.splice(index, 1)
  
  res.json({
    success: true,
    message: '笔记已删除'
  })
})

// 获取追踪列表
app.get('/api/v1/workspace/tracking', authMiddleware, (req, res) => {
  const userTracking = tracking.filter(t => t.userId === req.user.id)
  
  res.json({
    success: true,
    data: userTracking
  })
})

// 获取通知列表
app.get('/api/v1/workspace/notifications', (req, res) => {
  res.json({
    success: true,
    data: notifications
  })
})

// 标记通知已读
app.put('/api/v1/workspace/notifications/:id/read', (req, res) => {
  const notification = notifications.find(n => n.id === parseInt(req.params.id))
  
  if (!notification) {
    return res.status(404).json({
      success: false,
      message: '通知不存在'
    })
  }
  
  notification.read = true
  
  res.json({
    success: true,
    data: notification
  })
})

// ---------- 搜索API ----------

// 全局搜索
app.get('/api/v1/search', (req, res) => {
  const { q } = req.query
  
  if (!q) {
    return res.json({
      success: true,
      data: { documents: [], topics: [], templates: [] }
    })
  }
  
  const docResults = documents.filter(doc =>
    doc.title.includes(q) || doc.summary.includes(q)
  )
  
  const topicResults = topics.filter(topic =>
    topic.name.includes(q) || topic.description.includes(q)
  )
  
  const templateResults = templates.filter(template =>
    template.name.includes(q) || template.description.includes(q)
  )
  
  res.json({
    success: true,
    data: {
      documents: docResults,
      topics: topicResults,
      templates: templateResults,
      total: docResults.length + topicResults.length + templateResults.length
    }
  })
})

// 搜索建议
app.get('/api/v1/search/suggestions', (req, res) => {
  const { q } = req.query
  
  if (!q || q.length < 2) {
    return res.json({
      success: true,
      data: []
    })
  }
  
  // 从文献标题中提取建议
  const suggestions = documents
    .filter(doc => doc.title.includes(q))
    .slice(0, 5)
    .map(doc => ({
      type: 'document',
      id: doc.id,
      text: doc.title
    }))
  
  res.json({
    success: true,
    data: suggestions
  })
})

// ============================================
// 辅助函数
// ============================================

function groupByCategory() {
  const grouped = {}
  documents.forEach(doc => {
    grouped[doc.category] = grouped[doc.category] || []
    grouped[doc.category].push(doc)
  })
  return grouped
}

function groupByRegion() {
  const grouped = {}
  documents.forEach(doc => {
    grouped[doc.region] = grouped[doc.region] || []
    grouped[doc.region].push(doc)
  })
  return grouped
}

function groupByStage() {
  const grouped = {}
  documents.forEach(doc => {
    grouped[doc.businessStage] = grouped[doc.businessStage] || []
    grouped[doc.businessStage].push(doc)
  })
  return grouped
}

function calculateRiskIndex(docs) {
  const weights = { '高': 100, '中': 50, '低': 10 }
  const totalWeight = docs.reduce((sum, doc) => sum + weights[doc.riskLevel], 0)
  return Math.min(100, Math.round(totalWeight / docs.length))
}

// ============================================
// 错误处理
// ============================================

// 404处理
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API端点不存在'
  })
})

// 错误处理
app.use((err, req, res, next) => {
  console.error('Server Error:', err)
  res.status(500).json({
    success: false,
    message: '服务器内部错误'
  })
})

// ============================================
// 启动服务器
// ============================================

app.listen(PORT, () => {
  console.log('========================================')
  console.log('紫金合规平台 API服务已启动')
  console.log(`端口: ${PORT}`)
  console.log(`地址: http://localhost:${PORT}`)
  console.log('========================================')
  console.log('可用API端点:')
  console.log('  - POST /api/v1/auth/login')
  console.log('  - GET  /api/v1/documents')
  console.log('  - GET  /api/v1/documents/:id')
  console.log('  - GET  /api/v1/documents/stats')
  console.log('  - GET  /api/v1/analysis/overview')
  console.log('  - GET  /api/v1/topics')
  console.log('  - GET  /api/v1/templates')
  console.log('  - GET  /api/v1/workspace/favorites')
  console.log('  - GET  /api/v1/search')
  console.log('========================================')
})