<template>
  <div class="assessment-container">
    <!-- 装饰元素 -->
    <div class="decorative-element decorative-element-1"></div>
    <div class="decorative-element decorative-element-2"></div>
    <div class="decorative-element decorative-element-3"></div>
    <div class="decorative-element decorative-element-4"></div>
    <div class="decorative-element decorative-element-5"></div>

    <!-- 添加assessment-content类包装所有内容，确保透明度和样式应用正确 -->
    <div class="assessment-content">
      <!-- 测评介绍 -->
      <div class="assessment-intro" v-if="!started && !finished">
        <h2>儿童心理健康智能测评</h2>
        <div class="intro-content">
          <p>本测评采用AI智能分析系统，根据您孩子的具体情况动态生成个性化问题。</p>
          <ul>
            <li>每次测评问题都是独特的，更贴合您孩子的实际情况</li>
            <li>AI会根据您的回答实时调整后续问题</li>
            <li>完成测评后，您将获得AI生成的专业分析报告</li>
          </ul>
        </div>
        <el-button type="primary" size="large" @click="startAssessment" :loading="loading">
          开始测评
        </el-button>
      </div>

      <!-- 测评问题 -->
      <div class="assessment-questions" v-if="started && !finished">
        <div class="progress-info">
          <div class="question-progress">
            问题 {{ currentQuestionIndex + 1 }}/{{ questions.length }}
          </div>
          <el-progress :percentage="(currentQuestionIndex + 1) / questions.length * 100" :format="() => ''"
            :stroke-width="8" />
        </div>

        <div class="question-card" v-loading="questionLoading">
          <h3>{{ currentQuestion?.question }}</h3>
          <div class="options">
            <el-input v-model="currentAnswer" type="textarea" :rows="4" placeholder="请描述您的观察和想法..." />
          </div>
          <div class="question-actions">
            <el-button v-if="currentQuestionIndex > 0" @click="previousQuestion"
              :disabled="questionLoading">上一题</el-button>
            <el-button type="primary" @click="nextQuestion" :disabled="!currentAnswer || questionLoading">
              {{ currentQuestionIndex === questions.length - 1 ? '完成' : '下一题' }}
            </el-button>
          </div>
        </div>
      </div>

      <!-- 测评结果 -->
      <div class="assessment-result" v-if="finished">
        <div class="result-card" v-loading="analysisLoading">
          <div class="result-header">
            <el-icon class="result-icon">
              <Medal />
            </el-icon>
            <h2>AI分析报告</h2>
          </div>

          <div class="analysis-content">
            <h4>综合分析</h4>
            <div class="analysis-text" v-html="analysisResult.summary"></div>

            <h4>具体表现</h4>
            <div class="analysis-aspects">
              <div v-for="(aspect, index) in analysisResult.aspects" :key="index" class="aspect-item">
                <h5>{{ aspect.title }}</h5>
                <p>{{ aspect.content }}</p>
              </div>
            </div>

            <h4>建议措施</h4>
            <ul class="suggestions-list">
              <li v-for="(suggestion, index) in analysisResult.suggestions" :key="index">
                {{ suggestion }}
              </li>
            </ul>
          </div>

          <div class="result-actions">
            <el-button @click="restartAssessment">重新测评</el-button>
          </div>
        </div>
      </div>
    </div>
    <!-- 添加健康小知识部分 -->
    <div class="health-tips">
      <h3>📚 儿童心理健康小贴士</h3>
      <p>• 保持规律作息对孩子的心理健康至关重要，建议每晚9-10点前入睡。</p>
      <p>• 每天至少保证1小时户外活动，阳光和运动能有效缓解压力。</p>
      <p>• 多与孩子进行情感交流，建立信任关系有助于及时发现心理问题。</p>
      <p>• 限制电子产品使用时间，培养孩子的阅读和社交能力。</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Medal } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { post, postWithLongTimeout } from '@/utils/request'

const loading = ref(false)
const questionLoading = ref(false)
const analysisLoading = ref(false)
const started = ref(false)
const finished = ref(false)
const currentQuestionIndex = ref(0)
const questions = ref([])
const answers = ref([])
const currentAnswer = ref('')
const analysisResult = ref({
  summary: '',
  aspects: [],
  suggestions: []
})

// 当前问题
const currentQuestion = computed(() => {
  return questions.value[currentQuestionIndex.value] || null
})

