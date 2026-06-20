# 紫金矿业跨境合规平台 - 技术架构文档

## 1. 架构设计总览

### 1.1 系统架构图

```mermaid
graph TB
    subgraph Frontend["前端层 (Vue 3 + Vite)"]
        A[Vue Router 路由管理]
        B[Pinia 状态管理]
        C[组件库 Components]
        D[视图 Views]
        E[工具函数 Utils]
        F[样式系统 Styles]
        G[静态资源 Assets]
    end

    subgraph Data["数据层"]
        H[(complianceDocs.json<br/>本地JSON数据)]
        I[(用户数据 LocalStorage)]
    end

    subgraph Libraries["第三方库"]
        J[ECharts 图表]
        K[Axios HTTP请求]
        L[Day.js 日期处理]
        M[GSAP 动画]
    end

    A --> B
    A --> C
    A --> D
    B --> C
    C --> D
    D --> E
    D --> F
    D --> G
    C --> J
    C --> K
    C --> L
    C --> M
    B --> H
    B --> I
```

### 1.2 技术选型清单

| 技术类别 | 选型方案 | 版本要求 | 说明 |
|----------|----------|----------|------|
| 核心框架 | Vue.js | 3.4+ | 组合式API (Composition API) |
| 构建工具 | Vite | 5.0+ | 极速开发服务器和打包 |
| 路由管理 | Vue Router | 4.x | SPA路由 |
| 状态管理 | Pinia | 2.x | Vue状态管理 |
| 类型系统 | TypeScript | 5.x | 类型安全 (可选) |
| 图表库 | Apache ECharts | 5.5+ | 数据可视化 |
| HTTP客户端 | Axios | 1.6+ | API请求 |
| 日期处理 | Day.js | 1.11+ | 轻量级日期库 |
| 动画引擎 | GSAP | 3.12+ | 高性能动画 |
| 图标库 | Lucide Vue | 0.300+ | 开源图标 |
| CSS方案 | 原生CSS + CSS Variables | - | 设计系统支持 |
| 代码规范 | ESLint + Prettier | - | 开发规范 |

---

## 2. 项目结构设计

