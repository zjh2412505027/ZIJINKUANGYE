/**
 * Pinia Store - 文献库状态管理
 * 
 * 功能：
 * - 管理文献列表数据
 * - 处理筛选和搜索状态
 * - 缓存文献详情
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../api'

export const useDocumentStore = defineStore('documents', () => {
  // 状态
  const documents = ref([])
  const currentDocument = ref(null)
  const stats = ref(null)
  const loading = ref(false)
  const error = ref(null)
  
  // 分页状态
  const pagination = ref({
    page: 1,
    pageSize: 10,
    total: 0
  })
  
  // 筛选状态
  const filters = ref({
    category: null,
    region: null,
    riskLevel: null,
    keyword: null,
    sourceType: null
  })
  
  // 计算属性
  const filteredDocuments = computed(() => {
    return documents.value
  })
  
  const highRiskDocuments = computed(() => {
    return documents.value.filter(doc => doc.riskLevel === '高')
  })
  
  const categories = computed(() => {
    const cats = new Set()
    documents.value.forEach(doc => cats.add(doc.category))
    return Array.from(cats)
  })
  
  const regions = computed(() => {
    const regs = new Set()
    documents.value.forEach(doc => regs.add(doc.region))
    return Array.from(regs)
  })
  
  // 操作方法
  
  /**
   * 获取文献列表
   * @param {Object} params - 可选的查询参数
   */
  async function fetchDocuments(params = {}) {
    loading.value = true
    error.value = null
    
    try {
      const queryParams = {
        page: pagination.value.page,
        pageSize: pagination.value.pageSize,
        ...filters.value,
        ...params
      }
      
      const response = await api.getDocuments(queryParams)
      
      if (response.success) {
        documents.value = response.data.items || response.data
        pagination.value.total = response.data.total || documents.value.length
      }
      
      return response
    } catch (err) {
      error.value = err.error?.message || '获取文献列表失败'
      throw err
    } finally {
      loading.value = false
    }
  }
  
  /**
   * 获取文献详情
   * @param {number|string} id - 文献ID
   */
  async function fetchDocumentDetail(id) {
    loading.value = true
    error.value = null
    
    try {
      const response = await api.getDocumentDetail(id)
      
      if (response.success) {
        currentDocument.value = response.data
      }
      
      return response
    } catch (err) {
      error.value = err.error?.message || '获取文献详情失败'
      throw err
    } finally {
      loading.value = false
    }
  }
  
  /**
   * 获取文献统计数据
   */
  async function fetchStats() {
    try {
      const response = await api.getDocumentStats()
      
      if (response.success) {
        stats.value = response.data
      }
      
      return response
    } catch (err) {
      console.error('获取统计数据失败:', err)
      throw err
    }
  }
  
  /**
   * 搜索文献
   * @param {string} keyword - 搜索关键词
   */
  async function searchDocuments(keyword) {
    loading.value = true
    error.value = null
    
    try {
      const response = await api.searchDocuments({ keyword })
      
      if (response.success) {
        documents.value = response.data.items || response.data
      }
      
      return response
    } catch (err) {
      error.value = err.error?.message || '搜索失败'
      throw err
    } finally {
      loading.value = false
    }
  }
  
  /**
   * 设置筛选条件
   * @param {Object} newFilters - 新的筛选条件
   */
  function setFilters(newFilters) {
    filters.value = { ...filters.value, ...newFilters }
    pagination.value.page = 1 // 重置页码
  }
  
  /**
   * 清除筛选条件
   */
  function clearFilters() {
    filters.value = {
      category: null,
      region: null,
      riskLevel: null,
      keyword: null,
      sourceType: null
    }
    pagination.value.page = 1
  }
  
  /**
   * 设置分页
   * @param {number} page - 页码
   * @param {number} pageSize - 每页数量（可选）
   */
  function setPagination(page, pageSize) {
    pagination.value.page = page
    if (pageSize) {
      pagination.value.pageSize = pageSize
    }
  }
  
  /**
   * 重置状态
   */
  function reset() {
    documents.value = []
    currentDocument.value = null
    stats.value = null
    error.value = null
    pagination.value = { page: 1, pageSize: 10, total: 0 }
    clearFilters()
  }
  
  return {
    // 状态
    documents,
    currentDocument,
    stats,
    loading,
    error,
    pagination,
    filters,
    
    // 计算属性
    filteredDocuments,
    highRiskDocuments,
    categories,
    regions,
    
    // 方法
    fetchDocuments,
    fetchDocumentDetail,
    fetchStats,
    searchDocuments,
    setFilters,
    clearFilters,
    setPagination,
    reset
  }
})