// 生成问题
const handleGenerateQuestion = async (previousQA = []) => {
  try {
    questionLoading.value = true
    const res = await post('/api/assessment/generate-question', previousQA)
    console.log('收到的问题数据:', res)
    return res
  } catch (error) {
    console.error('生成问题失败:', error)
    ElMessage.error('生成问题失败，请重试')
    throw error
  } finally {
    questionLoading.value = false
  }
}

// 开始测评
const startAssessment = async () => {
  try {
    loading.value = true
    // 创建问题池
    const questionPool = [
      { question: '请描述一下您孩子的日常生活习惯，包括他/她的睡眠、饮食、玩耍和学习等方面。您认为哪些方面是孩子最感兴趣或最擅长的？' },
      { question: '您的孩子在与同龄人互动时有什么特点？他/她是否容易结交朋友？在社交场合中表现如何？' },
      { question: '当您的孩子遇到困难或挫折时，通常会有什么反应？他/他是如何应对这些情况的？' },
      { question: '您的孩子的新环境或陌生人的适应能力如何？是否容易产生焦虑或不安？' },
      { question: '请分享一下您孩子的情绪表现。他/她是否经常表现出快乐、生气、悲伤或恐惧等情绪？这些情绪的表达方式是怎样的？' },
      { question: '您的孩子在学习新事物时的态度如何？是否愿意尝试挑战？遇到困难时会坚持还是容易放弃？' },
      { question: '您的孩子是否有特定的兴趣爱好或专注的活动？他/她在这些活动中表现如何？' },
      { question: '在家庭中，您的孩子与家人的关系如何？与父母、兄弟姐妹的互动方式有什么特别之处？' },
      { question: '您是否注意到孩子有任何重复性行为或特殊的兴趣偏好？这些行为对他/她的日常生活有什么影响？' },
      { question: '您孩子的心理发展有什么特别关注的方面？是否有任何您认为需要专业评估的行为或情绪表现？' },
      { question: '您的孩子在学校或幼儿园的表现如何？他/她与老师的互动是否积极？' },
      { question: '当您的孩子生气或沮丧时，他/她通常会以什么方式表达这些情绪？' },
      { question: '您的孩子是否有分离焦虑的表现？例如，离开父母时会感到不安？' },
      { question: '您的孩子在团队合作中表现如何？是否能够分享和轮流参与活动？' },
      { question: '您的孩子是否经常表达对自己的看法？这些看法是积极的还是消极的？' },
      { question: '当您的孩子想要某样东西而得不到时，他/她会有什么反应？' },
      { question: '您的孩子在解决问题时通常采用什么方法？是否会寻求帮助或独立解决？' },
      { question: '您的孩子是否容易分心？他/她的专注力如何？' },
      { question: '您的孩子是否有想象中的朋友或特别喜爱的物品？这些对他/她有什么意义？' },
      { question: '您的孩子在面对批评或纠正时的反应如何？' }
    ];

    // 从问题池中随机选择5个问题
    const shuffledQuestions = [...questionPool].sort(() => 0.5 - Math.random());
    questions.value = shuffledQuestions.slice(0, 5);

    answers.value = Array(5).fill('') // 初始化5个空答案
    currentAnswer.value = ''
    started.value = true
    finished.value = false
    currentQuestionIndex.value = 0
    console.log('已随机加载5个心理测评问题')
  } catch (error) {
    ElMessage.error('启动测评失败，请重试')
  } finally {
    loading.value = false
  }
}

// 下一题
const nextQuestion = async () => {
  // 保存当前答案
  answers.value[currentQuestionIndex.value] = currentAnswer.value

  // 如果当前索引小于问题总数-1，说明后面还有已生成的问题
  if (currentQuestionIndex.value < questions.value.length - 1) {
    currentQuestionIndex.value++
    currentAnswer.value = answers.value[currentQuestionIndex.value] || ''
    return
  }

  // 如果已经到达最大问题数，生成分析报告
  if (currentQuestionIndex.value >= 4) {
    await handleGenerateAnalysis()
    return
  }

  // 生成新问题
  try {
    const qaRecords = questions.value.map((q, i) => ({
      question: q.question,
      answer: answers.value[i]
    }))
    console.log('发送的问答记录:', qaRecords)
    const nextQuestion = await handleGenerateQuestion(qaRecords)
    console.log('收到的下一个问题:', nextQuestion)
    questions.value.push(nextQuestion)
    currentQuestionIndex.value++
    currentAnswer.value = ''
  } catch (error) {
    // 错误已在generateQuestion中处理
    return
  }
}

// 上一题
const previousQuestion = () => {
  if (currentQuestionIndex.value > 0) {
    currentQuestionIndex.value--
    currentAnswer.value = answers.value[currentQuestionIndex.value] || ''
  }
}