```
src/
├── assets/                    # 静态资源
│   ├── fonts/                 # 字体文件
│   ├── images/                # 图片资源
│   └── icons/                 # SVG图标
│
├── components/                # 组件目录
│   ├── common/                # 通用组件
│   │   ├── AppHeader.vue      # 顶部导航
│   │   ├── AppFooter.vue      # 底部页脚
│   │   ├── SearchBar.vue      # 搜索组件
│   │   ├── BaseButton.vue     # 基础按钮
│   │   ├── BaseCard.vue       # 基础卡片
│   │   └── BaseBadge.vue      # 基础徽章
│   │
│   ├── home/                  # 首页组件
│   │   ├── HeroSection.vue    # 英雄区域
│   │   ├── NewsTicker.vue     # 要闻滚动
│   │   ├── RiskGauge.vue      # 风险仪表
│   │   ├── QuickAccess.vue    # 快捷入口
│   │   ├── HotKeywords.vue    # 热门关键词
│   │   └── RecentDocs.vue     # 最近浏览
│   │
│   ├── library/               # 文献库组件
│   │   ├── LibrarySidebar.vue # 侧边栏
│   │   ├── LibraryToolbar.vue # 工具栏
│   │   ├── LibraryCard.vue    # 文献卡片
│   │   ├── LibraryList.vue    # 文献列表
│   │   ├── LibraryDetail.vue  # 文献详情
│   │   └── LibraryPagination.vue
│   │
│   ├── analysis/              # 分析中心组件
│   │   ├── AnalysisHeader.vue # 分析头部
│   │   ├── CategoryPie.vue    # 类别饼图
│   │   ├── StageBar.vue       # 阶段柱图
│   │   ├── RegionMap.vue      # 地域地图
│   │   ├── RiskTrend.vue      # 风险趋势
│   │   └── RiskGauge.vue      # 风险仪表
│   │
│   ├── topics/                # 专题组件
│   │   ├── TopicCard.vue      # 专题卡片
│   │   ├── TopicList.vue      # 专题列表
│   │   └── TopicDetail.vue    # 专题详情
│   │
│   ├── templates/             # 模板组件
│   │   ├── TemplateCard.vue   # 模板卡片
│   │   ├── TemplateList.vue   # 模板列表
│   │   └── ChecklistItem.vue # 检查项
│   │
│   └── workspace/             # 工作台组件
│       ├── Sidebar.vue        # 工作台侧栏
│       ├── Favorites.vue      # 收藏
│       ├── Notes.vue          # 笔记
│       └── Notifications.vue   # 通知
│
├── composables/               # 组合式函数
│   ├── useSearch.ts           # 搜索逻辑
│   ├── useFilter.ts           # 筛选逻辑
│   ├── usePagination.ts       # 分页逻辑
│   ├── useFavorites.ts        # 收藏逻辑
│   ├── useNotifications.ts    # 通知逻辑
│   └── useChart.ts            # 图表逻辑
│
├── layouts/                   # 布局组件
│   ├── DefaultLayout.vue      # 默认布局
│   └── BlankLayout.vue        # 空白布局
│
├── router/                    # 路由配置
│   └── index.ts               # 路由定义
│
├── stores/                    # Pinia状态库
│   ├── useLibraryStore.ts     # 文献库状态
│   ├── useAnalysisStore.ts    # 分析状态
│   ├── useFavoritesStore.ts   # 收藏状态
│   └── useUserStore.ts        # 用户状态
│
├── styles/                    # 样式目录
│   ├── variables.css          # CSS变量（设计令牌）
│   ├── reset.css             # CSS重置
│   ├── typography.css         # 排版样式
│   ├── animations.css        # 动画定义
│   └── utilities.css         # 工具类
│
├── utils/                     # 工具函数
│   ├── formatters.ts         # 格式化函数
│   ├── validators.ts          # 验证函数
│   ├── constants.ts          # 常量定义
│   └── helpers.ts            # 辅助函数
│
├── views/                     # 页面视图
│   ├── HomeView.vue           # 首页
│   ├── LibraryView.vue        # 文献库
│   ├── AnalysisView.vue       # 风险分析
│   ├── TopicsView.vue        # 专题追踪
│   ├── TemplatesView.vue      # 合规模板
│   └── WorkspaceView.vue     # 工作台
│
├── data/                      # 本地数据
│   └── complianceDocs.json    # 合规文档数据
│
├── App.vue                    # 根组件
├── main.ts                    # 入口文件
└── vite-env.d.ts              # Vite类型声明
```

---

## 3. 路由定义

| 路由路径 | 页面名称 | 布局类型 | 路由元信息 |
|----------|----------|----------|------------|
| `/` | 首页 | DefaultLayout | { title: '首页', icon: 'home' } |
| `/library` | 文献库 | DefaultLayout | { title: '文献库', icon: 'book' } |
| `/library/:id` | 文献详情 | DefaultLayout | { title: '文献详情', isDetail: true } |
| `/analysis` | 风险分析 | DefaultLayout | { title: '风险分析', icon: 'chart' } |
| `/topics` | 专题追踪 | DefaultLayout | { title: '专题追踪', icon: 'folder' } |
| `/topics/:id` | 专题详情 | DefaultLayout | { title: '专题详情', isDetail: true } |
| `/templates` | 合规模板 | DefaultLayout | { title: '合规模板', icon: 'clipboard' } |
| `/workspace` | 我的工作台 | DefaultLayout | { title: '工作台', icon: 'user' } |

---

## 4. 数据模型

### 4.1 合规文档数据模型

```typescript
interface ComplianceDoc {
  id: number;                    // 文档ID
  title: string;                 // 文档标题
  sourceType: SourceType;        // 来源类型
  region: string;                // 地区
  country: string;              // 国家
  businessStage: BusinessStage; // 业务阶段
  category: string;             // 合规类别
  riskLevel: RiskLevel;         // 风险等级
  keywords: string[];           // 关键词标签
  summary: string;              // 摘要
  excerpt: string;              // 文本节选
  analysis: string;             // 合规分析
  analysisResult: {
    mainTopic: string;          // 主题
    compliancePoints: string[]; // 合规要点
    riskReason: string;         // 风险原因
    suggestion: string;         // 建议
  };
  sourceName: string;           // 来源名称
  sourceUrl: string;            // 原文链接
  publishDate: string;          // 发布日期
  collectDate: string;          // 采集日期
}

type SourceType = 
  | '政策文件' 
  | '政策解读' 
  | '法律法规' 
  | '行业新闻' 
  | '企业新闻' 
  | '企业报告' 
  | '国际规则';

type BusinessStage = 
  | '总部布局' 
  | '投资设立' 
  | '供应链物流' 
  | '海外采购' 
  | '海外贸易' 
  | '跨境结算' 
  | '数据合规' 
  | '海外运营';

type RiskLevel = '高' | '中' | '低';
```

