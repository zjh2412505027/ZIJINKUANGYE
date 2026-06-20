<template>
  <header class="app-header" :class="{ 'is-scrolled': isScrolled }">
    <div class="header-container">
      <!-- Logo区域 -->
      <RouterLink to="/" class="logo">
        <div class="logo-icon">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="32" height="32" rx="8" fill="currentColor" class="logo-bg"/>
            <path d="M8 24V8h6.4c1.8 0 3.2 1.4 3.2 3.2 0 1.2-.6 2.2-1.6 2.8L19.2 24h-4l-3.2-6.4H10v6.4H8zm4-8h2.4c.8 0 1.4-.6 1.4-1.4s-.6-1.4-1.4-1.4H12v2.8z" fill="var(--color-bg-card)"/>
          </svg>
        </div>
        <div class="logo-text">
          <span class="logo-title">紫金合规</span>
          <span class="logo-subtitle">跨境矿业合规平台</span>
        </div>
      </RouterLink>

      <!-- 主导航 -->
      <nav class="main-nav" :class="{ 'is-open': mobileMenuOpen }">
        <RouterLink
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          class="nav-link"
          @click="mobileMenuOpen = false"
        >
          <component :is="item.icon" class="nav-icon" />
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>

      <!-- 右侧操作区 -->
        <div class="header-actions">
          <!-- 搜索按钮 -->
          <button class="action-btn" @click="$emit('open-search')" aria-label="搜索">
            <SearchIcon />
          </button>

          <!-- 通知 -->
          <button class="action-btn has-badge" aria-label="通知">
            <BellIcon />
            <span class="badge-dot" v-if="unreadCount > 0"></span>
          </button>

          <!-- 已登录用户菜单 -->
          <div v-if="isLoggedIn" class="user-menu">
            <button class="user-btn" @click="userMenuOpen = !userMenuOpen">
              <div class="avatar">
                <span>{{ userName.charAt(0).toUpperCase() }}</span>
              </div>
              <ChevronDownIcon class="chevron" :class="{ 'is-open': userMenuOpen }" />
            </button>

            <Transition name="dropdown">
              <div v-if="userMenuOpen" class="dropdown-menu" @click="userMenuOpen = false">
                <div class="dropdown-header">
                  <span class="dropdown-username">{{ userName }}</span>
                </div>
                <RouterLink to="/workspace" class="dropdown-item">
                  <UserIcon />
                  <span>个人工作台</span>
                </RouterLink>
                <RouterLink to="/settings" class="dropdown-item">
                  <SettingsIcon />
                  <span>设置</span>
                </RouterLink>
                <div class="dropdown-divider"></div>
                <button class="dropdown-item" @click="handleLogout">
                  <LogoutIcon />
                  <span>退出登录</span>
                </button>
              </div>
            </Transition>
          </div>

          <!-- 未登录 - 登录/注册按钮 -->
          <div v-else class="auth-buttons">
            <RouterLink to="/auth" class="btn-login">登录</RouterLink>
            <RouterLink to="/auth" class="btn-register">注册</RouterLink>
          </div>

          <!-- 移动端菜单按钮 -->
          <button
            class="mobile-menu-btn"
            @click="mobileMenuOpen = !mobileMenuOpen"
            aria-label="菜单"
          >
            <span class="menu-line" :class="{ 'is-open': mobileMenuOpen }"></span>
            <span class="menu-line" :class="{ 'is-open': mobileMenuOpen }"></span>
            <span class="menu-line" :class="{ 'is-open': mobileMenuOpen }"></span>
          </button>
        </div>
    </div>
  </header>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, h, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '../../stores'

defineProps({
  unreadCount: {
    type: Number,
    default: 0
  }
})

defineEmits(['open-search'])

const router = useRouter()
const authStore = useAuthStore()

const isScrolled = ref(false)
const mobileMenuOpen = ref(false)
const userMenuOpen = ref(false)

// 从store获取登录状态和用户名
const isLoggedIn = ref(authStore.isAuthenticated)
const userName = ref(authStore.userName)

// 监听store变化
watch(() => authStore.isAuthenticated, (newVal) => {
  isLoggedIn.value = newVal
})

watch(() => authStore.userName, (newVal) => {
  userName.value = newVal
})

