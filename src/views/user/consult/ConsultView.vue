<template>
  <div class="consult-container">
    <!-- AI健康助手卡片 -->
    <el-card class="ai-assistant-card" v-loading="loading">
      <template #header>
        <div class="card-header">
          <div class="header-icon">🤖</div>
          <div class="header-title">
            <h2>AI健康助手</h2>
            <p>智能分析宝宝身体情况，提供专业建议</p>
          </div>
        </div>
      </template>
      
      <!-- 输入表单 -->
      <el-form :model="childForm" label-width="120px" class="child-form">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="宝宝姓名">
              <el-input v-model="childForm.name" placeholder="请输入宝宝姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="宝宝年龄">
              <el-select v-model="childForm.age" placeholder="请选择年龄">
                <el-option label="0-1岁" value="0-1" />
                <el-option label="1-3岁" value="1-3" />
                <el-option label="3-6岁" value="3-6" />
                <el-option label="6-12岁" value="6-12" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="身高 (cm)">
              <el-input v-model.number="childForm.height" placeholder="请输入身高" type="number" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="体重 (kg)">
              <el-input v-model.number="childForm.weight" placeholder="请输入体重" type="number" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="过敏史">
          <el-input
            v-model="childForm.allergies"
            type="textarea"
            rows="3"
            placeholder="请输入宝宝的过敏史，如：牛奶、鸡蛋、花粉等（无过敏请填无）"
          />
        </el-form-item>
        
        <el-form-item label="健康问题描述">
          <el-input
            v-model="childForm.problem"
            type="textarea"
            rows="4"
            placeholder="请描述宝宝当前的健康问题或您的疑问..."
          />
        </el-form-item>
        
        <el-form-item>
          <el-button 
            type="primary" 
            class="submit-btn" 
            @click="submitForm"
            :disabled="loading"
          >
            <el-icon><Sparkles /></el-icon>
            获取AI建议
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <!-- AI回复结果 -->
    <el-card v-if="aiResponse" class="ai-response-card">
      <template #header>
        <div class="response-header">
          <span class="response-icon">💡</span>
          <span>AI健康建议</span>
        </div>
      </template>
      
      <div class="response-content">
        <div class="response-section">
          <h4>📊 身体指标分析</h4>
          <div v-if="aiResponse.analysis" v-html="aiResponse.analysis"></div>
        </div>
        
        <div class="response-section">
          <h4>💪 营养建议</h4>
          <div v-if="aiResponse.nutrition" v-html="aiResponse.nutrition"></div>
        </div>
        
        <div class="response-section">
          <h4>🏃 运动建议</h4>
          <div v-if="aiResponse.exercise" v-html="aiResponse.exercise"></div>
        </div>
        
        <div class="response-section">
          <h4>💊 注意事项</h4>
          <div v-if="aiResponse.notes" v-html="aiResponse.notes"></div>
        </div>
      </div>
    </el-card>
    
    <!-- 历史记录 -->
    <el-card class="history-card">
      <template #header>
        <div class="card-header">
          <span class="history-icon">📝</span>
          <span>咨询历史</span>
        </div>
      </template>
      
      <el-empty v-if="historyList.length === 0" description="暂无咨询记录" />
      <div v-else class="history-list">
        <div 
          v-for="item in historyList" 
          :key="item.id" 
          class="history-item"
          @click="viewHistory(item)"
        >
          <div class="history-info">
            <h4>{{ item.childName }} - {{ item.age }}</h4>
            <p class="history-summary">{{ item.problem }}</p>
            <span class="history-time">{{ formatDate(item.createTime) }}</span>
          </div>
          <el-icon class="history-arrow"><ChevronRight /></el-icon>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Sparkles, ChevronRight } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { get, post } from '@/utils/request'

// 表单数据
const childForm = reactive({
  name: '',
  age: '',
  height: '',
  weight: '',
  allergies: '',
  problem: ''
})

// 加载状态
const loading = ref(false)

// AI回复
const aiResponse = ref(null)

// 历史记录
const historyList = ref([])

