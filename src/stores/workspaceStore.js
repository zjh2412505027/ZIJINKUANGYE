/**
 * Pinia Store - 工作台状态管理
 * 
 * 功能：
 * - 管理收藏、笔记、追踪
 * - 处理通知状态
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../api'

export const useWorkspaceStore = defineStore('workspace', () => {
  // 状态
  const favorites = ref([])
  const notes = ref([])
  const tracking = ref([])
  const notifications = ref([])
  const loading = ref(false)
  const error = ref(null)
  
  // 计算属性
  const unreadCount = computed(() => {
    return notifications.value.filter(n => !n.read).length
  })
  
  const favoriteCount = computed(() => favorites.value.length)
  
  const noteCount = computed(() => notes.value.length)
  
  const trackingCount = computed(() => tracking.value.length)
  
  // ---------- 收藏操作 ----------
  
  /**
   * 获取收藏列表
   */
  async function fetchFavorites() {
    loading.value = true
    error.value = null
    
    try {
      const response = await api.getFavorites()
      
      if (response.success) {
        favorites.value = response.data
      }
      
      return response
    } catch (err) {
      error.value = err.error?.message || '获取收藏列表失败'
      throw err
    } finally {
      loading.value = false
    }
  }
  
  /**
   * 添加收藏
   * @param {Object} item - 收藏项目 { type, id, title }
   */
  async function addFavorite(item) {
    try {
      const response = await api.addFavorite(item)
      
      if (response.success) {
        favorites.value.unshift(response.data)
      }
      
      return response
    } catch (err) {
      error.value = err.error?.message || '添加收藏失败'
      throw err
    }
  }
  
  /**
   * 移除收藏
   * @param {number|string} id - 收藏ID
   */
  async function removeFavorite(id) {
    try {
      const response = await api.removeFavorite(id)
      
      if (response.success) {
        favorites.value = favorites.value.filter(f => f.id !== id)
      }
      
      return response
    } catch (err) {
      error.value = err.error?.message || '移除收藏失败'
      throw err
    }
  }
  
  /**
   * 检查是否已收藏
   * @param {number|string} documentId - 文献ID
   */
  function isFavorite(documentId) {
    return favorites.value.some(f => f.documentId === documentId)
  }
  
  // ---------- 笔记操作 ----------
  
  /**
   * 获取笔记列表
   */
  async function fetchNotes() {
    loading.value = true
    error.value = null
    
    try {
      const response = await api.getNotes()
      
      if (response.success) {
        notes.value = response.data
      }
      
      return response
    } catch (err) {
      error.value = err.error?.message || '获取笔记列表失败'
      throw err
    } finally {
      loading.value = false
    }
  }
  
  /**
   * 创建笔记
   * @param {Object} data - 笔记数据 { documentId, content, title }
   */
  async function createNote(data) {
    try {
      const response = await api.createNote(data)
      
      if (response.success) {
        notes.value.unshift(response.data)
      }
      
      return response
    } catch (err) {
      error.value = err.error?.message || '创建笔记失败'
      throw err
    }
  }
  
  /**
   * 更新笔记
   * @param {number|string} id - 笔记ID
   * @param {Object} data - 笔记数据
   */
  async function updateNote(id, data) {
    try {
      const response = await api.updateNote(id, data)
      
      if (response.success) {
        const index = notes.value.findIndex(n => n.id === id)
        if (index !== -1) {
          notes.value[index] = response.data
        }
      }
      
      return response
    } catch (err) {
      error.value = err.error?.message || '更新笔记失败'
      throw err
    }
  }
  
  /**
   * 删除笔记
   * @param {number|string} id - 笔记ID
   */
  async function deleteNote(id) {
    try {
      const response = await api.deleteNote(id)
      
      if (response.success) {
        notes.value = notes.value.filter(n => n.id !== id)
      }
      
      return response
    } catch (err) {
      error.value = err.error?.message || '删除笔记失败'
      throw err
    }
  }
  
  // ---------- 追踪操作 ----------
  
  /**
   * 获取追踪列表
   */
  async function fetchTracking() {
    loading.value = true
    error.value = null
    
    try {
      const response = await api.getTracking()
      
      if (response.success) {
        tracking.value = response.data
      }
      
      return response
    } catch (err) {
      error.value = err.error?.message || '获取追踪列表失败'
      throw err
    } finally {
      loading.value = false
    }
  }
  
  /**
   * 检查是否已追踪
   * @param {number|string} topicId - 专题ID
   */
  function isTracking(topicId) {
    return tracking.value.some(t => t.topicId === topicId)
  }
  
  // ---------- 通知操作 ----------
  
  /**
   * 获取通知列表
   * @param {Object} params - 查询参数
   */
  async function fetchNotifications(params = {}) {
    loading.value = true
    error.value = null
    
    try {
      const response = await api.getNotifications(params)
      
      if (response.success) {
        notifications.value = response.data
      }
      
      return response
    } catch (err) {
      error.value = err.error?.message || '获取通知列表失败'
      throw err
    } finally {
      loading.value = false
    }
  }
  
  /**
   * 标记通知已读
   * @param {number|string} id - 通知ID
   */
  async function markNotificationRead(id) {
    try {
      const response = await api.markNotificationRead(id)
      
      if (response.success) {
        const notification = notifications.value.find(n => n.id === id)
        if (notification) {
          notification.read = true
        }
      }
      
      return response
    } catch (err) {
      error.value = err.error?.message || '标记通知失败'
      throw err
    }
  }
  
  /**
   * 标记所有通知已读
   */
  async function markAllNotificationsRead() {
    try {
      const unreadNotifications = notifications.value.filter(n => !n.read)
      
      for (const notification of unreadNotifications) {
        await api.markNotificationRead(notification.id)
        notification.read = true
      }
    } catch (err) {
      error.value = err.error?.message || '标记所有通知失败'
      throw err
    }
  }
  
  /**
   * 初始化工作台数据
   */
  async function init() {
    await Promise.all([
      fetchFavorites(),
      fetchNotes(),
      fetchTracking(),
      fetchNotifications()
    ])
  }
  
  /**
   * 清除错误
   */
  function clearError() {
    error.value = null
  }
  
  return {
    // 状态
    favorites,
    notes,
    tracking,
    notifications,
    loading,
    error,
    
    // 计算属性
    unreadCount,
    favoriteCount,
    noteCount,
    trackingCount,
    
    // 方法
    fetchFavorites,
    addFavorite,
    removeFavorite,
    isFavorite,
    fetchNotes,
    createNote,
    updateNote,
    deleteNote,
    fetchTracking,
    isTracking,
    fetchNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    init,
    clearError
  }
})