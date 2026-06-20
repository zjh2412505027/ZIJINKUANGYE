<template>
  <footer class="app-footer">
    <div class="footer-container">
      <!-- 主要内容区 -->
      <div class="footer-main">
        <!-- 品牌区 -->
        <div class="footer-brand">
          <div class="brand-info">
            <span class="brand-name">紫金合规</span>
            <span class="brand-tagline">跨境矿业合规平台</span>
          </div>
          <p class="brand-desc">
            面向海南自贸港与全球矿业运营场景，汇集公开政策、企业公告、国际规则与风险案例，
            为矿业企业跨境合规提供一站式信息检索与风险分析服务。
          </p>
        </div>

        <!-- 链接区 -->
        <div class="footer-links">
          <div class="link-group">
            <h4 class="link-title">平台导航</h4>
            <RouterLink to="/library" class="footer-link">文献库</RouterLink>
            <RouterLink to="/analysis" class="footer-link">风险分析</RouterLink>
            <RouterLink to="/topics" class="footer-link">专题追踪</RouterLink>
            <RouterLink to="/templates" class="footer-link">合规模板</RouterLink>
          </div>

          <div class="link-group">
            <h4 class="link-title">合规专题</h4>
            <RouterLink to="/topics/hainan" class="footer-link">海南自贸港</RouterLink>
            <RouterLink to="/topics/cross-border" class="footer-link">跨境资金</RouterLink>
            <RouterLink to="/topics/supply-chain" class="footer-link">矿业供应链</RouterLink>
            <RouterLink to="/topics/esg" class="footer-link">ESG与绿色贸易</RouterLink>
          </div>

          <div class="link-group">
            <h4 class="link-title">资源支持</h4>
            <a href="#" class="footer-link">使用指南</a>
            <a href="#" class="footer-link">API文档</a>
            <a href="#" class="footer-link">常见问题</a>
            <a href="#" class="footer-link">联系我们</a>
          </div>
        </div>
      </div>

      <!-- 分隔线 -->
      <div class="footer-divider"></div>

      <!-- 底部栏 -->
      <div class="footer-bottom">
        <p class="copyright">
          &copy; {{ currentYear }} 紫金矿业集团. 保留所有权利.
        </p>
        <div class="footer-legal">
          <a href="#" class="legal-link">隐私政策</a>
          <span class="divider-dot"></span>
          <a href="#" class="legal-link">使用条款</a>
          <span class="divider-dot"></span>
          <a href="#" class="legal-link">Cookie设置</a>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { RouterLink } from 'vue-router'

const currentYear = new Date().getFullYear()
</script>

<style scoped>
.app-footer {
  background: var(--color-bg-dark);
  color: var(--color-text-inverse);
  margin-top: auto;
}

.footer-container {
  max-width: var(--container-max);
  margin: 0 auto;
  padding: var(--space-16) var(--container-padding) var(--space-8);
}

.footer-main {
  display: grid;
  grid-template-columns: 1.5fr 2fr;
  gap: var(--space-16);
}

/* 品牌区 */
.footer-brand {
  max-width: 400px;
}

.brand-info {
  display: flex;
  flex-direction: column;
  margin-bottom: var(--space-6);
}

.brand-name {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  font-weight: 700;
  color: var(--color-text-inverse);
}

.brand-tagline {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
  letter-spacing: var(--tracking-wider);
}

.brand-desc {
  font-size: var(--text-sm);
  line-height: var(--leading-relaxed);
  color: rgba(250, 248, 245, 0.6);
}

/* 链接区 */
.footer-links {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-8);
}

.link-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.link-title {
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: var(--tracking-widest);
  text-transform: uppercase;
  color: var(--color-accent-muted);
  margin-bottom: var(--space-2);
}

.footer-link {
  font-size: var(--text-sm);
  color: rgba(250, 248, 245, 0.7);
  text-decoration: none;
  transition: color var(--duration-fast) var(--ease-out-expo);
}

.footer-link:hover {
  color: var(--color-text-inverse);
}

/* 分隔线 */
.footer-divider {
  height: 1px;
  background: rgba(250, 248, 245, 0.1);
  margin: var(--space-12) 0 var(--space-8);
}

/* 底部栏 */
.footer-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.copyright {
  font-size: var(--text-sm);
  color: rgba(250, 248, 245, 0.5);
}

.footer-legal {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.legal-link {
  font-size: var(--text-sm);
  color: rgba(250, 248, 245, 0.5);
  text-decoration: none;
  transition: color var(--duration-fast) var(--ease-out-expo);
}

.legal-link:hover {
  color: var(--color-text-inverse);
}

.divider-dot {
  width: 3px;
  height: 3px;
  background: rgba(250, 248, 245, 0.3);
  border-radius: var(--radius-full);
}

/* 响应式 */
@media (max-width: 1024px) {
  .footer-main {
    grid-template-columns: 1fr;
    gap: var(--space-12);
  }

  .footer-brand {
    max-width: none;
  }
}

@media (max-width: 640px) {
  .footer-links {
    grid-template-columns: 1fr 1fr;
    gap: var(--space-6);
  }

  .footer-bottom {
    flex-direction: column;
    gap: var(--space-4);
    text-align: center;
  }
}
</style>
