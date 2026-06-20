/**
 * API 服务层 - 管理所有前后端数据交互
 * 
 * 功能：
 * - 统一管理API端点
 * - 处理请求/响应拦截
 * - 错误处理和重试机制
 * - 认证授权管理
 */

import axios from 'axios'

// API基础配置
const API_CONFIG = {
  // 开发环境使用本地代理，生产环境使用实际API地址
  baseURL: import.meta.env.PROD 
    ? 'https://api.zijin-compliance.com/v1' 
    : '/api/v1',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
}

// 创建axios实例
const apiClient = axios.create(API_CONFIG)

// 请求拦截器 - 添加认证token
apiClient.interceptors.request.use(
  (config) => {
    // 从localStorage获取token
    const token = localStorage.getItem('auth_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    
    // 添加请求ID用于追踪
    config.metadata = { requestId: Date.now().toString(36) }
    
    console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`, {
      requestId: config.metadata.requestId,
      params: config.params,
      data: config.data
    })
    
    return config
  },
  (error) => {
    console.error('[API Request Error]', error)
    return Promise.reject(error)
  }
)

// 响应拦截器 - 统一处理响应和错误
apiClient.interceptors.response.use(
  (response) => {
    console.log(`[API Response] ${response.config.url}`, {
      requestId: response.config.metadata?.requestId,
      status: response.status,
      data: response.data
    })
    
    // 标准化响应格式
    return {
      success: true,
      data: response.data,
      status: response.status,
      message: '请求成功'
    }
  },
  (error) => {
    const { response, config } = error
    
    // 错误分类处理
    let errorMessage = '请求失败'
    let errorCode = 'UNKNOWN_ERROR'
    
    if (response) {
      // 服务器返回错误
      switch (response.status) {
        case 400:
          errorMessage = '请求参数错误'
          errorCode = 'BAD_REQUEST'
          break
        case 401:
          errorMessage = '认证失败，请重新登录'
          errorCode = 'UNAUTHORIZED'
          // 清除过期token
          localStorage.removeItem('auth_token')
          break
        case 403:
          errorMessage = '无权限访问该资源'
          errorCode = 'FORBIDDEN'
          break
        case 404:
          errorMessage = '请求的资源不存在'
          errorCode = 'NOT_FOUND'
          break
        case 500:
          errorMessage = '服务器内部错误'
          errorCode = 'SERVER_ERROR'
          break
        case 502:
          errorMessage = '服务暂时不可用'
          errorCode = 'SERVICE_UNAVAILABLE'
          break
        default:
          errorMessage = response.data?.message || `服务器错误 (${response.status})`
          errorCode = 'SERVER_ERROR'
      }
    } else if (error.code === 'ECONNABORTED') {
      errorMessage = '请求超时，请稍后重试'
      errorCode = 'TIMEOUT'
    } else if (error.message === 'Network Error') {
      errorMessage = '网络连接失败，请检查网络'
      errorCode = 'NETWORK_ERROR'
    }
    
    console.error('[API Error]', {
      requestId: config?.metadata?.requestId,
      url: config?.url,
      errorCode,
      errorMessage,
      status: response?.status
    })
    
    return Promise.reject({
      success: false,
      error: {
        code: errorCode,
        message: errorMessage,
        details: response?.data
      },
      status: response?.status || 0
    })
  }
)

// ============================================
// API端点定义
// ============================================

const endpoints = {
  // 文献库相关
  documents: {
    list: '/documents',
    detail: (id) => `/documents/${id}`,
    search: '/documents/search',
    byCategory: (category) => `/documents/category/${category}`,
    byRegion: (region) => `/documents/region/${region}`,
    byRiskLevel: (level) => `/documents/risk/${level}`,
    stats: '/documents/stats'
  },
  
  // 风险分析相关
  analysis: {
    overview: '/analysis/overview',
    byRegion: '/analysis/regions',
    byCategory: '/analysis/categories',
    byStage: '/analysis/stages',
    riskTrend: '/analysis/trend',
    highRiskList: '/analysis/high-risk'
  },
  
  // 专题追踪相关
  topics: {
    list: '/topics',
    detail: (id) => `/topics/${id}`,
    documents: (id) => `/topics/${id}/documents`,
    follow: (id) => `/topics/${id}/follow`,
    unfollow: (id) => `/topics/${id}/unfollow`
  },
  
  // 合规模板相关
  templates: {
    list: '/templates',
    detail: (id) => `/templates/${id}`,
    categories: '/templates/categories',
    download: (id) => `/templates/${id}/download`
  },
  
  // 用户工作台相关
  workspace: {
    favorites: '/workspace/favorites',
    addFavorite: '/workspace/favorites',
    removeFavorite: (id) => `/workspace/favorites/${id}`,
    notes: '/workspace/notes',
    addNote: '/workspace/notes',
    updateNote: (id) => `/workspace/notes/${id}`,
    deleteNote: (id) => `/workspace/notes/${id}`,
    tracking: '/workspace/tracking',
    notifications: '/workspace/notifications',
    markRead: (id) => `/workspace/notifications/${id}/read`
  },
  
  // 搜索相关
  search: {
    global: '/search',
    suggestions: '/search/suggestions',
    history: '/search/history'
  },
  
  // 用户认证相关
  auth: {
    login: '/auth/login',
    logout: '/auth/logout',
    register: '/auth/register',
    profile: '/auth/profile',
    updateProfile: '/auth/profile',
    refreshToken: '/auth/refresh-token'
  }
}

// ============================================
// API方法封装
// ============================================

const api = {
  // ---------- 文献库 ----------
  
  /**
   * 获取文献列表
   * @param {Object} params - 查询参数
   * @param {number} params.page - 页码
   * @param {number} params.pageSize - 每页数量
   * @param {string} params.category - 分类筛选
   * @param {string} params.region - 地区筛选
   * @param {string} params.riskLevel - 风险等级筛选
   * @param {string} params.keyword - 关键词搜索
   */
  getDocuments(params = {}) {
    return apiClient.get(endpoints.documents.list, { params })
  },
  
  /**
   * 获取文献详情
   * @param {number|string} id - 文献ID
   */
  getDocumentDetail(id) {
    return apiClient.get(endpoints.documents.detail(id))
  },
  
  /**
   * 搜索文献
   * @param {Object} params - 搜索参数
   */
  searchDocuments(params) {
    return apiClient.post(endpoints.documents.search, params)
  },
  
  /**
   * 获取文献统计数据
   */
  getDocumentStats() {
    return apiClient.get(endpoints.documents.stats)
  },
  
  // ---------- 风险分析 ----------
  
  /**
   * 获取风险分析概览数据
   */
  getAnalysisOverview() {
    return apiClient.get(endpoints.analysis.overview)
  },
  
  /**
   * 获取地区风险分布
   */
  getAnalysisByRegion() {
    return apiClient.get(endpoints.analysis.byRegion)
  },
  
  /**
   * 获取分类风险分布
   */
  getAnalysisByCategory() {
    return apiClient.get(endpoints.analysis.byCategory)
  },
  
  /**
   * 获取业务阶段分布
   */
  getAnalysisByStage() {
    return apiClient.get(endpoints.analysis.byStage)
  },
  
  /**
   * 获取高风险文献列表
   * @param {Object} params - 查询参数
   */
  getHighRiskList(params = {}) {
    return apiClient.get(endpoints.analysis.highRiskList, { params })
  },
  
  // ---------- 专题追踪 ----------
  
  /**
   * 获取专题列表
   */
  getTopics() {
    return apiClient.get(endpoints.topics.list)
  },
  
  /**
   * 获取专题详情
   * @param {number|string} id - 专题ID
   */
  getTopicDetail(id) {
    return apiClient.get(endpoints.topics.detail(id))
  },
  
  /**
   * 获取专题下的文献
   * @param {number|string} id - 专题ID
   * @param {Object} params - 查询参数
   */
  getTopicDocuments(id, params = {}) {
    return apiClient.get(endpoints.topics.documents(id), { params })
  },
  
  /**
   * 关注专题
   * @param {number|string} id - 专题ID
   */
  followTopic(id) {
    return apiClient.post(endpoints.topics.follow(id))
  },
  
  /**
   * 取消关注专题
   * @param {number|string} id - 专题ID
   */
  unfollowTopic(id) {
    return apiClient.delete(endpoints.topics.unfollow(id))
  },
  
  // ---------- 合规模板 ----------
  
  /**
   * 获取模板列表
   * @param {Object} params - 查询参数
   */
  getTemplates(params = {}) {
    return apiClient.get(endpoints.templates.list, { params })
  },
  
  /**
   * 获取模板详情
   * @param {number|string} id - 模板ID
   */
  getTemplateDetail(id) {
    return apiClient.get(endpoints.templates.detail(id))
  },
  
  /**
   * 获取模板分类
   */
  getTemplateCategories() {
    return apiClient.get(endpoints.templates.categories)
  },
  
  // ---------- 用户工作台 ----------
  
  /**
   * 获取收藏列表
   */
  getFavorites() {
    return apiClient.get(endpoints.workspace.favorites)
  },
  
  /**
   * 添加收藏
   * @param {Object} data - 收藏数据
   */
  addFavorite(data) {
    return apiClient.post(endpoints.workspace.addFavorite, data)
  },
  
  /**
   * 移除收藏
   * @param {number|string} id - 收藏ID
   */
  removeFavorite(id) {
    return apiClient.delete(endpoints.workspace.removeFavorite(id))
  },
  
  /**
   * 获取笔记列表
   */
  getNotes() {
    return apiClient.get(endpoints.workspace.notes)
  },
  
  /**
   * 创建笔记
   * @param {Object} data - 笔记数据
   */
  createNote(data) {
    return apiClient.post(endpoints.workspace.addNote, data)
  },
  
  /**
   * 更新笔记
   * @param {number|string} id - 笔记ID
   * @param {Object} data - 笔记数据
   */
  updateNote(id, data) {
    return apiClient.put(endpoints.workspace.updateNote(id), data)
  },
  
  /**
   * 删除笔记
   * @param {number|string} id - 笔记ID
   */
  deleteNote(id) {
    return apiClient.delete(endpoints.workspace.deleteNote(id))
  },
  
  /**
   * 获取追踪列表
   */
  getTracking() {
    return apiClient.get(endpoints.workspace.tracking)
  },
  
  /**
   * 获取通知列表
   * @param {Object} params - 查询参数
   */
  getNotifications(params = {}) {
    return apiClient.get(endpoints.workspace.notifications, { params })
  },
  
  /**
   * 标记通知已读
   * @param {number|string} id - 通知ID
   */
  markNotificationRead(id) {
    return apiClient.put(endpoints.workspace.markRead(id))
  },
  
  // ---------- 搜索 ----------
  
  /**
   * 全局搜索
   * @param {Object} params - 搜索参数
   */
  globalSearch(params) {
    return apiClient.get(endpoints.search.global, { params })
  },
  
  /**
   * 获取搜索建议
   * @param {string} query - 搜索关键词
   */
  getSearchSuggestions(query) {
    return apiClient.get(endpoints.search.suggestions, { params: { q: query } })
  },
  
  // ---------- 用户认证 ----------
  
  /**
   * 用户登录
   * @param {Object} credentials - 登录凭证
   */
  login(credentials) {
    return apiClient.post(endpoints.auth.login, credentials)
  },
  
  /**
   * 用户登出
   */
  logout() {
    return apiClient.post(endpoints.auth.logout)
  },
  
  /**
   * 用户注册
   * @param {Object} userData - 用户数据
   */
  register(userData) {
    return apiClient.post(endpoints.auth.register, userData)
  },
  
  /**
   * 获取用户信息
   */
  getProfile() {
    return apiClient.get(endpoints.auth.profile)
  },
  
  /**
   * 更新用户信息
   * @param {Object} data - 用户数据
   */
  updateProfile(data) {
    return apiClient.put(endpoints.auth.updateProfile, data)
  },
  
  /**
   * 刷新认证token
   */
  refreshToken() {
    return apiClient.post(endpoints.auth.refreshToken)
  }
}

// 导出API实例和端点配置
export { api, endpoints, apiClient }
export default api