// 模拟AI回复数据
const mockAIResponse = () => {
  const height = childForm.height || 100
  const weight = childForm.weight || 20
  
  return {
    analysis: `<p>根据宝宝的身高 <strong>${height}cm</strong> 和体重 <strong>${weight}kg</strong>，宝宝的身体质量指数（BMI）处于正常范围。</p>
               <p>身高体重比例协调，继续保持良好的饮食习惯和生活作息。</p>`,
    nutrition: `<ul>
                 <li>每天保证充足的蛋白质摄入，如鸡蛋、牛奶、瘦肉等</li>
                 <li>多吃新鲜蔬菜水果，补充维生素和膳食纤维</li>
                 <li>适当补充钙和维生素D，促进骨骼发育</li>
                 <li>饮水量建议每天800-1000毫升</li>
               </ul>`,
    exercise: `<ul>
                 <li>每天户外活动不少于1小时</li>
                 <li>推荐游泳、跳绳、骑自行车等运动</li>
                 <li>注意运动安全，避免剧烈运动</li>
               </ul>`,
    notes: `<ul>
              <li v-if="childForm.allergies && childForm.allergies !== '无'">
                ⚠️ 注意避免接触或食用：{{ childForm.allergies }}
              </li>
              <li>定期进行健康检查，监测生长发育情况</li>
              <li>如有异常情况，建议及时就医咨询</li>
            </ul>`
  }
}

// 提交表单
const submitForm = async () => {
  if (!childForm.name.trim()) {
    ElMessage.warning('请输入宝宝姓名')
    return
  }
  if (!childForm.age) {
    ElMessage.warning('请选择宝宝年龄')
    return
  }
  if (!childForm.height) {
    ElMessage.warning('请输入宝宝身高')
    return
  }
  if (!childForm.weight) {
    ElMessage.warning('请输入宝宝体重')
    return
  }
  if (!childForm.problem.trim()) {
    ElMessage.warning('请描述宝宝的健康问题')
    return
  }
  
  loading.value = true
  
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    // 获取AI回复
    aiResponse.value = mockAIResponse()
    
    ElMessage.success('AI分析完成')
  } catch (error) {
    console.error('AI分析失败:', error)
    ElMessage.error('AI分析失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

// 获取历史记录
const fetchHistory = async () => {
  try {
    const res = await get('/user/consultation/list')
    const consultations = res || []
    
    // 过滤出AI咨询记录
    historyList.value = consultations.slice(0, 5).map((item, index) => ({
      id: index + 1,
      childName: item.title || '未知宝宝',
      age: '3-6岁',
      problem: item.content || '暂无描述',
      createTime: item.createTime || new Date().toISOString()
    }))
  } catch (error) {
    console.error('获取历史记录失败:', error)
  }
}

// 查看历史详情
const viewHistory = (item) => {
  ElMessage.info('查看历史记录详情功能开发中')
}

// 格式化时间
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return `${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`
}

onMounted(() => {
  fetchHistory()
})
</script>

<style>
:root {
  --primary-color: #ff69b4;
  --primary-dark: #ff1493;
  --primary-light: #ffb6c1;
  --secondary-color: #ffc0cb;
  --success-color: #ff69b4;
  --warning-color: #ffb347;
  --danger-color: #ff6b6b;
  --text-primary: #333;
  --text-secondary: #666;
  --text-light: #999;
  --bg-primary: #fff0f5;
  --bg-secondary: #fff5f8;
  --border-color: #ffd1dc;
  --card-bg: #ffffff;
  --shadow-light: 0 4px 12px rgba(255, 105, 180, 0.1);
  --shadow-medium: 0 6px 16px rgba(255, 105, 180, 0.15);
  --shadow-hover: 0 10px 25px rgba(255, 105, 180, 0.2);
  --border-radius: 16px;
  --transition: all 0.3s ease;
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

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.02); }
}

@keyframes slideInRight {
  from { transform: translateX(100%); }
  to { transform: translateX(0); }
}
</style>

<style scoped>
.consult-container {
  padding: 32px;
  min-height: 100vh;
  position: relative;
  background: linear-gradient(135deg, #fff0f5 0%, #ffe4ec 50%, #ffc0cb 100%);
  background-attachment: fixed;
}

/* 装饰元素 */
.consult-container::before {
  content: '';
  position: absolute;
  top: -150px;
  right: -100px;
  width: 500px;
  height: 500px;
  background: radial-gradient(circle, rgba(255, 105, 180, 0.1) 0%, rgba(255, 105, 180, 0) 70%);
  border-radius: 50%;
  z-index: 0;
}

.consult-container::after {
  content: '';
  position: absolute;
  bottom: -100px;
  left: -100px;
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, rgba(255, 182, 193, 0.1) 0%, rgba(255, 182, 193, 0) 70%);
  border-radius: 50%;
  z-index: 0;
}