// 退出登录
const handleLogout = () => {
  // 清除登录状态
  authStore.logout()
  userMenuOpen.value = false
  
  // 跳转到登录页面
  router.push('/auth')
}

// 图标组件
const HomeIcon = {
  render: () => h('svg', { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' }),
    h('polyline', { points: '9 22 9 12 15 12 15 22' })
  ])
}

const BookIcon = {
  render: () => h('svg', { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20' }),
    h('path', { d: 'M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z' })
  ])
}

const ChartIcon = {
  render: () => h('svg', { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('line', { x1: 18, y1: 20, x2: 18, y2: 10 }),
    h('line', { x1: 12, y1: 20, x2: 12, y2: 4 }),
    h('line', { x1: 6, y1: 20, x2: 6, y2: 14 })
  ])
}

const FolderIcon = {
  render: () => h('svg', { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z' })
  ])
}

const ClipboardIcon = {
  render: () => h('svg', { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2' }),
    h('rect', { x: 8, y: 2, width: 8, height: 4, rx: 1, ry: 1 })
  ])
}

const SearchIcon = {
  render: () => h('svg', { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('circle', { cx: 11, cy: 11, r: 8 }),
    h('line', { x1: 21, y1: 21, x2: 16.65, y2: 16.65 })
  ])
}

const BellIcon = {
  render: () => h('svg', { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9' }),
    h('path', { d: 'M13.73 21a2 2 0 0 1-3.46 0' })
  ])
}

const ChevronDownIcon = {
  render: () => h('svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('polyline', { points: '6 9 12 15 18 9' })
  ])
}

const UserIcon = {
  render: () => h('svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2' }),
    h('circle', { cx: 12, cy: 7, r: 4 })
  ])
}

const SettingsIcon = {
  render: () => h('svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('circle', { cx: 12, cy: 12, r: 3 }),
    h('path', { d: 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z' })
  ])
}

const LogoutIcon = {
  render: () => h('svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4' }),
    h('polyline', { points: '16 17 21 12 16 7' }),
    h('line', { x1: 21, y1: 12, x2: 9, y2: 12 })
  ])
}

const navItems = [
  { path: '/', label: '首页', icon: HomeIcon },
  { path: '/library', label: '文献库', icon: BookIcon },
  { path: '/analysis', label: '风险分析', icon: ChartIcon },
  { path: '/topics', label: '专题追踪', icon: FolderIcon },
  { path: '/templates', label: '合规模板', icon: ClipboardIcon },
]

// 滚动监听
const handleScroll = () => {
  isScrolled.value = window.scrollY > 20
}

// 点击外部关闭菜单
const handleClickOutside = (e) => {
  if (userMenuOpen.value && !e.target.closest('.user-menu')) {
    userMenuOpen.value = false
  }
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
  document.addEventListener('click', handleClickOutside)
  getUserName()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.app-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: var(--z-fixed);
  height: var(--header-height);
  background: rgba(12, 10, 8, 0.85);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(198, 93, 59, 0.15);
  transition: all var(--duration-normal) var(--ease-out-expo);
}

.app-header.is-scrolled {
  background: rgba(12, 10, 8, 0.95);
  border-bottom-color: rgba(198, 93, 59, 0.25);
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.3);
}

.header-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  max-width: var(--container-max);
  margin: 0 auto;
  padding: 0 var(--container-padding);
}

/* Logo */
.logo {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  text-decoration: none;
  color: var(--color-text-inverse);
}

.logo-icon {
  color: var(--color-accent-primary);
}

.logo-text {
  display: flex;
  flex-direction: column;
}

.logo-title {
  font-family: var(--font-display);
  font-size: var(--text-lg);
  font-weight: 700;
  line-height: 1.2;
  color: var(--color-text-inverse);
}

.logo-subtitle {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.7);
  letter-spacing: var(--tracking-wider);
}

/* 主导航 */
.main-nav {
  display: flex;
  align-items: center;
  gap: var(--space-1);
}

.nav-link {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  font-weight: 500;
  color: rgba(255, 255, 255, 0.8);
  text-decoration: none;
  transition: all var(--duration-fast) var(--ease-out-expo);
}

.nav-link:hover {
  color: var(--color-text-inverse);
  background: rgba(255, 255, 255, 0.1);
}

