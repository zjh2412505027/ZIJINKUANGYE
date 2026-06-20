<template>
  <div class="workspace-page">
    <!-- 矿业动态背景 -->
    <MiningBackground />
    
    <!-- 页面头部 -->
    <header class="page-header">
      <div class="container">
        <div class="header-content">
          <h1 class="page-title">我的工作台</h1>
          <p class="page-desc">管理您的收藏、笔记和追踪的合规专题</p>
        </div>
      </div>
    </header>

    <!-- 工作台内容 -->
    <section class="workspace-section">
      <div class="container">
        <div class="workspace-layout">
          <!-- 侧边栏 -->
          <aside class="workspace-sidebar">
            <nav class="sidebar-nav">
              <button
                v-for="item in navItems"
                :key="item.id"
                class="nav-item"
                :class="{ 'is-active': activeNav === item.id }"
                @click="activeNav = item.id"
              >
                <component :is="item.icon" class="nav-icon" />
                <span>{{ item.label }}</span>
                <span v-if="item.count" class="nav-count">{{ item.count }}</span>
              </button>
            </nav>
          </aside>

          <!-- 主内容区 -->
          <main class="workspace-main">
            <!-- 收藏 -->
            <div v-if="activeNav === 'favorites'" class="content-panel">
              <div class="panel-header">
                <h2 class="panel-title">我的收藏</h2>
                <span class="panel-count">{{ favoriteDocs.length }} 篇文档</span>
              </div>

              <div v-if="favoriteDocs.length" class="doc-list">
                <div
                  v-for="doc in favoriteDocs"
                  :key="doc.id"
                  class="doc-item card card-hover"
                >
                  <div class="doc-header">
                    <span class="doc-type" :class="getTypeClass(doc.sourceType)">
                      {{ doc.sourceType }}
                    </span>
                    <span class="doc-risk" :class="`risk-${doc.riskLevel}`">
                      {{ doc.riskLevel }}风险
                    </span>
                  </div>

                  <h3 class="doc-title">{{ doc.title }}</h3>
                  <p class="doc-summary">{{ doc.summary }}</p>

                  <div class="doc-footer">
                    <div class="doc-tags">
                      <span v-for="tag in doc.keywords.slice(0, 3)" :key="tag" class="tag">
                        {{ tag }}
                      </span>
                    </div>
                    <button class="btn btn-ghost btn-sm">
                      取消收藏
                    </button>
                  </div>
                </div>
              </div>

              <div v-else class="empty-state">
                <HeartIcon class="empty-icon" />
                <h3>暂无收藏</h3>
                <p>浏览文献库，将感兴趣的文档添加到收藏</p>
                <RouterLink to="/library" class="btn btn-primary">
                  浏览文献库
                </RouterLink>
              </div>
            </div>

            <!-- 笔记 -->
            <div v-if="activeNav === 'notes'" class="content-panel">
              <div class="panel-header">
                <h2 class="panel-title">我的笔记</h2>
                <span class="panel-count">{{ notes.length }} 条笔记</span>
              </div>

              <div v-if="notes.length" class="notes-list">
                <div
                  v-for="note in notes"
                  :key="note.id"
                  class="note-item card"
                >
                  <div class="note-header">
                    <span class="note-doc-title">{{ note.docTitle }}</span>
                    <span class="note-date">{{ note.date }}</span>
                  </div>
                  <p class="note-content">{{ note.content }}</p>
                  <div class="note-actions">
                    <button class="btn btn-ghost btn-sm">编辑</button>
                    <button class="btn btn-ghost btn-sm">删除</button>
                  </div>
                </div>
              </div>

              <div v-else class="empty-state">
                <FileTextIcon class="empty-icon" />
                <h3>暂无笔记</h3>
                <p>在文档详情页添加您的批注和笔记</p>
                <RouterLink to="/library" class="btn btn-primary">
                  浏览文献库
                </RouterLink>
              </div>
            </div>

            <!-- 追踪 -->
            <div v-if="activeNav === 'tracking'" class="content-panel">
              <div class="panel-header">
                <h2 class="panel-title">追踪专题</h2>
                <span class="panel-count">{{ trackingTopics.length }} 个专题</span>
              </div>

              <div v-if="trackingTopics.length" class="tracking-grid">
                <RouterLink
                  v-for="topic in trackingTopics"
                  :key="topic.id"
                  :to="`/topics/${topic.id}`"
                  class="tracking-card card card-hover"
                >
                  <div class="tracking-icon" :style="{ background: topic.color }">
                    <component :is="topic.icon" />
                  </div>
                  <div class="tracking-content">
                    <h3 class="tracking-title">{{ topic.name }}</h3>
                    <p class="tracking-desc">{{ topic.description }}</p>
                  </div>
                  <button class="btn btn-ghost btn-sm">
                    取消追踪
                  </button>
                </RouterLink>
              </div>

              <div v-else class="empty-state">
                <BellIcon class="empty-icon" />
                <h3>暂无追踪</h3>
                <p>订阅感兴趣的专题，第一时间获取更新</p>
                <RouterLink to="/topics" class="btn btn-primary">
                  浏览专题
                </RouterLink>
              </div>
            </div>

            <!-- 通知 -->
            <div v-if="activeNav === 'notifications'" class="content-panel">
              <div class="panel-header">
                <h2 class="panel-title">通知中心</h2>
                <button class="btn btn-ghost btn-sm">全部已读</button>
              </div>

              <div v-if="notifications.length" class="notification-list">
                <div
                  v-for="notification in notifications"
                  :key="notification.id"
                  class="notification-item card"
                  :class="{ 'is-unread': !notification.read }"
                >
                  <div class="notification-icon" :class="`notification-${notification.type}`">
                    <component :is="getNotificationIcon(notification.type)" />
                  </div>
                  <div class="notification-content">
                    <h4 class="notification-title">{{ notification.title }}</h4>
                    <p class="notification-message">{{ notification.message }}</p>
                    <span class="notification-time">{{ notification.time }}</span>
                  </div>
                </div>
              </div>

              <div v-else class="empty-state">
                <BellIcon class="empty-icon" />
                <h3>暂无通知</h3>
                <p>高风险文档更新和专题动态会在这里显示</p>
              </div>
            </div>
          </main>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, h } from 'vue'