// 生成分析报告
const handleGenerateAnalysis = async () => {
  try {
    analysisLoading.value = true
    finished.value = true
    ElMessage.info('正在生成分析报告，这可能需要一点时间...')

    const qaRecords = questions.value.map((q, i) => ({
      question: q.question,
      answer: answers.value[i]
    }))

    const res = await post('/api/assessment/generate-analysis', qaRecords)
    analysisResult.value = res
    ElMessage.success('分析报告生成完成')

  } catch (error) {
    console.error('生成分析报告失败:', error)
    ElMessage.error('生成分析报告失败，请重试')
    finished.value = false
  } finally {
    analysisLoading.value = false
  }
}

// 重新测评
const restartAssessment = () => {
  started.value = false
  finished.value = false
  currentQuestionIndex.value = 0
  questions.value = []
  answers.value = []
  currentAnswer.value = ''
  analysisResult.value = {
    summary: '',
    aspects: [],
    suggestions: []
  }
}
</script>

<style scoped>
/* === 全局样式重置和基础设置 === */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/* === 主容器样式 - 与登录界面保持一致 === */
.assessment-container {
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-image: url('@/assets/images/medical_bg.svg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  padding: 2rem 1rem;
  margin: 0;
  position: relative;
  overflow: hidden;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

/* 装饰元素 - 与登录界面保持一致 */
.decorative-element {
  position: absolute;
  border-radius: 50%;
  filter: blur(60px);
  opacity: 0.5;
  animation: float 8s ease-in-out infinite;
}

.decorative-element-1 {
  width: 300px;
  height: 300px;
  background: rgba(255, 105, 180, 0.3);
  top: -100px;
  right: -100px;
  animation-delay: 0s;
}

.decorative-element-2 {
  width: 250px;
  height: 250px;
  background: rgba(135, 206, 250, 0.3);
  bottom: -100px;
  left: -100px;
  animation-delay: 2s;
}

.decorative-element-3 {
  width: 200px;
  height: 200px;
  background: rgba(144, 238, 144, 0.3);
  top: 50%;
  left: 10%;
  transform: translateY(-50%);
  animation-delay: 4s;
}

.decorative-element-4 {
  width: 180px;
  height: 180px;
  background: rgba(255, 215, 0, 0.3);
  bottom: 20%;
  right: 15%;
  animation-delay: 6s;
}

.decorative-element-5 {
  width: 150px;
  height: 150px;
  background: rgba(255, 182, 193, 0.3);
  top: 30%;
  right: 30%;
  animation-delay: 8s;
}

/* === 内容区域样式 === */
.assessment-content {
  background: rgba(255, 255, 255, 0.98);
  border-radius: 24px;
  padding: 3rem;
  max-width: 900px;
  margin: auto;
  box-shadow: 0 15px 60px rgba(0, 0, 0, 0.12);
  flex: 1;
  display: flex;
  flex-direction: column;
  max-height: 95vh;
  overflow-y: auto;
  /* 高级玻璃态效果 */
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  /* 添加微妙的悬停效果 */
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.assessment-content:hover {
  transform: translateY(-2px);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
}

/* === 滚动条美化 === */
.assessment-content::-webkit-scrollbar {
  width: 8px;
}

.assessment-content::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
}

.assessment-content::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg, #667eea, #764ba2);
  border-radius: 4px;
  transition: background 0.3s ease;
}

.assessment-content::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(180deg, #5a67d8, #6b46c1);
}

/* === 测评介绍样式 === */
.assessment-intro {
  text-align: center;
  margin-bottom: 2.5rem;
  animation: fadeInUp 0.6s ease;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.assessment-intro h2 {
  color: #4a5568;
  font-size: 2.5rem;
  margin-bottom: 1.5rem;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea, #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-fill-color: transparent;
}

.intro-content {
  margin-bottom: 2.5rem;
  text-align: left;
  max-width: 700px;
  margin-left: auto;
  margin-right: auto;
  background: rgba(255, 255, 255, 0.8);
  padding: 2rem;
  border-radius: 16px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.05);
}

.intro-content p {
  color: #4a5568;
  font-size: 1.1rem;
  line-height: 1.8;
  margin-bottom: 1.2rem;
}

.intro-content ul {
  list-style-type: none;
  padding-left: 0;
}

.intro-content li {
  color: #4a5568;
  margin-bottom: 1rem;
  padding-left: 1.8rem;
  position: relative;
  font-size: 1rem;
  line-height: 1.7;
}

.intro-content li::before {
  content: '✓';
  color: #667eea;
  position: absolute;
  left: 0;
  font-weight: bold;
  font-size: 1.2rem;
}

/* === 开始按钮样式 === */
.assessment-intro .el-button {
  font-size: 1.1rem;
  padding: 0.875rem 2.5rem;
  border-radius: 30px;
  font-weight: 600;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border: none;
  transition: all 0.3s ease;
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.assessment-intro .el-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.5);
  background: linear-gradient(135deg, #5a67d8, #6b46c1);
}

.assessment-intro .el-button:active {
  transform: translateY(0);
}

/* === 进度信息样式 === */
.progress-info {
  margin-bottom: 2.5rem;
  animation: fadeIn 0.5s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

.question-progress {
  font-size: 1.1rem;
  font-weight: 600;
  color: #667eea;
  margin-bottom: 0.75rem;
  text-align: center;
}

/* 自定义进度条样式 */
.el-progress-bar__outer {
  border-radius: 10px;
  background-color: #e2e8f0;
  overflow: hidden;
  height: 12px;
}

.el-progress-bar__inner {
  background: linear-gradient(90deg, #667eea, #764ba2);
  border-radius: 10px;
  transition: width 0.8s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
}

/* 添加进度条动画效果 */
.el-progress-bar__inner::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
  animation: shimmer 2.5s infinite;
}

@keyframes shimmer {
  0% {
    transform: translateX(-100%);
  }

  100% {
    transform: translateX(100%);
  }
}

/* === 问题卡片样式 === */
.question-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  padding: 2.5rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  border: 1px solid rgba(229, 231, 235, 0.8);
  min-height: 450px;
  display: flex;
  flex-direction: column;
  animation: slideIn 0.5s ease;
  transition: all 0.3s ease;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.question-card:hover {
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.1);
}

.question-card h3 {
  color: #2d3748;
  font-size: 1.4rem;
  font-weight: 600;
  line-height: 1.7;
  margin-bottom: 2rem;
  flex: 1;
  min-height: 80px;
}

/* === 文本输入框样式 === */
.options .el-input__inner {
  min-height: 120px;
  border-radius: 12px;
  border: 2px solid #e2e8f0;
  padding: 1rem;
  font-size: 1rem;
  resize: none;
  transition: all 0.3s ease;
}

.options .el-input__inner:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  outline: none;
}

