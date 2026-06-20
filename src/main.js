import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
import { pinia } from './stores'

// 创建Vue应用实例
const app = createApp(App)

// 注册Pinia状态管理
app.use(pinia)

// 注册路由
app.use(router)

// 初始化认证状态（从localStorage恢复）
import { useAuthStore } from './stores/authStore'
const authStore = useAuthStore()
authStore.init()

// 全局错误处理
app.config.errorHandler = (err, vm, info) => {
  console.error('[Vue Error]', err, info)
  // 可以在这里添加错误上报逻辑
}

// 全局警告处理（开发模式）
if (import.meta.env.DEV) {
  app.config.warnHandler = (msg, vm, trace) => {
    console.warn('[Vue Warning]', msg, trace)
  }
}

// 挂载应用
app.mount('#app')

// 开发模式下输出应用信息
if (import.meta.env.DEV) {
  console.log('========================================')
  console.log('紫金合规平台 v2.0')
  console.log('开发模式已启用')
  console.log('API代理: /api/v1 -> http://localhost:3001')
  console.log('========================================')
}