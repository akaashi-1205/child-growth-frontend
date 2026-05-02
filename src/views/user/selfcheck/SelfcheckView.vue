<template>
  <div class="selfcheck-container">
    <!-- 装饰元素 -->
    <div class="decorative-elements">
      <div class="decorative-circle circle-1"></div>
      <div class="decorative-circle circle-2"></div>
      <div class="decorative-circle circle-3"></div>
    </div>
    
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="header-logo">
        <span class="logo-emoji">👨‍⚕️</span>
        <h2>自检助手</h2>
      </div>
      <p>专业的儿童健康咨询顾问，随时为您解答问题</p>
    </div>
    
    <!-- 快捷问题按钮组 -->
    <div class="quick-questions">
      <h4>常见问题</h4>
      <div class="question-buttons">
        <button 
          v-for="(question, index) in quickQuestions" 
          :key="index" 
          @click="selectQuickQuestion(question)" 
          class="quick-question-btn"
          @mouseenter="hoveredQuestion = index"
          @mouseleave="hoveredQuestion = -1"
        >
          <span class="question-icon">{{ getQuestionIcon(index) }}</span>
          {{ question }}
        </button>
      </div>
    </div>
    
    <!-- 聊天机器人主体 -->
    <div class="chat-bot">
      <!-- 欢迎卡片 -->
      <div v-if="showWelcomeCard" class="welcome-card">
        <div class="card-header">
          <span class="welcome-icon">👋</span>
          <h3>欢迎使用儿童健康自检助手</h3>
        </div>
        <div class="card-content">
          <p>我是专为家长设计的AI健康顾问，致力于为您提供专业、贴心的儿童健康指导。</p>
          <div class="welcome-features">
            <div class="feature-item">
              <span class="feature-icon">💡</span>
              <span>发育评估</span>
            </div>
            <div class="feature-item">
              <span class="feature-icon">🌱</span>
              <span>营养建议</span>
            </div>
            <div class="feature-item">
              <span class="feature-icon">🏥</span>
              <span>健康咨询</span>
            </div>
          </div>
          <button @click="showWelcomeCard = false" class="start-button">
            开始咨询
          </button>
        </div>
      </div>
      
      <!-- 聊天窗口 -->
      <div class="chat-window" ref="chatWindow">
        <div v-for="(message, index) in messages" :key="index" :class="['message', message.sender]">
          <!-- 头像 -->
          <div class="message-avatar">
            <span v-if="message.sender === 'bot'" class="avatar-icon">👨‍⚕️</span>
            <span v-else class="avatar-icon">👤</span>
          </div>
          
          <!-- 消息内容 -->
          <div class="message-content-wrapper">
            <!-- 用户名/机器人名称 -->
            <div class="message-author">{{ message.sender === 'bot' ? '健康助手' : '您' }}</div>
            
            <!-- 情感标签 -->
            <div v-if="message.sender === 'bot' && message.sentiment" class="sentiment-tag" :class="'sentiment-' + message.sentiment">
              {{ getSentimentText(message.sentiment) }}
            </div>
            
            <!-- 消息气泡 -->
            <div class="message-content">
              <p>{{ message.text }}</p>
            </div>
            
            <!-- 消息时间 -->
            <div class="message-time">{{ formatTime(message.time) }}</div>
          </div>
        </div>
        
        <!-- 正在输入指示器 -->
        <div v-if="isTyping" class="typing-indicator">
          <div class="typing-avatar">👨‍⚕️</div>
          <div class="typing-dots">
            <div class="dot"></div>
            <div class="dot"></div>
            <div class="dot"></div>
          </div>
        </div>
      </div>
      
      <!-- 输入区域 -->
      <div class="input-area">
        <input
            type="text"
            v-model="userInput"
            @keyup.enter="sendMessage"
            placeholder="请输入您想咨询的健康问题..."
            maxlength="500"
            :class="{ 'input-focused': inputFocused }"
            @focus="inputFocused = true"
            @blur="inputFocused = false"
        />
        <div class="tool-buttons">
          <button @click="clearChat" class="tool-button" title="清空聊天">
            🗑️
          </button>
          <button @click="showWelcomeCard = true" class="tool-button" title="显示介绍">
            📋
          </button>
        </div>
        <button @click="sendMessage" :disabled="!userInput.trim()" class="send-button">
          <span class="button-icon">✉️</span>
          <span class="button-text">发送</span>
        </button>
      </div>
    </div>
    
    <!-- 反馈提示 -->
    <div v-if="feedbackMessage" class="feedback-toast" :class="feedbackType">
      {{ feedbackMessage }}
    </div>
  </div>