/* === 按钮区域样式 === */
.question-actions {
  display: flex;
  justify-content: space-between;
  margin-top: 2rem;
  gap: 1rem;
}

.question-actions .el-button {
  padding: 0.75rem 2rem;
  border-radius: 30px;
  font-size: 1rem;
  font-weight: 600;
  transition: all 0.3s ease;
}

.question-actions .el-button[type="primary"] {
  background: linear-gradient(135deg, #667eea, #764ba2);
  border: none;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
}

.question-actions .el-button[type="primary"]:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
  background: linear-gradient(135deg, #5a67d8, #6b46c1);
}

.question-actions .el-button:not([type="primary"]) {
  background: #f7fafc;
  color: #4a5568;
  border: 2px solid #e2e8f0;
}

.question-actions .el-button:not([type="primary"]):hover {
  border-color: #667eea;
  color: #667eea;
  background: #f7fafc;
  transform: translateY(-1px);
}

/* === 测评结果样式 === */
.assessment-result {
  animation: fadeInUp 0.6s ease;
}

.result-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  padding: 2.5rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  border: 1px solid rgba(229, 231, 235, 0.8);
}

.result-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin-bottom: 2.5rem;
  padding-bottom: 1.5rem;
  border-bottom: 2px solid rgba(229, 231, 235, 0.8);
}

.result-icon {
  color: #667eea;
  font-size: 2.5rem;
}

.result-header h2 {
  color: #2d3748;
  font-size: 2rem;
  font-weight: 700;
}

/* === 分析内容样式 === */
.analysis-content {
  margin-bottom: 2.5rem;
}

.analysis-content h4 {
  color: #2d3748;
  font-size: 1.3rem;
  font-weight: 600;
  margin-bottom: 1.2rem;
  margin-top: 2rem;
  position: relative;
  padding-left: 1rem;
}

.analysis-content h4::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-radius: 2px;
}

.analysis-text {
  color: #4a5568;
  line-height: 1.8;
  font-size: 1.05rem;
  background: rgba(247, 250, 252, 0.8);
  padding: 1.5rem;
  border-radius: 12px;
  border-left: 4px solid #667eea;
}