.nav-link.router-link-active {
  color: var(--color-accent-primary);
  background: var(--color-accent-primary-light);
}

.nav-icon {
  width: 18px;
  height: 18px;
}

/* 右侧操作区 */
.header-actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.action-btn {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  color: rgba(255, 255, 255, 0.8);
  transition: all var(--duration-fast) var(--ease-out-expo);
}

.action-btn:hover {
  color: var(--color-text-inverse);
  background: rgba(255, 255, 255, 0.1);
}

.action-btn svg {
  width: 20px;
  height: 20px;
}

.badge-dot {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 8px;
  height: 8px;
  background: var(--color-accent-primary);
  border-radius: var(--radius-full);
  border: 2px solid rgba(12, 10, 8, 0.95);
}

/* 用户菜单 */
.user-menu {
  position: relative;
}

.user-btn {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1);
  border-radius: var(--radius-full);
  transition: all var(--duration-fast) var(--ease-out-expo);
}

.user-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-full);
  background: linear-gradient(135deg, var(--color-accent-primary), var(--color-accent-secondary));
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: var(--text-sm);
  font-weight: 600;
}

.chevron {
  width: 16px;
  height: 16px;
  color: var(--color-text-muted);
  transition: transform var(--duration-fast) var(--ease-out-expo);
}

.chevron.is-open {
  transform: rotate(180deg);
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + var(--space-2));
  right: 0;
  min-width: 180px;
  padding: var(--space-2);
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-xl);
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  width: 100%;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-lg);
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  text-decoration: none;
  transition: all var(--duration-fast) var(--ease-out-expo);
}

.dropdown-item:hover {
  color: var(--color-text-primary);
  background: var(--color-bg-soft);
}

.dropdown-divider {
  height: 1px;
  margin: var(--space-2) 0;
  background: var(--color-border);
}

.dropdown-header {
  padding: var(--space-2) var(--space-4);
  border-bottom: 1px solid var(--color-border);
  margin-bottom: var(--space-2);
}

.dropdown-username {
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-text-primary);
}

/* 认证按钮 */
.auth-buttons {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.btn-login,
.btn-register {
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  font-weight: 500;
  text-decoration: none;
  transition: all var(--duration-fast) var(--ease-out-expo);
}

.btn-login {
  color: rgba(255, 255, 255, 0.8);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.btn-login:hover {
  color: var(--color-text-primary);
  background: rgba(255, 255, 255, 0.1);
}

.btn-register {
  color: white;
  background: linear-gradient(135deg, var(--color-accent-primary), var(--color-accent-secondary));
}

.btn-register:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(198, 93, 59, 0.4);
}

/* 移动端菜单按钮 */
.mobile-menu-btn {
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  width: 40px;
  height: 40px;
  padding: var(--space-2);
}

.menu-line {
  display: block;
  width: 100%;
  height: 2px;
  background: var(--color-text-primary);
  border-radius: 1px;
  transition: all var(--duration-fast) var(--ease-out-expo);
}

.menu-line.is-open:nth-child(1) {
  transform: translateY(7px) rotate(45deg);
}

.menu-line.is-open:nth-child(2) {
  opacity: 0;
}

.menu-line.is-open:nth-child(3) {
  transform: translateY(-7px) rotate(-45deg);
}

/* 下拉动画 */
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all var(--duration-fast) var(--ease-out-expo);
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.95);
}

/* 响应式 */
@media (max-width: 1024px) {
  .main-nav {
    position: fixed;
    top: var(--header-height);
    left: 0;
    right: 0;
    bottom: 0;
    flex-direction: column;
    align-items: stretch;
    gap: var(--space-2);
    padding: var(--space-4);
    background: var(--color-bg-primary);
    transform: translateX(-100%);
    transition: transform var(--duration-slow) var(--ease-out-expo);
  }

  .main-nav.is-open {
    transform: translateX(0);
  }

  .nav-link {
    padding: var(--space-4);
    font-size: var(--text-base);
  }

  .mobile-menu-btn {
    display: flex;
  }

  .logo-subtitle {
    display: none;
  }
}

@media (max-width: 640px) {
  .header-actions .action-btn:not(.has-badge):not(:last-child) {
    display: none;
  }
}
</style>