</template>

<script>
import axios from "axios";

export default {
  data() {
    return {
      userInput: "",
      messages: [
        { 
          sender: "bot", 
          text: "您好！我是儿童健康自检助手，很高兴为您提供帮助。您可以咨询关于孩子的健康成长、发育指标、饮食营养、常见疾病等方面的问题。有什么我可以帮您解答的吗？",
          time: new Date(),
          sentiment: 'positive'
        },
      ],
      quickQuestions: [
        "儿童正常发育指标有哪些？",
        "如何培养孩子良好的饮食习惯？",
        "孩子经常感冒怎么办？",
        "如何帮助孩子提高免疫力？"
      ],
      isTyping: false,
      showWelcomeCard: false,
      inputFocused: false,
      hoveredQuestion: -1,
      feedbackMessage: "",
      feedbackType: "success", // success, error, info
      feedbackTimer: null
    };
  },
  methods: {
    async sendMessage() {
      if (!this.userInput.trim()) return;

      // 添加用户消息到聊天记录
      const userMessage = {
        sender: "user", 
        text: this.userInput,
        time: new Date()
      };
      this.messages.push(userMessage);
      
      // 滚动到底部
      this.$nextTick(() => {
        this.scrollToBottom();
      });

      this.userInput = "";

      try {
        // 设置正在输入状态
        this.isTyping = true;

        // 模拟延迟以增强用户体验
        await new Promise(resolve => setTimeout(resolve, 800));

        // 调用聊天机器人 API
        const response = await axios.post("https://api.gpt.ge/v1/chat/completions", {
          model: "gpt-4o", // 使用的模型
          messages: [{ role: "user", content: userMessage.text }],
        }, {
          headers: {
            "Authorization": `sk-RayjINE2fvQwJMjZ47Ee58Fc092546B4A41236E5BcE3D9De`, // 替换为你的 OpenAI API 密钥
            "Content-Type": "application/json",
          },
        });

        // 生成随机情感标签
        const sentiments = ['positive', 'neutral', 'helpful'];
        const randomSentiment = sentiments[Math.floor(Math.random() * sentiments.length)];

        // 添加机器人消息
        const botReply = {
          sender: "bot",
          text: response.data.choices[0].message.content,
          time: new Date(),
          sentiment: randomSentiment
        };
        
        // 模拟打字效果（分段显示）
        this.isTyping = false;
        this.messages.push(botReply);
        
        // 显示成功反馈
        this.showFeedback("已收到回复", "success");
      } catch (error) {
        console.error("API 请求失败：", error);
        this.isTyping = false;
        
        // 添加错误回复
        this.messages.push({
          sender: "bot", 
          text: "抱歉，我暂时无法处理您的请求，请稍后再试。",
          time: new Date(),
          sentiment: 'neutral'
        });
        
        // 显示错误反馈
        this.showFeedback("请求处理失败，请稍后重试", "error");
      } finally {
        this.$nextTick(() => {
          this.scrollToBottom();
        });
      }
    },
    
    selectQuickQuestion(question) {
      this.userInput = question;
      this.sendMessage();
      // 显示选择问题的反馈
      this.showFeedback(`已选择问题: ${question.substring(0, 20)}...`, "info");
    },
    
    scrollToBottom() {
      const chatWindow = this.$refs.chatWindow || this.$el.querySelector('.chat-window');
      if (chatWindow) {
        chatWindow.scrollTop = chatWindow.scrollHeight;
      }
    },
    
    formatTime(date) {
      if (!date) return '';
      const now = new Date(date);
      return now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
    },
    
    getQuestionIcon(index) {
      const icons = ['📊', '🍎', '🤧', '🛡️'];
      return icons[index % icons.length];
    },
    
    getSentimentText(sentiment) {
      const sentimentMap = {
        'positive': '专业建议',
        'neutral': '一般信息',
        'helpful': '实用提示'
      };
      return sentimentMap[sentiment] || '';
    },
    
    showFeedback(message, type = 'info') {
      // 清除之前的定时器
      if (this.feedbackTimer) {
        clearTimeout(this.feedbackTimer);
      }
      
      this.feedbackMessage = message;
      this.feedbackType = type;
      
      // 3秒后自动隐藏
      this.feedbackTimer = setTimeout(() => {
        this.feedbackMessage = "";
      }, 3000);
    },
    
    clearChat() {
      if (confirm("确定要清空所有聊天记录吗？")) {
        this.messages = [
          {
            sender: "bot",
            text: "聊天记录已清空，请问有什么可以帮助您的？",
            time: new Date(),
            sentiment: 'neutral'
          }
        ];
        this.scrollToBottom();
        this.showFeedback("聊天记录已清空", "success");
      }
    }
  },
  
  mounted() {
    this.scrollToBottom();
    // 短暂延迟后显示欢迎卡片
    setTimeout(() => {
      this.showWelcomeCard = true;
    }, 500);
  }
};
</script>