.analysis-aspects {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 1rem;
}

.aspect-item {
  background: rgba(247, 250, 252, 0.8);
  padding: 1.5rem;
  border-radius: 12px;
  border: 1px solid rgba(229, 231, 235, 0.8);
  transition: all 0.3s ease;
}

.aspect-item:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.05);
}

.aspect-item h5 {
  color: #2d3748;
  font-size: 1.1rem;
  margin-bottom: 0.8rem;
  font-weight: 600;
}

.aspect-item p {
  color: #4a5568;
  line-height: 1.6;
  margin: 0;
}

/* === 建议列表样式 === */
.suggestions-list {
  list-style-type: none;
  padding-left: 0;
}

.suggestions-list li {
  color: #4a5568;
  margin-bottom: 1rem;
  padding-left: 1.8rem;
  position: relative;
  line-height: 1.6;
  font-size: 1.05rem;
  background: rgba(247, 250, 252, 0.8);
  padding: 1rem 1rem 1rem 1.8rem;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.suggestions-list li:hover {
  background: rgba(247, 250, 252, 1);
  transform: translateX(5px);
}

.suggestions-list li::before {
  content: '•';
  color: #667eea;
  position: absolute;
  left: 0.5rem;
  font-weight: bold;
  font-size: 1.2rem;
}

/* === 结果按钮样式 === */
.result-actions {
  margin-top: 2.5rem;
  text-align: center;
}

.result-actions .el-button {
  padding: 0.75rem 2.5rem;
  border-radius: 30px;
  font-size: 1rem;
  font-weight: 600;
  transition: all 0.3s ease;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border: none;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
}

.result-actions .el-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
  background: linear-gradient(135deg, #5a67d8, #6b46c1);
}

/* === 健康小知识样式 === */
.health-tips {
  margin-top: 2.5rem;
  padding: 2rem;
  background: linear-gradient(135deg, rgba(240, 245, 255, 0.95), rgba(247, 250, 252, 0.95));
  border-radius: 16px;
  border-left: 5px solid #667eea;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  animation: slideInRight 0.6s ease;
}

@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(20px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* 装饰元素浮动动画 - 与登录界面保持一致 */
@keyframes float {
  0% {
    transform: translate(0, 0) rotate(0deg);
  }

  50% {
    transform: translate(20px, 20px) rotate(5deg);
  }

  100% {
    transform: translate(0, 0) rotate(0deg);
  }
}

.health-tips:hover {
  transform: translateY(-5px);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.1);
}

.health-tips h3 {
  color: #667eea;
  margin-bottom: 1.2rem;
  font-size: 1.4rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 0.7rem;
}

.health-tips p {
  color: #4a5568;
  margin: 0.9rem 0;
  line-height: 1.7;
  font-size: 1.05rem;
  position: relative;
  padding-left: 1rem;
}

.health-tips p::before {
  content: '•';
  color: #667eea;
  position: absolute;
  left: 0;
  font-weight: bold;
}

/* === 加载样式优化 === */
.question-card .el-loading-spinner .path {
  stroke: #667eea;
}

/* === 移动端适配优化 === */
@media (max-width: 768px) {
  .assessment-container {
    padding: 1rem 0.5rem;
    min-height: 100vh;
  }

  .assessment-content {
    padding: 1.5rem;
    border-radius: 16px;
    max-height: 98vh;
  }

  .assessment-intro h2 {
    font-size: 2rem;
    margin-bottom: 1rem;
  }

  .intro-content {
    padding: 1.5rem;
  }

  .question-card {
    padding: 1.5rem;
    min-height: 380px;
  }

  .question-card h3 {
    font-size: 1.2rem;
    min-height: 60px;
  }

  .question-actions {
    flex-direction: column;
    gap: 1rem;
  }

  .question-actions .el-button {
    width: 100%;
  }

  .options .el-input__inner {
    min-height: 100px;
  }

  .result-header {
    flex-direction: column;
    gap: 0.75rem;
  }

  .result-header h2 {
    font-size: 1.8rem;
  }

  .analysis-aspects {
    grid-template-columns: 1fr;
  }

  .health-tips {
    padding: 1.5rem;
  }

  .health-tips h3 {
    font-size: 1.2rem;
  }
}

/* === 平板设备适配 === */
@media (min-width: 769px) and (max-width: 1024px) {
  .assessment-content {
    margin: 2rem auto;
    padding: 2rem;
  }

  .analysis-aspects {
    grid-template-columns: 1fr;
  }
}
</style>
