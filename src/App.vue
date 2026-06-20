<template>
  <div class="app">
    <MiningBackground />

    <AppHeader :unread-count="3" @open-search="searchOpen = true" />

    <main class="main-content">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>

    <AppFooter />

    <!-- 搜索弹窗 -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="searchOpen" class="search-modal" @click.self="searchOpen = false">
          <div class="search-container">
            <div class="search-header">
              <div class="search-input-wrapper">
                <SearchIcon class="search-icon" />
                <input
                  ref="searchInput"
                  v-model="searchQuery"
                  type="text"
                  class="search-input"
                  placeholder="搜索合规文本、关键词、地区..."
                  @keydown.escape="searchOpen = false"
                />
                <kbd class="search-kbd">ESC</kbd>
              </div>
            </div>

            <div class="search-body">
              <div v-if="!searchQuery" class="search-hints">
                <p class="hint-label">最近搜索</p>
                <div class="hint-list">
                  <button
                    v-for="hint in recentSearches"
                    :key="hint"
                    class="hint-item"
                    @click="searchQuery = hint"
                  >
                    <ClockIcon class="hint-icon" />
                    {{ hint }}
                  </button>
                </div>
                <p class="hint-label mt-6">热门搜索</p>
                <div class="hint-list">
                  <button
                    v-for="topic in hotTopics"
                    :key="topic"
                    class="hint-item"
                    @click="searchQuery = topic"
                  >
                    <TrendingIcon class="hint-icon" />
                    {{ topic }}
                  </button>
                </div>
              </div>

              <div v-else-if="searchResults.length" class="search-results">
                <RouterLink
                  v-for="result in searchResults"
                  :key="result.id"
                  :to="`/library?search=${encodeURIComponent(result.title)}`"
                  class="result-item"
                  @click="searchOpen = false"
                >
                  <div class="result-type">{{ result.sourceType }}</div>
                  <h4 class="result-title">{{ result.title }}</h4>
                  <p class="result-summary">{{ result.summary }}</p>
                  <div class="result-meta">
                    <span class="result-date">{{ result.publishDate }}</span>
                    <span class="result-risk" :class="`risk-${result.riskLevel}`">
                      {{ result.riskLevel }}风险
                    </span>
                  </div>
                </RouterLink>
              </div>

              <div v-else class="search-empty">
                <p>未找到与 "{{ searchQuery }}" 相关的结果</p>
                <p class="text-sm text-muted mt-2">请尝试其他关键词</p>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, h } from 'vue'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import AppHeader from './components/layout/AppHeader.vue'
import AppFooter from './components/layout/AppFooter.vue'
import MiningBackground from './components/layout/MiningBackground.vue'
import docs from './data/complianceDocs.json'

const router = useRouter()
const searchOpen = ref(false)
const searchQuery = ref('')
const searchInput = ref(null)

// 图标组件
const SearchIcon = {
  render: () => h('svg', { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('circle', { cx: 11, cy: 11, r: 8 }),
    h('line', { x1: 21, y1: 21, x2: 16.65, y2: 16.65 })
  ])
}

const ClockIcon = {
  render: () => h('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('circle', { cx: 12, cy: 12, r: 10 }),
    h('polyline', { points: '12 6 12 12 16 14' })
  ])
}

const TrendingIcon = {
  render: () => h('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('polyline', { points: '23 6 13.5 15.5 8.5 10.5 1 18' }),
    h('polyline', { points: '17 6 23 6 23 12' })
  ])
}

// 模拟数据
const recentSearches = ['海南自贸港', 'CBAM碳关税', '跨境资金池']
const hotTopics = ['出口管制', '数据跨境', 'ESG合规', '供应链尽调']

// 搜索结果
const searchResults = computed(() => {
  if (!searchQuery.value) return []
  const query = searchQuery.value.toLowerCase()
  return docs
    .filter(doc =>
      doc.title.toLowerCase().includes(query) ||
      doc.keywords.some(k => k.toLowerCase().includes(query)) ||
      doc.summary.toLowerCase().includes(query)
    )
    .slice(0, 5)
})

