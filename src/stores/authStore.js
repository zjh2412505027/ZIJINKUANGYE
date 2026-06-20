/**
 * Pinia Store - 用户认证状态管理
 * 
 * 功能：
 * - 管理用户登录状态
 * - 处理认证token
 * - 用户信息缓存
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../api'

export const useAuthStore = defineStore('auth', () => {
  // 状态
  const user = ref(null)
  const token = ref(localStorage.getItem('auth_token') || null)
  const loading = ref(false)
  const error = ref(null)
  
  // 计算属性
  const isAuthenticated = computed(() => !!token.value && !!user.value)
  
  const userName = computed(() => user.value?.name || user.value?.username || '未登录')
  
  const userRole = computed(() => user.value?.role || 'guest')
  
  // 操作方法
  
  /**
   * 用户登录
   * @param {Object} userData - 用户数据或登录凭证
   * @param {boolean} remember - 是否记住登录状态
   */
  async function login(userData, remember = false) {
    loading.value = true
    error.value = null
    
    try {
      // 如果是模拟数据（已包含用户信息），直接使用
      if (userData.id && userData.username) {
        // 模拟登录成功
        const mockToken = 'mock_token_' + Date.now()
        token.value = mockToken
        user.value = userData
        
        // 存储token到localStorage
        localStorage.setItem('auth_token', mockToken)
        
        // 存储用户信息
        localStorage.setItem('user_info', JSON.stringify(userData))
        
        return { success: true, data: { token: mockToken, user: userData } }
      }
      
      // 真实API登录
      const response = await api.login(userData)
      
      if (response.success) {
        token.value = response.data.token
        user.value = response.data.user
        
        // 存储token到localStorage
        localStorage.setItem('auth_token', response.data.token)
        
        // 存储用户信息
        if (response.data.user) {
          localStorage.setItem('user_info', JSON.stringify(response.data.user))
        }
      }
      
      return response
    } catch (err) {
      error.value = err.error?.message || '登录失败'
      throw err
    } finally {
      loading.value = false
    }
  }
  
  /**
   * 用户登出
   */
  async function logout() {
    loading.value = true
    
    try {
      await api.logout()
    } catch (err) {
      console.error('登出请求失败:', err)
    }
    
    // 清除本地状态
    token.value = null
    user.value = null
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user_info')
    
    loading.value = false
  }
  
  /**
   * 获取用户信息
   */
  async function fetchProfile() {
    if (!token.value) return null
    
    loading.value = true
    
    try {
      const response = await api.getProfile()
      
      if (response.success) {
        user.value = response.data
      }
      
      return response
    } catch (err) {
      // 如果获取用户信息失败，可能是token过期
      if (err.error?.code === 'UNAUTHORIZED') {
        logout()
      }
      throw err
    } finally {
      loading.value = false
    }
  }
  
  /**
   * 更新用户信息
   * @param {Object} data - 用户数据
   */
  async function updateProfile(data) {
    loading.value = true
    error.value = null
    
    try {
      const response = await api.updateProfile(data)
      
      if (response.success) {
        user.value = response.data
        localStorage.setItem('user_info', JSON.stringify(response.data))
      }
      
      return response
    } catch (err) {
      error.value = err.error?.message || '更新用户信息失败'
      throw err
    } finally {
      loading.value = false
    }
  }
  
  /**
   * 刷新token
   */
  async function refreshToken() {
    try {
      const response = await api.refreshToken()
      
      if (response.success) {
        token.value = response.data.token
        localStorage.setItem('auth_token', response.data.token)
      }
      
      return response
    } catch (err) {
      // 刷新失败，需要重新登录
      logout()
      throw err
    }
  }
  
  /**
   * 初始化 - 从localStorage恢复用户状态
   */
  function init() {
    const savedToken = localStorage.getItem('auth_token')
    const savedUser = localStorage.getItem('user_info')
    
    if (savedToken) {
      token.value = savedToken
    }
    
    if (savedUser) {
      try {
        user.value = JSON.parse(savedUser)
      } catch (e) {
        console.error('解析用户信息失败:', e)
      }
    }
    
    // 如果有token但没有用户信息，尝试获取
    if (savedToken && !savedUser) {
      fetchProfile()
    }
  }
  
  /**
   * 清除错误
   */
  function clearError() {
    error.value = null
  }
  
  return {
    // 状态
    user,
    token,
    loading,
    error,
    
    // 计算属性
    isAuthenticated,
    userName,
    userRole,
    
    // 方法
    login,
    logout,
    fetchProfile,
    updateProfile,
    refreshToken,
    init,
    clearError
  }
})