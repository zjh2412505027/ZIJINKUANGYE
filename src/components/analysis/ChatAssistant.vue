<template>
  <div class="chat-assistant-card">
    <div class="card-header">
      <div class="header-left">
        <h3>
          <ChatIcon />
          智能问答助手
        </h3>
        <p>合规知识问答与风险咨询</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-sm btn-ghost" @click="clearChat">
          <Trash2Icon />
          清空对话
        </button>
      </div>
    </div>

    <!-- 对话区域 -->
    <div class="chat-container" ref="chatContainer">
      <!-- 欢迎消息 -->
      <div v-if="messages.length === 0" class="welcome-message">
        <div class="welcome-icon">
          <BotIcon />
        </div>
        <h4>您好！我是您的合规智能助手</h4>
        <p>我可以帮助您解答跨境矿业合规相关的问题</p>
        <div class="quick-questions">
          <button 
            v-for="(question, index) in quickQuestions" 
            :key="index"
            class="quick-question-btn"
            @click="sendQuestion(question)"
          >
            <HelpCircleIcon />
            {{ question }}
          </button>
        </div>
      </div>

      <!-- 消息列表 -->
      <div v-else class="message-list">
        <div 
          v-for="(message, index) in messages" 
          :key="index"
          class="message-item"
          :class="{ 'is-user': message.isUser, 'is-assistant': !message.isUser }"
        >
          <div class="message-avatar">
            <UserIcon v-if="message.isUser" />
            <BotIcon v-else />
          </div>
          <div class="message-content">
            <div class="message-header">
              <span class="message-name">{{ message.isUser ? '您' : '合规助手' }}</span>
              <span class="message-time">{{ message.time }}</span>
            </div>
            <div class="message-body">
              <div v-if="!message.isUser && message.isTyping" class="typing-indicator">
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
              </div>
              <div v-else-if="message.type === 'text'" class="text-content">
                <p v-for="(paragraph, pIndex) in message.content.split('\n')" :key="pIndex">{{ paragraph }}</p>
              </div>
              <div v-else-if="message.type === 'card'" class="card-content">
                <div class="info-card" :class="message.cardType">
                  <div class="card-title">{{ message.title }}</div>
                  <div class="card-body">{{ message.content }}</div>
                  <div v-if="message.items" class="card-items">
                    <div v-for="(item, iIndex) in message.items" :key="iIndex" class="card-item">
                      <span class="item-icon">{{ iIndex + 1 }}.</span>
                      <span class="item-text">{{ item }}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div v-else-if="message.type === 'table'" class="table-content">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th v-for="(header, hIndex) in message.headers" :key="hIndex">{{ header }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(row, rIndex) in message.rows" :key="rIndex">
                      <td v-for="(cell, cIndex) in row" :key="cIndex">{{ cell }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div v-if="!message.isUser && !message.isTyping" class="message-footer">
              <button class="footer-btn" @click="copyMessage(message.content)">
                <CopyIcon />
                复制
              </button>
              <button class="footer-btn" @click="regenerateResponse(index)">
                <RefreshCwIcon />
                重新生成
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 输入区域 -->
    <div class="input-area">
      <div class="input-tools">
        <button class="tool-btn" title="上传文件">
          <PaperclipIcon />
        </button>
        <button class="tool-btn" title="风险评估">
          <AlertTriangleIcon />
        </button>
        <button class="tool-btn" title="文档检索">
          <SearchIcon />
        </button>
      </div>
      <div class="input-wrapper">
        <textarea
          v-model="inputMessage"
          class="chat-input"
          placeholder="请输入您的合规问题..."
          rows="1"
          @keydown.ctrl.enter="sendMessage"
          @keydown.meta.enter="sendMessage"
          @input="adjustTextareaHeight"
          ref="inputRef"
        ></textarea>
        <button 
          class="send-btn" 
          :disabled="!inputMessage.trim() || isLoading"
          @click="sendMessage"
        >
          <SendIcon />
        </button>
      </div>
      <div class="input-hint">
        <span class="hint-text">按 Ctrl+Enter 发送</span>
        <span class="hint-divider">|</span>
        <span class="hint-text">支持合规政策、风险评估、法规解读等问题</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted } from 'vue'

// 图标组件
const ChatIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`
}

const Trash2Icon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>`
}

const BotIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="16" x="4" y="4" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M8 16v1a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-1"/></svg>`
}

const UserIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`
}

const HelpCircleIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>`
}

const CopyIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`
}

const RefreshCwIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>`
}

const PaperclipIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.44 11.05a1.003 1.003 0 0 0-.5-.9V4a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h3.6a1 1 0 0 0 .9-.6l1.49-4.46a1 1 0 0 0-.55-1.26Z"/><path d="m15 18 3 3 3-3"/></svg>`
}

const AlertTriangleIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`
}

const SearchIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`
}

const SendIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/></svg>`
}

// 状态
const chatContainer = ref(null)
const inputRef = ref(null)
const inputMessage = ref('')
const isLoading = ref(false)
const messages = ref([])

// 快捷问题
const quickQuestions = [
  '什么是跨境合规风险？',
  '海南自贸港有哪些税收优惠政策？',
  'CBAM碳边境调节机制是什么？',
  '矿业企业如何进行ESG合规？'
]

// 合规知识问答数据库
const knowledgeBase = {
  '跨境合规风险': {
    type: 'card',
    cardType: 'info',
    title: '跨境合规风险定义',
    content: '跨境合规风险是指企业在进行跨境贸易、投资或运营活动时，因未能遵守目标国家或地区的法律法规、监管要求及国际规则而面临的风险。',
    items: [
      '法律法规风险：违反当地法律导致罚款或诉讼',
      '外汇管制风险：资金跨境流动受限',
      '税务合规风险：双重征税或避税调查',
      '数据隐私风险：跨境数据传输合规问题',
      '制裁合规风险：违反国际制裁名单规定'
    ]
  },
  '海南自贸港': {
    type: 'card',
    cardType: 'success',
    title: '海南自贸港税收优惠政策',
    content: '海南自由贸易港实施零关税、低税率、简税制的税收制度安排：',
    items: [
      '企业所得税：鼓励类产业企业减按15%征收',
      '个人所得税：高端人才和紧缺人才实际税负超过15%部分予以免征',
      '零关税：对进口用于生产自用或以"两头在外"模式进行生产加工活动的货物免征关税',
      '离岛免税：旅客每年免税购物额度为10万元'
    ]
  },
  'CBAM': {
    type: 'card',
    cardType: 'warning',
    title: '碳边境调节机制（CBAM）',
    content: 'CBAM是欧盟推出的碳边境税制度，旨在防止碳泄漏并推动全球碳减排。',
    items: [
      '适用范围：钢铁、铝、水泥、化肥、电力、氢气',
      '过渡期：2023-2025年，企业需报告碳排放数据',
      '正式实施：2026年开始征收碳边境税',
      '影响：增加中国出口欧盟产品成本，促进绿色转型'
    ]
  },
  'ESG': {
    type: 'card',
    cardType: 'success',
    title: '矿业企业ESG合规要点',
    content: '环境、社会和治理（ESG）已成为矿业企业合规的重要维度：',
    items: [
      '环境方面：碳排放管理、水资源保护、生态修复',
      '社会方面：社区关系、劳工权益、安全保障',
      '治理方面：合规管理、风险管理、信息披露',
      '国际标准：GRI、SASB、TCFD等报告框架'
    ]
  },
  '外汇管制': {
    type: 'card',
    cardType: 'info',
    title: '跨境外汇合规要点',
    content: '企业进行跨境资金流动时需遵守以下规定：',
    items: [
      '真实交易背景：确保每笔外汇收支有真实的贸易或投资背景',
      '限额管理：关注年度便利化额度及大额报备要求',
      'FT账户：自贸试验区企业可使用自由贸易账户',
      '报告义务：及时履行国际收支统计申报'
    ]
  },
  '一带一路': {
    type: 'table',
    title: '一带一路沿线国家风险等级',
    headers: ['国家', '政治风险', '经济风险', '合规风险', '综合评级'],
    rows: [
      ['新加坡', '低', '低', '低', 'A'],
      ['马来西亚', '中', '中', '低', 'BBB'],
      ['印度尼西亚', '中', '中', '中', 'BB'],
      ['巴基斯坦', '高', '高', '中', 'B'],
      ['哈萨克斯坦', '中', '中', '中', 'BB'],
      ['阿联酋', '低', '低', '低', 'A']
    ]
  }
}

// 通用回答模板
const genericResponses = [
  '这是一个很好的问题！让我为您详细解答。',
  '根据我们的合规知识库，相关信息如下：',
  '结合最新的合规政策，为您分析如下：',
  '针对您的问题，以下是详细的合规分析：'
]

// 生成模拟AI回答
const generateResponse = (question) => {
  const lowerQuestion = question.toLowerCase()
  
  // 查找匹配的知识库
  for (const [key, answer] of Object.entries(knowledgeBase)) {
    if (lowerQuestion.includes(key.toLowerCase())) {
      return { ...answer }
    }
  }
  
  // 如果没有匹配，生成通用回答
  const randomIndex = Math.floor(Math.random() * genericResponses.length)
  return {
    type: 'text',
    content: `${genericResponses[randomIndex]}\n\n关于您提出的问题，建议您：\n1. 查阅相关法律法规和政策文件\n2. 咨询专业的合规顾问\n3. 参考行业最佳实践\n\n如需更具体的解答，请提供更多背景信息。`
  }
}

// 获取当前时间
const getCurrentTime = () => {
  const now = new Date()
  return now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

// 发送问题（快捷问题）
const sendQuestion = (question) => {
  inputMessage.value = question
  sendMessage()
}

// 发送消息
const sendMessage = async () => {
  const message = inputMessage.value.trim()
  if (!message || isLoading.value) return

  // 添加用户消息
  messages.value.push({
    isUser: true,
    type: 'text',
    content: message,
    time: getCurrentTime()
  })

  inputMessage.value = ''
  isLoading.value = true

  // 重置输入框高度
  if (inputRef.value) {
    inputRef.value.style.height = 'auto'
  }

  // 滚动到底部
  await nextTick()
  scrollToBottom()

  // 模拟AI思考延迟
  await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1200))

  // 添加AI回复
  const response = generateResponse(message)
  messages.value.push({
    isUser: false,
    type: response.type,
    content: response.content,
    title: response.title,
    cardType: response.cardType,
    items: response.items,
    headers: response.headers,
    rows: response.rows,
    time: getCurrentTime()
  })

  isLoading.value = false

  // 滚动到底部
  await nextTick()
  scrollToBottom()
}

// 滚动到底部
const scrollToBottom = () => {
  if (chatContainer.value) {
    chatContainer.value.scrollTop = chatContainer.value.scrollHeight
  }
}

// 调整文本框高度
const adjustTextareaHeight = () => {
  if (inputRef.value) {
    inputRef.value.style.height = 'auto'
    inputRef.value.style.height = Math.min(inputRef.value.scrollHeight, 120) + 'px'
  }
}

// 复制消息
const copyMessage = async (content) => {
  try {
    await navigator.clipboard.writeText(content)
    alert('已复制到剪贴板')
  } catch (err) {
    console.error('复制失败:', err)
  }
}

// 重新生成回复
const regenerateResponse = (index) => {
  const userMessage = messages.value[index - 1]
  if (userMessage && userMessage.isUser) {
    messages.value.splice(index, 1)
    inputMessage.value = userMessage.content
    sendMessage()
  }
}

// 清空对话
const clearChat = () => {
  messages.value = []
}

// 初始化
onMounted(() => {
})
</script>

<style scoped>
.chat-assistant-card {
  background: rgba(26, 24, 20, 0.85);
  border-radius: var(--radius-xl);
  border: 1px solid rgba(198, 93, 59, 0.2);
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  height: 600px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.header-left h3 {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-lg);
  font-weight: 600;
  color: var(--color-text-inverse);
  margin-bottom: var(--space-1);
}

.header-left h3 svg {
  color: #C65D3B;
}

.header-left p {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.6);
}

.header-actions {
  display: flex;
  gap: var(--space-2);
}

/* 对话区域 */
.chat-container {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-4);
  background: rgba(13, 12, 10, 0.5);
  border-radius: var(--radius-lg);
}

/* 欢迎消息 */
.welcome-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--space-12) var(--space-8);
  text-align: center;
}

.welcome-icon {
  width: 64px;
  height: 64px;
  color: rgba(198, 93, 59, 0.5);
  margin-bottom: var(--space-4);
}

.welcome-message h4 {
  font-size: var(--text-lg);
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: var(--space-2);
}

.welcome-message p {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: var(--space-6);
}

.quick-questions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-3);
}

.quick-question-btn {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  transition: all 0.2s;
}

.quick-question-btn:hover {
  background: rgba(198, 93, 59, 0.15);
  border-color: rgba(198, 93, 59, 0.3);
  color: #FAF8F5;
}

/* 消息列表 */
.message-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.message-item {
  display: flex;
  gap: var(--space-3);
}

.message-item.is-assistant {
  flex-direction: row;
}

.message-item.is-user {
  flex-direction: row-reverse;
}

.message-avatar {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-full);
  flex-shrink: 0;
}

.message-item.is-user .message-avatar {
  background: var(--color-accent-primary);
  color: white;
}

.message-item.is-assistant .message-avatar {
  background: rgba(198, 93, 59, 0.2);
  color: #C65D3B;
}

.message-content {
  max-width: 75%;
}

.message-item.is-user .message-content {
  text-align: right;
}

.message-header {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-1);
}

.message-item.is-user .message-header {
  justify-content: flex-end;
}

.message-name {
  font-size: var(--text-xs);
  font-weight: 600;
  color: rgba(255, 255, 255, 0.7);
}

.message-time {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.4);
}

.message-body {
  background: rgba(255, 255, 255, 0.05);
  border-radius: var(--radius-lg);
  padding: var(--space-3);
}

.message-item.is-user .message-body {
  background: var(--color-accent-primary);
}

.message-item.is-user .text-content p {
  color: white;
}

.text-content p {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.6;
  margin-bottom: var(--space-2);
}

.text-content p:last-child {
  margin-bottom: 0;
}

/* 输入区域 */
.input-area {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.input-tools {
  display: flex;
  gap: var(--space-2);
}

.tool-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-md);
  color: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  transition: all 0.2s;
}

.tool-btn:hover {
  background: rgba(198, 93, 59, 0.15);
  border-color: rgba(198, 93, 59, 0.3);
  color: #FAF8F5;
}

.input-wrapper {
  display: flex;
  gap: var(--space-3);
}

.chat-input {
  flex: 1;
  padding: var(--space-3);
  background: rgba(13, 12, 10, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-lg);
  font-size: var(--text-sm);
  color: #FAF8F5;
  resize: none;
  transition: border-color 0.2s;
}

.chat-input:focus {
  outline: none;
  border-color: #C65D3B;
}

.chat-input::placeholder {
  color: rgba(255, 255, 255, 0.4);
}

.send-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  background: var(--color-accent-primary);
  border-radius: var(--radius-lg);
  color: white;
  cursor: pointer;
  transition: background 0.2s;
}

.send-btn:hover:not(:disabled) {
  background: #B85438;
}

.send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.input-hint {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
}

.hint-text {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.4);
}

.hint-divider {
  color: rgba(255, 255, 255, 0.2);
}

/* 打字指示器 */
.typing-indicator {
  display: flex;
  gap: 4px;
  padding: var(--space-2) 0;
}

.typing-dot {
  width: 8px;
  height: 8px;
  background: rgba(255, 255, 255, 0.5);
  border-radius: 50%;
  animation: typingBounce 1.4s infinite ease-in-out;
}

.typing-dot:nth-child(1) { animation-delay: 0s; }
.typing-dot:nth-child(2) { animation-delay: 0.2s; }
.typing-dot:nth-child(3) { animation-delay: 0.4s; }

@keyframes typingBounce {
  0%, 80%, 100% { transform: scale(0.6); opacity: 0.5; }
  40% { transform: scale(1); opacity: 1; }
}

/* 信息卡片 */
.info-card {
  border-radius: var(--radius-md);
  overflow: hidden;
}

.info-card.info {
  background: rgba(107, 142, 184, 0.1);
  border: 1px solid rgba(107, 142, 184, 0.2);
}

.info-card.success {
  background: rgba(90, 138, 107, 0.1);
  border: 1px solid rgba(90, 138, 107, 0.2);
}

.info-card.warning {
  background: rgba(198, 139, 57, 0.1);
  border: 1px solid rgba(198, 139, 57, 0.2);
}

.info-card.danger {
  background: rgba(179, 58, 58, 0.1);
  border: 1px solid rgba(179, 58, 58, 0.2);
}

.card-title {
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-sm);
  font-weight: 600;
  color: #FAF8F5;
  background: rgba(255, 255, 255, 0.05);
}

.card-body {
  padding: var(--space-3);
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.5;
}

.card-items {
  padding: 0 var(--space-3) var(--space-3);
}

.card-item {
  display: flex;
  gap: var(--space-2);
  padding: var(--space-1) 0;
}

.item-icon {
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.5);
  flex-shrink: 0;
}

.item-text {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.7);
}

/* 表格内容 */
.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-xs);
}

.data-table th,
.data-table td {
  padding: var(--space-2);
  text-align: left;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.data-table th {
  background: rgba(255, 255, 255, 0.05);
  font-weight: 600;
  color: rgba(255, 255, 255, 0.8);
}

.data-table td {
  color: rgba(255, 255, 255, 0.6);
}

.data-table tr:last-child td {
  border-bottom: none;
}

/* 消息底部操作 */
.message-footer {
  display: flex;
  gap: var(--space-3);
  margin-top: var(--space-2);
}

.message-item.is-user .message-footer {
  justify-content: flex-end;
}

.footer-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: var(--space-1) var(--space-2);
  background: transparent;
  border: none;
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.4);
  cursor: pointer;
  transition: all 0.2s;
}

.footer-btn:hover {
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.7);
}

/* 响应式 */
@media (max-width: 768px) {
  .chat-assistant-card {
    height: auto;
    min-height: 400px;
  }
  
  .message-content {
    max-width: 85%;
  }
  
  .quick-questions {
    flex-direction: column;
  }
  
  .quick-question-btn {
    width: 100%;
    justify-content: flex-start;
  }
}
</style>