// 监听搜索框打开
watch(searchOpen, async (isOpen) => {
  if (isOpen) {
    await nextTick()
    searchInput.value?.focus()
  } else {
    searchQuery.value = ''
  }
})
</script>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.main-content {
  flex: 1;
  padding-top: var(--header-height);
}

/* 搜索弹窗 */
.search-modal {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: var(--space-24) var(--space-4);
  background: var(--color-overlay);
  backdrop-filter: blur(4px);
}

.search-container {
  width: 100%;
  max-width: 640px;
  background: rgba(26, 24, 20, 0.98);
  border-radius: var(--radius-2xl);
  border: 1px solid rgba(198, 93, 59, 0.2);
  box-shadow: var(--shadow-2xl);
  overflow: hidden;
}

.search-header {
  padding: var(--space-4);
  border-bottom: 1px solid rgba(250, 248, 245, 0.1);
}

.search-input-wrapper {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.search-icon {
  flex-shrink: 0;
  color: rgba(250, 248, 245, 0.5);
}

.search-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: var(--text-lg);
  color: #FAF8F5;
  outline: none;
}

.search-input::placeholder {
  color: rgba(250, 248, 245, 0.5);
}

.search-kbd {
  padding: var(--space-1) var(--space-2);
  background: rgba(250, 248, 245, 0.1);
  border-radius: var(--radius-sm);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: rgba(250, 248, 245, 0.6);
}

.search-body {
  max-height: 400px;
  overflow-y: auto;
  padding: var(--space-4);
}

.search-hints {
  padding: var(--space-2) 0;
}

.hint-label {
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: var(--tracking-wider);
  text-transform: uppercase;
  color: rgba(250, 248, 245, 0.5);
  margin-bottom: var(--space-3);
}

.hint-list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.hint-item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  background: rgba(250, 248, 245, 0.05);
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  color: rgba(250, 248, 245, 0.7);
  transition: all var(--duration-fast) var(--ease-out-expo);
}

.hint-item:hover {
  background: rgba(198, 93, 59, 0.2);
  color: #f0a08d;
}

.hint-icon {
  color: rgba(250, 248, 245, 0.5);
}

.search-results {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.result-item {
  padding: var(--space-4);
  background: rgba(250, 248, 245, 0.05);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-out-expo);
}

.result-item:hover {
  background: rgba(198, 93, 59, 0.15);
}

.result-type {
  display: inline-block;
  padding: var(--space-1) var(--space-2);
  background: rgba(198, 93, 59, 0.15);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  font-weight: 700;
  color: #f0a08d;
  margin-bottom: var(--space-2);
}

.result-title {
  font-size: var(--text-base);
  font-weight: 600;
  color: #FAF8F5;
  margin-bottom: var(--space-2);
}

.result-summary {
  font-size: var(--text-sm);
  color: rgba(250, 248, 245, 0.7);
  line-height: var(--leading-relaxed);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.result-meta {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  margin-top: var(--space-3);
  font-size: var(--text-xs);
  color: rgba(250, 248, 245, 0.5);
}

.result-risk {
  font-weight: 700;
}

.risk-高 { color: #f0a08d; }
.risk-中 { color: #f0d4a0; }
.risk-低 { color: #93d0bd; }

.search-empty {
  text-align: center;
  padding: var(--space-12);
  color: var(--color-text-secondary);
}

/* 动画 */
.modal-enter-active,
.modal-leave-active {
  transition: opacity var(--duration-normal) var(--ease-out-expo);
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .search-container,
.modal-leave-active .search-container {
  transition: transform var(--duration-normal) var(--ease-out-expo),
              opacity var(--duration-normal) var(--ease-out-expo);
}

.modal-enter-from .search-container,
.modal-leave-to .search-container {
  transform: scale(0.95) translateY(-20px);
  opacity: 0;
}
</style>