### 4.2 用户数据模型

```typescript
interface UserData {
  favorites: number[];          // 收藏的文档ID列表
  notes: Note[];                // 用户笔记
  searchHistory: string[];     // 搜索历史
  trackedTopics: string[];     // 追踪的专题
  notifications: Notification[];// 通知列表
  preferences: UserPreferences; // 用户偏好
}

interface Note {
  docId: number;
  content: string;
  createdAt: string;
  updatedAt: string;
}

interface Notification {
  id: string;
  type: 'risk_alert' | 'update' | 'system';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

interface UserPreferences {
  theme: 'light' | 'dark' | 'auto';
  fontSize: 'small' | 'medium' | 'large';
  homeLayout: 'compact' | 'spacious';
}
```

### 4.3 专题数据模型

```typescript
interface Topic {
  id: string;
  name: string;                 // 专题名称
  description: string;          // 专题描述
  icon: string;                 // 专题图标
  color: string;               // 专题颜色
  keywords: string[];           // 相关关键词
  relatedCategories: string[];  // 相关类别
  docCount: number;             // 文档数量
  updatedAt: string;            // 最后更新时间
}
```

### 4.4 合规清单模板模型

```typescript
interface ComplianceTemplate {
  id: string;
  name: string;                 // 模板名称
  description: string;         // 模板描述
  category: string;            // 所属类别
  items: ChecklistItem[];       // 检查项列表
  createdAt: string;
  updatedAt: string;
}

interface ChecklistItem {
  id: string;
  text: string;                 // 检查项文本
  required: boolean;            // 是否必填
  completed: boolean;           // 是否已完成
  notes?: string;               // 备注
}
```

---

## 5. 状态管理设计 (Pinia Stores)

### 5.1 文献库状态 (useLibraryStore)

```typescript
// 状态定义
interface LibraryState {
  docs: ComplianceDoc[];           // 全部文档
  filteredDocs: ComplianceDoc[];   // 筛选后文档
  searchQuery: string;             // 搜索关键词
  activeFilters: {
    sourceTypes: SourceType[];     // 来源类型筛选
    businessStages: BusinessStage[];
    riskLevels: RiskLevel[];
    regions: string[];
    categories: string[];
  };
  sortOrder: 'asc' | 'desc';
  currentPage: number;
  pageSize: number;
  viewMode: 'list' | 'card' | 'timeline';
  expandedDocId: number | null;
}

// 主要Actions
const actions = [
  'setSearchQuery(query: string)',
  'toggleFilter(filterType: string, value: string)',
  'clearAllFilters()',
  'setSortOrder(order: "asc" | "desc")',
  'setCurrentPage(page: number)',
  'setViewMode(mode: "list" | "card" | "timeline")',
  'toggleDocDetail(docId: number)',
  'loadMore()'
]
```

### 5.2 分析状态 (useAnalysisStore)

```typescript
// 状态定义
interface AnalysisState {
  categoryData: { name: string; value: number }[];
  stageData: { name: string; value: number }[];
  regionData: RegionRiskData[];
  riskTrendData: { date: string; high: number; medium: number; low: number }[];
  timeRange: { start: string; end: string };
  selectedRegion: string | null;
  selectedCategory: string | null;
}

// 主要Actions
const analysisActions = [
  'setTimeRange(start: string, end: string)',
  'selectRegion(region: string | null)',
  'selectCategory(category: string | null)',
  'drillDown(type: "region" | "category", value: string)',
  'exportReport(format: "pdf" | "excel")'
]
```

### 5.3 收藏状态 (useFavoritesStore)

```typescript
// 状态定义
interface FavoriteState {
  favoriteIds: number[];
  favoriteDocs: ComplianceDoc[];
}

// 主要Actions
const favoriteActions = [
  'addFavorite(docId: number)',
  'removeFavorite(docId: number)',
  'toggleFavorite(docId: number)',
  'isFavorite(docId: number): boolean',
  'exportFavorites()'
]
```