<style scoped>
/* 装饰元素 */
.decorative-elements {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: -1;
}

.decorative-circle {
  position: absolute;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(24, 144, 255, 0.1) 0%, rgba(24, 144, 255, 0) 70%);
  animation: float 15s ease-in-out infinite;
}

.circle-1 {
  width: 400px;
  height: 400px;
  top: -100px;
  left: -100px;
  animation-delay: 0s;
}

.circle-2 {
  width: 300px;
  height: 300px;
  bottom: -150px;
  right: -100px;
  animation-delay: 5s;
}

.circle-3 {
  width: 200px;
  height: 200px;
  top: 40%;
  right: 10%;
  animation-delay: 2s;
}

@keyframes float {
  0%, 100% {
    transform: translate(0, 0) rotate(0deg);
  }
  25% {
    transform: translate(20px, 20px) rotate(5deg);
  }
  50% {
    transform: translate(0, 40px) rotate(0deg);
  }
  75% {
    transform: translate(-20px, 20px) rotate(-5deg);
  }
}

/* 页面容器 */
.selfcheck-container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 2rem 1rem;
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  position: relative;
}

/* 页面标题 */
.page-header {
  text-align: center;
  margin-bottom: 2rem;
  animation: fadeIn 0.8s ease-in-out;
}

.header-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin-bottom: 0.5rem;
}

.logo-emoji {
  font-size: 2.5rem;
  animation: bounce 2s ease-in-out infinite;
}

.page-header h2 {
  font-size: 2.2rem;
  color: #1890ff;
  margin: 0;
  font-weight: 700;
  text-shadow: 0 2px 4px rgba(24, 144, 255, 0.2);
}

.page-header p {
  font-size: 1.1rem;
  color: #666;
  margin: 0;
}

@keyframes bounce {
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-20px);
  }
  60% {
    transform: translateY(-10px);
  }
}

/* 快捷问题区域 */
.quick-questions {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
  animation: slideUp 0.6s ease-out 0.2s both;
  margin-bottom: 2rem;
}

.quick-questions h4 {
  color: #333;
  margin-bottom: 1rem;
  font-size: 1.2rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.quick-questions h4::before {
  content: "💡";
  font-size: 1.2rem;
}

.question-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
}

.quick-question-btn {
  background-color: #f0f8ff;
  border: 1px solid #1890ff;
  color: #1890ff;
  padding: 0.8rem 1.2rem;
  border-radius: 20px;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.quick-question-btn:hover {
  background-color: #1890ff;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.3);
}

.question-icon {
  font-size: 1.2rem;
}

/* 聊天机器人容器 */
.chat-bot {
  background: white;
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  animation: slideUp 0.5s ease-out;
  position: relative;
}

.chat-bot:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15);
}

