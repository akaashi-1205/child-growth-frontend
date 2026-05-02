<template>
  <div class="agent-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>AI健康助手</h1>
      <p>关爱宝贝健康，AI为您解答</p>
    </div>

    <!-- 主内容区域 -->
    <div class="main-content">
      <!-- 聊天区域 -->
      <div class="chat-area">
        <div class="chat-container">
          <!-- 聊天消息列表 -->
          <div ref="chatMessages" class="chat-messages">
            <!-- 欢迎消息 -->
            <div v-if="messages.length === 0" class="welcome-message">
              <h3>您好！我是您的AI健康助手</h3>
              <p>请问有什么关于宝宝健康的问题需要咨询吗？</p>
            </div>

            <!-- 消息列表 -->
            <div 
              v-for="(message, index) in messages" 
              :key="index" 
              :class="['message-item', { 'user-message': message.isUser, 'ai-message': !message.isUser }]"
            >
              <div class="message-content">{{ message.content }}</div>
              <div class="message-time">{{ message.time }}</div>
            </div>
          </div>

          <!-- 输入区域 -->
          <div class="chat-input">
            <el-input
              v-model="inputMessage"
              placeholder="请输入您的问题..."
              maxlength="500"
              show-word-limit
              class="message-input"
              @keyup.enter.exact="sendMessage"
            />
            <el-button type="primary" @click="sendMessage" :loading="isLoading" class="send-btn">
              发送
            </el-button>
          </div>
        </div>

        <!-- 快捷问题 -->
        <div class="quick-questions">
          <h4>常见问题</h4>
          <div class="question-list">
            <button 
              v-for="(question, index) in quickQuestions" 
              :key="index"
              @click="sendQuickQuestion(question)"
              class="question-btn"
            >
              {{ question }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { healthQA, matchQA } from '@/utils/healthQA'
import dayjs from 'dayjs'

// 聊天相关
const messages = ref([])
const inputMessage = ref('')
const isLoading = ref(false)
const chatMessages = ref(null)

// 快捷问题 - 从题库中获取
const quickQuestions = computed(() => {
  return healthQA.slice(0, 6).map(item => item.question + '？')
})

// 发送消息
const sendMessage = async () => {
  if (!inputMessage.value.trim()) {
    ElMessage.warning('请输入问题内容')
    return
  }

  // 添加用户消息
  messages.value.push({
    content: inputMessage.value,
    isUser: true,
    time: dayjs().format('HH:mm')
  })
  
  const question = inputMessage.value
  inputMessage.value = ''
  
  // 滚动到底部
  await nextTick()
  scrollToBottom()
  
  isLoading.value = true
  
  try {
    // 模拟AI回复延迟
    await new Promise(resolve => setTimeout(resolve, 800))
    
    // 首先尝试从题库匹配答案
    const matchedQA = matchQA(question)
    
    if (matchedQA) {
      // 使用题库中的答案
      messages.value.push({
        content: matchedQA.answer,
        isUser: false,
        time: dayjs().format('HH:mm')
      })
    } else {
      // 如果没有匹配到，使用默认回答
      messages.value.push({
        content: '抱歉，我暂时无法回答您的问题。您可以尝试询问其他关于宝宝健康的问题，比如：宝宝不爱吃饭怎么办？宝宝发烧怎么办？',
        isUser: false,
        time: dayjs().format('HH:mm')
      })
    }
    
    // 滚动到底部
    await nextTick()
    scrollToBottom()
    
  } catch (error) {
    messages.value.push({
      content: '抱歉，我暂时无法回答您的问题，请稍后再试。',
      isUser: false,
      time: dayjs().format('HH:mm')
    })
  } finally {
    isLoading.value = false
  }
}

// 发送快捷问题
const sendQuickQuestion = (question) => {
  inputMessage.value = question
  sendMessage()
}

// 滚动到底部
const scrollToBottom = () => {
  if (chatMessages.value) {
    chatMessages.value.scrollTop = chatMessages.value.scrollHeight
  }
}

// 监听消息变化自动滚动
watch(messages, async () => {
  await nextTick()
  scrollToBottom()
}, { deep: true })
</script>

<style scoped>
.agent-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #fff5f8 0%, #ffe4ec 50%, #fce4ec 100%);
  padding: 20px;
}

/* 页面头部 */
.page-header {
  text-align: center;
  padding: 30px 20px;
  margin-bottom: 20px;
}

.page-header h1 {
  font-size: 28px;
  color: #c44569;
  margin-bottom: 8px;
  font-weight: bold;
}

.page-header p {
  font-size: 16px;
  color: #8e7a8e;
}

/* 主内容区域 */
.main-content {
  max-width: 800px;
  margin: 0 auto;
}

/* 聊天区域 */
.chat-area {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.chat-container {
  display: flex;
  flex-direction: column;
  height: 500px;
}

/* 聊天消息 */
.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

.welcome-message {
  text-align: center;
  padding: 40px 20px;
  color: #666;
}

.welcome-message h3 {
  color: #c44569;
  margin-bottom: 10px;
}

.message-item {
  margin-bottom: 15px;
  display: flex;
  flex-direction: column;
}

.user-message {
  align-items: flex-end;
}

.ai-message {
  align-items: flex-start;
}

.message-content {
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 18px;
  font-size: 14px;
  line-height: 1.5;
}

.user-message .message-content {
  background: linear-gradient(135deg, #ff6b9d 0%, #c44569 100%);
  color: white;
  border-bottom-right-radius: 6px;
}

.ai-message .message-content {
  background: #f5f5f5;
  color: #333;
  border-bottom-left-radius: 6px;
}

.message-time {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

.user-message .message-time {
  text-align: right;
}

.ai-message .message-time {
  text-align: left;
}

/* 输入区域 */
.chat-input {
  display: flex;
  gap: 10px;
  padding: 15px 20px;
  border-top: 1px solid #f0f0f0;
  background: #fafafa;
}

.message-input {
  flex: 1;
  border-radius: 25px;
}

.send-btn {
  border-radius: 25px;
  padding: 0 25px;
}

/* 快捷问题 */
.quick-questions {
  padding: 20px;
  border-top: 1px solid #f0f0f0;
}

.quick-questions h4 {
  margin: 0 0 12px 0;
  color: #666;
  font-size: 14px;
}

.question-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.question-btn {
  padding: 6px 14px;
  background: #fff0f3;
  border: none;
  border-radius: 15px;
  color: #c44569;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.question-btn:hover {
  background: #ff6b9d;
  color: white;
}
</style>