import { RouterLink } from 'vue-router'
import docs from '../data/complianceDocs.json'
import MiningBackground from '../components/layout/MiningBackground.vue'

// 图标组件
const HeartIcon = {
  render: () => h('svg', { width: 48, height: 48, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.5 }, [
    h('path', { d: 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z' })
  ])
}

const FileTextIcon = {
  render: () => h('svg', { width: 48, height: 48, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.5 }, [
    h('path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' }),
    h('polyline', { points: '14 2 14 8 20 8' }),
    h('line', { x1: 16, y1: 13, x2: 8, y2: 13 }),
    h('line', { x1: 16, y1: 17, x2: 8, y2: 17 })
  ])
}

const BellIcon = {
  render: () => h('svg', { width: 48, height: 48, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.5 }, [
    h('path', { d: 'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9' }),
    h('path', { d: 'M13.73 21a2 2 0 0 1-3.46 0' })
  ])
}

const StarIcon = {
  render: () => h('svg', { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('polygon', { points: '12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2' })
  ])
}

const AlertIcon = {
  render: () => h('svg', { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('circle', { cx: 12, cy: 12, r: 10 }),
    h('line', { x1: 12, y1: 8, x2: 12, y2: 12 }),
    h('line', { x1: 12, y1: 16, x2: 12.01, y2: 16 })
  ])
}

const GlobeIcon = {
  render: () => h('svg', { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('circle', { cx: 12, cy: 12, r: 10 }),
    h('line', { x1: 2, y1: 12, x2: 22, y2: 12 })
  ])
}

const BookmarkIcon = {
  render: () => h('svg', { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z' })
  ])
}

const activeNav = ref('favorites')

const navItems = [
  { id: 'favorites', label: '我的收藏', icon: HeartIcon, count: 2 },
  { id: 'notes', label: '我的笔记', icon: FileTextIcon, count: 0 },
  { id: 'tracking', label: '追踪专题', icon: BookmarkIcon, count: 0 },
  { id: 'notifications', label: '通知中心', icon: BellIcon, count: 3 },
]

// 模拟收藏数据
const favoriteDocs = ref(docs.slice(0, 2))

// 模拟笔记数据
const notes = ref([])

// 模拟追踪专题
const trackingTopics = ref([
  {
    id: 'hainan',
    name: '海南自贸港',
    description: '税收优惠、资金便利政策专题',
    color: 'rgba(198, 93, 59, 0.15)',
    icon: GlobeIcon
  }
])

// 模拟通知
const notifications = ref([
  {
    id: 1,
    type: 'alert',
    title: '高风险文档更新',
    message: '《OECD负责任矿产供应链尽职调查指南》已更新',
    time: '2小时前',
    read: false
  },
  {
    id: 2,
    type: 'update',
    title: '专题内容更新',
    message: '海南自贸港专题新增2篇合规文档',
    time: '5小时前',
    read: false
  },
  {
    id: 3,
    type: 'system',
    title: '系统通知',
    message: '欢迎使用紫金合规平台 v2.0',
    time: '1天前',
    read: true
  }
])

// 类型样式
function getTypeClass(type) {
  const map = {
    '政策文件': 'policy',
    '政策解读': 'policy',
    '法律法规': 'law',
    '行业新闻': 'news',
    '企业新闻': 'news',
    '企业报告': 'report',
    '国际规则': 'global'
  }
  return map[type] || 'default'
}

// 通知图标
function getNotificationIcon(type) {
  return AlertIcon
}
</script>

<style scoped>
.workspace-page {
  position: relative;
  min-height: 100vh;
  background: transparent;
}

/* 页面头部 */
.page-header {
  padding: var(--space-16) 0 var(--space-12);
  background: linear-gradient(135deg, var(--color-bg-secondary) 0%, var(--color-bg-primary) 100%);
  border-bottom: 1px solid var(--color-border);
}

.header-content {
  max-width: 600px;
}

.page-title {
  font-family: var(--font-display);
  font-size: var(--text-3xl);
  font-weight: 800;
  color: var(--color-text-primary);
  margin-bottom: var(--space-4);
}

.page-desc {
  font-size: var(--text-lg);
  color: var(--color-text-secondary);
  line-height: var(--leading-relaxed);
}

/* 工作台内容 */
.workspace-section {
  padding: var(--space-12) 0 var(--space-24);
}

.workspace-layout {
  display: grid;
  grid-template-columns: 240px 1fr;
  gap: var(--space-8);
}

/* 侧边栏 */
.workspace-sidebar {
  position: sticky;
  top: calc(var(--header-height) + var(--space-8));
  height: fit-content;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-2);
  background: var(--color-bg-card);
  border-radius: var(--radius-xl);
  border: 1px solid var(--color-border);
}