/* 欢迎卡片 */
.welcome-card {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: linear-gradient(135deg, #1890ff, #40a9ff);
  color: white;
  padding: 2rem;
  border-radius: 20px;
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.2);
  max-width: 80%;
  animation: welcomeAppear 0.5s ease-out;
  z-index: 10;
}

@keyframes welcomeAppear {
  from {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.8);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
}

.card-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.welcome-icon {
  font-size: 2.5rem;
}

.card-header h3 {
  margin: 0;
  font-size: 1.8rem;
  font-weight: 700;
}

.card-content p {
  margin-bottom: 1.5rem;
  line-height: 1.6;
  font-size: 1.1rem;
}

.welcome-features {
  display: flex;
  justify-content: space-around;
  margin-bottom: 2rem;
}

.feature-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.feature-icon {
  font-size: 2rem;
  background: rgba(255, 255, 255, 0.2);
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 0.5rem;
}

.start-button {
  display: block;
  margin: 0 auto;
  background: white;
  color: #1890ff;
  border: none;
  padding: 1rem 2.5rem;
  border-radius: 30px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.start-button:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
  background: #f8f9fa;
}

/* 聊天窗口 */
.chat-window {
  height: 550px;
  overflow-y: auto;
  padding: 2rem;
  background-color: #f8f9fa;
  scrollbar-width: thin;
  scrollbar-color: #1890ff rgba(24, 144, 255, 0.1);
  position: relative;
}

.chat-window::-webkit-scrollbar {
  width: 8px;
}

.chat-window::-webkit-scrollbar-track {
  background: rgba(24, 144, 255, 0.1);
  border-radius: 4px;
}

.chat-window::-webkit-scrollbar-thumb {
  background-color: #1890ff;
  border-radius: 4px;
}

/* 消息样式 */
.message {
  margin-bottom: 1.5rem;
  display: flex;
  animation: fadeIn 0.3s ease-in-out;
  gap: 0.8rem;
}

.message.user {
  flex-direction: row-reverse;
}

/* 头像 */
.message-avatar {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
}