---

## 6. 组件API设计

### 6.1 文献卡片组件 (LibraryCard.vue)

```typescript
interface Props {
  doc: ComplianceDoc;           // 文档数据
  expanded: boolean;           // 是否展开详情
  showActions: boolean;        // 是否显示操作按钮
}

interface Emits {
  (e: 'toggle-detail', id: number): void;
  (e: 'favorite', id: number): void;
  (e: 'share', doc: ComplianceDoc): void;
  (e: 'export', doc: ComplianceDoc): void;
}
```

### 6.2 分析图表组件 (统一接口)

```typescript
interface ChartProps {
  data: any;                   // 图表数据
  loading: boolean;           // 加载状态
  empty: boolean;             // 空状态
  height?: string;            // 高度
}

interface ChartEvents {
  (e: 'point-click', data: any): void;
  (e: 'legend-select', name: string): void;
  (e: 'export'): void;
}
```

---

## 7. 样式系统设计

### 7.1 CSS变量体系

```css
:root {
  /* 色彩系统 */
  --color-bg-primary: #FAF8F5;
  --color-bg-secondary: #F5F1EB;
  --color-bg-card: #FFFFFF;
  --color-bg-dark: #1A1814;
  
  --color-accent-primary: #C65D3B;
  --color-accent-secondary: #8B6914;
  --color-accent-muted: #D4A574;
  --color-accent-sage: #6B8E7D;
  
  --color-text-primary: #1A1814;
  --color-text-secondary: #5C5650;
  --color-text-muted: #9A928A;
  
  --color-risk-high: #B33A3A;
  --color-risk-medium: #C68B39;
  --color-risk-low: #5A8A6B;
  
  --color-border: rgba(26, 24, 20, 0.08);
  --color-border-strong: rgba(26, 24, 20, 0.18);
  
  /* 字体系统 */
  --font-display: 'Playfair Display', serif;
  --font-body: 'Source Sans 3', sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
  
  /* 间距系统 */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-12: 3rem;
  --space-16: 4rem;
  --space-24: 6rem;
  
  /* 圆角系统 */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  --radius-full: 9999px;
  
  /* 阴影系统 */
  --shadow-sm: 0 1px 3px rgba(26, 24, 20, 0.06);
  --shadow-md: 0 4px 12px rgba(26, 24, 20, 0.08);
  --shadow-lg: 0 12px 32px rgba(26, 24, 20, 0.12);
  --shadow-xl: 0 24px 64px rgba(26, 24, 20, 0.16);
  
  /* 动效系统 */
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-out-back: cubic-bezier(0.34, 1.56, 0.64, 1);
  --duration-fast: 150ms;
  --duration-normal: 300ms;
  --duration-slow: 500ms;
}
```

### 7.2 组件样式规范

```css
/* 按钮样式 */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-6);
  border-radius: var(--radius-full);
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all var(--duration-normal) var(--ease-out-expo);
}

.btn-primary {
  background: var(--color-accent-primary);
  color: white;
}

.btn-primary:hover {
  background: color-mix(in srgb, var(--color-accent-primary) 85%, black);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

/* 卡片样式 */
.card {
  background: var(--color-bg-card);
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-card);
  transition: all var(--duration-normal) var(--ease-out-expo);
}

.card:hover {
  border-color: var(--color-border-strong);
  box-shadow: var(--shadow-lg);
  transform: translateY(-4px);
}

/* 徽章样式 */
.badge {
  display: inline-flex;
  align-items: center;
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-full);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.badge-risk-high {
  background: rgba(179, 58, 58, 0.1);
  color: var(--color-risk-high);
}

.badge-risk-medium {
  background: rgba(198, 139, 57, 0.1);
  color: var(--color-risk-medium);
}

.badge-risk-low {
  background: rgba(90, 138, 107, 0.1);
  color: var(--color-risk-low);
}
```

---

## 8. 动画规范

### 8.1 页面过渡动画

```css
.page-enter-active,
.page-leave-active {
  transition: opacity var(--duration-slow) var(--ease-out-expo),
              transform var(--duration-slow) var(--ease-out-expo);
}

.page-enter-from {
  opacity: 0;
  transform: translateY(20px);
}

.page-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}
```