/* AI助手卡片 */
.ai-assistant-card {
  margin-bottom: 32px;
  border-radius: var(--border-radius);
  overflow: hidden;
  background: linear-gradient(135deg, #ffffff 0%, #fff5f8 100%);
  box-shadow: var(--shadow-light);
  position: relative;
  z-index: 1;
  animation: fadeInUp 0.6s ease-out;
}

.ai-assistant-card:hover {
  box-shadow: var(--shadow-medium);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 24px;
  background: linear-gradient(135deg, #ff69b4 0%, #ff1493 100%);
  color: white;
}

.header-icon {
  font-size: 48px;
  animation: pulse 2s ease-in-out infinite;
}

.header-title h2 {
  margin: 0 0 8px;
  font-size: 24px;
  font-weight: 700;
}

.header-title p {
  margin: 0;
  opacity: 0.9;
  font-size: 14px;
}

/* 表单样式 */
.child-form {
  padding: 24px;
}

:deep(.el-form-item) {
  margin-bottom: 20px;
}

:deep(.el-form-item__label) {
  font-weight: 600;
  color: var(--text-primary);
  font-size: 14px;
}

:deep(.el-input__inner),
:deep(.el-textarea__inner),
:deep(.el-select__input.is-focus) {
  border-radius: 10px;
  border: 2px solid var(--border-color);
  transition: var(--transition);
  padding: 12px 16px;
  font-size: 14px;
  background: rgba(255, 105, 180, 0.02);
}

:deep(.el-input__inner:hover),
:deep(.el-textarea__inner:hover),
:deep(.el-select__input:hover) {
  border-color: var(--primary-light);
}

:deep(.el-input__inner:focus),
:deep(.el-textarea__inner:focus),
:deep(.el-select__input.is-focus) {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(255, 105, 180, 0.15);
}

/* 提交按钮 */
.submit-btn {
  width: 100%;
  height: 50px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #ff69b4 0%, #ff1493 100%);
  border: none;
  border-radius: 12px;
  box-shadow: 0 6px 20px rgba(255, 105, 180, 0.4);
  transition: var(--transition);
}

.submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(255, 105, 180, 0.5);
  background: linear-gradient(135deg, #ff8fab 0%, #ff3d8a 100%);
}

/* AI回复卡片 */
.ai-response-card {
  margin-bottom: 32px;
  border-radius: var(--border-radius);
  overflow: hidden;
  background: var(--card-bg);
  box-shadow: var(--shadow-light);
  position: relative;
  z-index: 1;
  animation: fadeInUp 0.6s ease-out;
}

.response-header {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 18px;
  font-weight: 700;
  color: var(--primary-color);
}

.response-icon {
  font-size: 28px;
}

.response-content {
  padding: 16px 0;
}

.response-section {
  margin-bottom: 24px;
  padding: 20px;
  background: linear-gradient(135deg, #fff5f8 0%, #fff0f5 100%);
  border-radius: 12px;
  border-left: 4px solid var(--primary-color);
}

.response-section:last-child {
  margin-bottom: 0;
}

.response-section h4 {
  margin: 0 0 12px;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.response-section p {
  margin: 0 0 8px;
  line-height: 1.7;
  color: var(--text-secondary);
  font-size: 14px;
}

.response-section ul {
  margin: 0;
  padding-left: 20px;
}

.response-section li {
  margin-bottom: 8px;
  line-height: 1.7;
  color: var(--text-secondary);
  font-size: 14px;
}

/* 历史记录卡片 */
.history-card {
  border-radius: var(--border-radius);
  overflow: hidden;
  background: var(--card-bg);
  box-shadow: var(--shadow-light);
  position: relative;
  z-index: 1;
  animation: fadeInUp 0.6s ease-out;
  animation-delay: 0.2s;
}

.history-icon {
  font-size: 24px;
}

.history-list {
  padding: 8px 0;
}

.history-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-color);
  cursor: pointer;
  transition: var(--transition);
}

.history-item:last-child {
  border-bottom: none;
}

.history-item:hover {
  background: rgba(255, 105, 180, 0.05);
  padding-left: 24px;
}

.history-info h4 {
  margin: 0 0 8px;
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.history-summary {
  margin: 0 0 6px;
  font-size: 13px;
  color: var(--text-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 80%;
}

.history-time {
  font-size: 12px;
  color: var(--text-light);
}

.history-arrow {
  color: var(--text-light);
  font-size: 18px;
  transition: var(--transition);
}

.history-item:hover .history-arrow {
  color: var(--primary-color);
  transform: translateX(4px);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .consult-container {
    padding: 16px;
  }
  
  .card-header {
    padding: 20px 16px;
  }
  
  .header-icon {
    font-size: 36px;
  }
  
  .header-title h2 {
    font-size: 20px;
  }
  
  .child-form {
    padding: 16px;
  }
  
  .response-section {
    padding: 16px;
  }
  
  .history-item {
    padding: 14px 16px;
  }
  
  .history-summary {
    max-width: 70%;
  }
}
</style>