.avatar-icon {
  font-size: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border-radius: 50%;
  width: 100%;
  height: 100%;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 消息内容包装器 */
.message-content-wrapper {
  display: flex;
  flex-direction: column;
  max-width: 70%;
}

.message.user .message-content-wrapper {
  align-items: flex-end;
}

/* 消息作者 */
.message-author {
  font-size: 0.85rem;
  font-weight: 500;
  margin-bottom: 0.3rem;
  opacity: 0.7;
}

.message.bot .message-author {
  color: #1890ff;
}

.message.user .message-author {
  color: #666;
}

/* 情感标签 */
.sentiment-tag {
  padding: 0.2rem 0.8rem;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 500;
  margin-bottom: 0.5rem;
  display: inline-block;
}

.sentiment-positive {
  background-color: #52c41a;
  color: white;
}

.sentiment-neutral {
  background-color: #faad14;
  color: white;
}

.sentiment-helpful {
  background-color: #1890ff;
  color: white;
}

/* 消息气泡 */
.message-content {
  padding: 1rem 1.2rem;
  border-radius: 18px;
  word-wrap: break-word;
  position: relative;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.message.bot .message-content {
  background-color: #e6f7ff;
  border-bottom-left-radius: 5px;
  color: #333;
  font-size: 1.05rem;
  line-height: 1.6;
}

.message.user .message-content {
  background-color: #1890ff;
  color: white;
  border-bottom-right-radius: 5px;
  font-size: 1.05rem;
  line-height: 1.6;
}

/* 消息时间 */
.message-time {
  font-size: 0.8rem;
  color: #999;
  margin-top: 0.3rem;
  padding: 0 0.5rem;
}

/* 正在输入指示器 */
.typing-indicator {
  display: flex;
  align-items: flex-end;
  gap: 0.8rem;
  margin-bottom: 1.5rem;
}

.typing-avatar {
  width: 40px;
  height: 40px;
  font-size: 2rem;
  background: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.typing-dots {
  display: flex;
  gap: 4px;
  padding: 0.8rem 1rem;
  background: #e6f7ff;
  border-radius: 18px;
  border-bottom-left-radius: 5px;
}

.typing-dots .dot {
  width: 8px;
  height: 8px;
  background: #1890ff;
  border-radius: 50%;
  animation: typing 1.4s infinite ease-in-out both;
}

.typing-dots .dot:nth-child(1) { animation-delay: -0.32s; }
.typing-dots .dot:nth-child(2) { animation-delay: -0.16s; }

@keyframes typing {
  0%, 80%, 100% {
    transform: scale(0);
    opacity: 0.5;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}

/* 输入区域 */
.input-area {
  display: flex;
  padding: 1.5rem;
  background-color: white;
  border-top: 1px solid #eee;
  gap: 1rem;
  align-items: center;
}

.input-area input {
  flex: 1;
  padding: 1rem 1.2rem;
  border: 2px solid #e8e8e8;
  border-radius: 25px;
  font-size: 1rem;
  transition: all 0.3s ease;
  outline: none;
}

.input-area input:focus,
.input-area input.input-focused {
  border-color: #1890ff;
  box-shadow: 0 0 0 3px rgba(24, 144, 255, 0.1);
}

/* 工具按钮 */
.tool-buttons {
  display: flex;
  gap: 0.5rem;
}

.tool-button {
  width: 40px;
  height: 40px;
  border: 1px solid #e8e8e8;
  background: white;
  border-radius: 50%;
  font-size: 1.2rem;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tool-button:hover {
  background: #f0f8ff;
  border-color: #1890ff;
  transform: translateY(-2px);
}

/* 发送按钮 */
.send-button {
  padding: 0 2rem;
  background: linear-gradient(135deg, #1890ff, #40a9ff);
  color: white;
  border: none;
  border-radius: 25px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.3);
  min-height: 46px;
}

.send-button:hover:not(:disabled) {
  background: linear-gradient(135deg, #40a9ff, #69c0ff);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(24, 144, 255, 0.4);
}

.send-button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
  box-shadow: none;
}

/* 反馈提示 */
.feedback-toast {
  position: fixed;
  top: 20px;
  right: 20px;
  padding: 1rem 1.5rem;
  border-radius: 8px;
  color: white;
  font-weight: 500;
  z-index: 1000;
  animation: slideInRight 0.3s ease-out;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.feedback-toast.success {
  background-color: #52c41a;
}

.feedback-toast.error {
  background-color: #ff4d4f;
}

.feedback-toast.info {
  background-color: #1890ff;
}

@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(100%);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .selfcheck-container {
    padding: 1rem;
  }
  
  .page-header h2 {
    font-size: 1.8rem;
  }
  
  .logo-emoji {
    font-size: 2rem;
  }
  
  .chat-window {
    height: 400px;
    padding: 1rem;
  }
  
  .message-content-wrapper {
    max-width: 80%;
  }
  
  .message-content {
    padding: 0.8rem 1rem;
  }
  
  .input-area {
    padding: 1rem;
  }
  
  .input-area input {
    padding: 0.8rem 1rem;
  }
  
  .send-button {
    padding: 0 1.5rem;
  }
  
  .button-text {
    display: none;
  }
  
  .question-buttons {
    justify-content: center;
  }
  
  .quick-question-btn {
    padding: 0.7rem 1rem;
    font-size: 0.9rem;
  }
  
  .welcome-card {
    max-width: 90%;
    padding: 1.5rem;
  }
  
  .card-header h3 {
    font-size: 1.5rem;
  }
  
  .welcome-features {
    flex-direction: column;
    gap: 1rem;
  }
  
  .feature-item {
    flex-direction: row;
    justify-content: center;
  }
  
  .feedback-toast {
    right: 10px;
    left: 10px;
  }
}
</style>