.nav-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-lg);
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--color-text-secondary);
  transition: all var(--duration-fast) var(--ease-out-expo);
  text-align: left;
}

.nav-item:hover {
  background: var(--color-bg-soft);
  color: var(--color-text-primary);
}

.nav-item.is-active {
  background: var(--color-accent-primary-light);
  color: var(--color-accent-primary);
}

.nav-icon {
  width: 20px;
  height: 20px;
}

.nav-count {
  margin-left: auto;
  padding: var(--space-1) var(--space-2);
  background: var(--color-bg-soft);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: 700;
}

.nav-item.is-active .nav-count {
  background: var(--color-accent-primary);
  color: white;
}

/* 主内容区 */
.workspace-main {
  min-width: 0;
}

.content-panel {
  animation: fadeIn var(--duration-normal) var(--ease-out-expo);
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-6);
}

.panel-title {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  font-weight: 700;
  color: var(--color-text-primary);
}

.panel-count {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

/* 文档列表 */
.doc-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.doc-item {
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.doc-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.doc-type {
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  font-weight: 700;
}

.doc-type.policy { background: var(--color-accent-primary-light); color: var(--color-accent-primary); }
.doc-type.law { background: rgba(139, 105, 20, 0.1); color: var(--color-accent-secondary); }
.doc-type.news { background: rgba(107, 142, 125, 0.1); color: var(--color-accent-sage); }

.doc-risk {
  font-size: var(--text-xs);
  font-weight: 700;
}

.risk-高 { color: var(--color-risk-high); }
.risk-中 { color: var(--color-risk-medium); }
.risk-低 { color: var(--color-risk-low); }

.doc-title {
  font-size: var(--text-base);
  font-weight: 600;
  color: var(--color-text-primary);
}

.doc-summary {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: var(--leading-relaxed);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.doc-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-border);
}

.doc-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

/* 笔记列表 */
.notes-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.note-item {
  padding: var(--space-4);
}

.note-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-3);
}

.note-doc-title {
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-text-primary);
}

.note-date {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.note-content {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: var(--leading-relaxed);
}

.note-actions {
  display: flex;
  gap: var(--space-2);
  margin-top: var(--space-3);
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-border);
}

/* 追踪网格 */
.tracking-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-4);
}

.tracking-card {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4);
}

.tracking-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-accent-primary);
  flex-shrink: 0;
}

.tracking-content {
  flex: 1;
  min-width: 0;
}

.tracking-title {
  font-size: var(--text-base);
  font-weight: 600;
  color: var(--color-text-primary);
}

.tracking-desc {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 通知列表 */
.notification-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.notification-item {
  display: flex;
  gap: var(--space-4);
  padding: var(--space-4);
  transition: all var(--duration-fast) var(--ease-out-expo);
}

.notification-item.is-unread {
  background: var(--color-accent-primary-light);
}

.notification-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.notification-alert {
  background: var(--color-risk-high-bg);
  color: var(--color-risk-high);
}

.notification-update {
  background: var(--color-accent-primary-light);
  color: var(--color-accent-primary);
}

.notification-system {
  background: var(--color-bg-soft);
  color: var(--color-text-muted);
}

.notification-content {
  flex: 1;
  min-width: 0;
}

.notification-title {
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-text-primary);
}

.notification-message {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  margin-top: var(--space-1);
}

.notification-time {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  margin-top: var(--space-2);
  display: block;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--space-16);
  text-align: center;
}

.empty-icon {
  color: var(--color-text-disabled);
  margin-bottom: var(--space-4);
}

.empty-state h3 {
  font-size: var(--text-lg);
  font-weight: 600;
  color: var(--color-text-primary);
  margin-bottom: var(--space-2);
}

.empty-state p {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
  margin-bottom: var(--space-6);
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

/* 响应式 */
@media (max-width: 1024px) {
  .workspace-layout {
    grid-template-columns: 1fr;
  }

  .workspace-sidebar {
    position: static;
  }

  .sidebar-nav {
    flex-direction: row;
    overflow-x: auto;
  }

  .nav-item {
    white-space: nowrap;
  }

  .tracking-grid {
    grid-template-columns: 1fr;
  }
}
</style>
