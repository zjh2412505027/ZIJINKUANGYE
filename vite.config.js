import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  
  // 开发服务器配置
  server: {
    port: 5175,
    host: true, // 允许外部访问
    
    // API代理配置 - 解决跨域问题
    proxy: {
      // 主API代理
      '/api/v1': {
        target: 'http://localhost:3001', // 后端服务地址
        changeOrigin: true,
        secure: false,
        
        // 重写路径（如果后端不需要/api/v1前缀）
        // rewrite: (path) => path.replace(/^\/api\/v1/, ''),
        
        // 代理配置
        configure: (proxy, options) => {
          proxy.on('proxyReq', (proxyReq, req, res) => {
            console.log(`[Proxy] ${req.method} ${req.url} -> ${options.target}`)
          })
          
          proxy.on('proxyRes', (proxyRes, req, res) => {
            console.log(`[Proxy Response] ${req.url} - Status: ${proxyRes.statusCode}`)
          })
          
          proxy.on('error', (err, req, res) => {
            console.error('[Proxy Error]', err)
          })
        }
      },
      
      // 认证API代理（仅代理API请求，不影响前端路由）
      '/auth/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false
      },
      
      // 文件上传代理
      '/upload': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false
      }
    },
    
    // CORS配置
    cors: true
  },
  
  // 构建配置
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    
    // 代码分割优化
    rollupOptions: {
      output: {
        manualChunks: {
          // 将Vue相关库分离
          'vue-vendor': ['vue', 'vue-router', 'pinia'],
          // 将UI库分离
          'ui-vendor': ['element-plus', 'vant'],
          // 将图表库分离
          'chart-vendor': ['echarts'],
          // 将工具库分离
          'util-vendor': ['axios', 'swiper']
        }
      }
    },
    
    // 调整chunk大小警告限制
    chunkSizeWarningLimit: 600
  },
  
  // 路径别名
  resolve: {
    alias: {
      '@': '/src',
      '@api': '/src/api',
      '@stores': '/src/stores',
      '@components': '/src/components',
      '@views': '/src/views',
      '@data': '/src/data'
    }
  },
  
  // 环境变量定义
  define: {
    __APP_VERSION__: JSON.stringify('2.0.0'),
    __API_BASE_URL__: JSON.stringify(process.env.NODE_ENV === 'production' 
      ? 'https://api.zijin-compliance.com/v1' 
      : '/api/v1')
  }
})