### 8.2 卡片悬停动画

```css
.card-hover {
  transition: transform var(--duration-normal) var(--ease-out-expo),
              box-shadow var(--duration-normal) var(--ease-out-expo);
}

.card-hover:hover {
  transform: translateY(-4px) scale(1.01);
  box-shadow: var(--shadow-lg);
}
```

### 8.3 数字滚动动画

```typescript
// 使用GSAP实现数字滚动
function animateNumber(target: HTMLElement, endValue: number, duration: number = 1) {
  gsap.fromTo(target, 
    { innerText: 0 },
    {
      innerText: endValue,
      duration,
      ease: 'power2.out',
      snap: { innerText: 1 },
      onUpdate: function() {
        target.innerText = Math.round(Number(target.innerText)).toLocaleString();
      }
    }
  );
}
```

---

## 9. 性能优化策略

### 9.1 资源加载优化

| 策略 | 实现方式 | 预期收益 |
|------|----------|----------|
| 代码分割 | Vite dynamic import | 减少首屏加载 |
| 组件懒加载 | Vue Suspense + lazy | 按需加载 |
| 图片优化 | WebP格式、懒加载 | 减少带宽 |
| 字体优化 | font-display: swap | 加快文字显示 |

### 9.2 渲染性能优化

| 策略 | 实现方式 | 预期收益 |
|------|----------|----------|
| 虚拟滚动 | vue-virtual-scroller | 大列表流畅 |
| 防抖/节流 | lodash + 自实现 | 减少计算 |
| 计算缓存 | computed | 避免重复计算 |
| DOM复用 | v-memo | 减少重渲染 |

### 9.3 缓存策略

| 资源类型 | 缓存策略 |
|----------|----------|
| 静态资源 | 强缓存 1年 |
| API数据 | Last-Modified / ETag |
| 用户数据 | LocalStorage |
| 图表数据 | 内存缓存 |

---

## 10. 可访问性 (A11y) 规范

### 10.1 WCAG 2.1 AA 级要求

| 规范项 | 实现要求 |
|--------|----------|
| 颜色对比度 | 正文 ≥ 4.5:1，大文本 ≥ 3:1 |
| 焦点可见 | 所有交互元素有明确焦点样式 |
| 键盘导航 | 支持完整键盘操作 |
| ARIA标签 | 图表、图标需添加aria-label |
| 屏幕阅读器 | 语义化HTML，aria-live通知 |
| 减少动效 | prefers-reduced-motion 支持 |

### 10.2 实现示例

```vue
<!-- 按钮焦点样式 -->
<button class="btn" @focus="handleFocus" @blur="handleBlur">
  按钮文本
</button>

<style scoped>
.btn:focus-visible {
  outline: 2px solid var(--color-accent-primary);
  outline-offset: 2px;
}
</style>

<!-- 图表ARIA标签 -->
<div role="img" :aria-label="chartAriaLabel">
  <ECharts :option="option" />
</div>
```

---

## 11. 浏览器兼容性

| 浏览器 | 最低版本 | 支持状态 |
|--------|----------|----------|
| Chrome | 90+ | 完全支持 |
| Firefox | 88+ | 完全支持 |
| Safari | 14+ | 完全支持 |
| Edge | 90+ | 完全支持 |
| iOS Safari | 14+ | 完全支持 |
| Android Chrome | 90+ | 完全支持 |

---

## 12. 部署架构

### 12.1 构建输出

```
dist/
├── index.html
├── assets/
│   ├── index-[hash].js
│   ├── index-[hash].css
│   └── images/[hash].[ext]
├── icons.svg
└── favicon.svg
```

### 12.2 部署环境

- **开发环境**: Vite Dev Server (localhost:5173)
- **预发布环境**: 静态部署到测试服务器
- **生产环境**: CDN加速的静态托管

### 12.3 环境变量

```typescript
// .env.production
VITE_APP_TITLE=紫金矿业跨境合规平台
VITE_APP_VERSION=2.0.0
VITE_API_BASE_URL=/api
VITE_ENABLE_ANALYTICS=false
```

---

## 注意事项

> **重要**：本文档中涉及的背景视频元素及其相关属性保持原样，不做修改。
