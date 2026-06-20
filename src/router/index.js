import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Library from '../views/Library.vue'
import Analysis from '../views/Analysis.vue'
import Topics from '../views/Topics.vue'
import Templates from '../views/Templates.vue'
import Workspace from '../views/Workspace.vue'
import Auth from '../views/Auth.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: Home,
      meta: { title: '首页' }
    },
    {
      path: '/auth',
      name: 'auth',
      component: Auth,
      meta: { title: '登录注册', guestOnly: true }
    },
    {
      path: '/library',
      name: 'library',
      component: Library,
      meta: { title: '文献库' }
    },
    {
      path: '/analysis',
      name: 'analysis',
      component: Analysis,
      meta: { title: '风险分析' }
    },
    {
      path: '/topics',
      name: 'topics',
      component: Topics,
      meta: { title: '专题追踪' }
    },
    {
      path: '/topics/:id',
      name: 'topic-detail',
      component: Topics,
      meta: { title: '专题详情' }
    },
    {
      path: '/templates',
      name: 'templates',
      component: Templates,
      meta: { title: '合规模板' }
    },
    {
      path: '/workspace',
      name: 'workspace',
      component: Workspace,
      meta: { title: '工作台' }
    }
  ],
  scrollBehavior(to, from, savedPosition) {
    if (to.hash) {
      return {
        el: to.hash,
        behavior: 'smooth',
      }
    }
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  },
})

// 更新页面标题
router.afterEach((to) => {
  const title = to.meta.title ? `${to.meta.title} - 紫金合规` : '紫金合规'
  document.title = title
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 检查是否已登录
  const isAuthenticated = !!localStorage.getItem('auth_token')
  
  // 如果已登录用户访问登录/注册页面，重定向到首页
  if (to.meta.guestOnly && isAuthenticated) {
    next('/')
    return
  }
  
  // 其他情况正常放行
  next()
})

export default router
