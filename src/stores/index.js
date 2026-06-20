/**
 * Pinia Store 入口文件
 * 
 * 统一导出所有store模块
 */

import { createPinia } from 'pinia'

// 导出各个store模块
export { useDocumentStore } from './documentStore'
export { useAuthStore } from './authStore'
export { useWorkspaceStore } from './workspaceStore'

// 创建并导出Pinia实例
export const pinia = createPinia()

export default pinia