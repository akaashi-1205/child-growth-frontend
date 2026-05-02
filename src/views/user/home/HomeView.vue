<template>
  <div class="home-page">
    <!-- 装饰元素 -->
    <div class="decorative-element decorative-element-1"></div>
    <div class="decorative-element decorative-element-2"></div>
    <div class="decorative-element decorative-element-3"></div>
    
    <!-- 欢迎区域 -->
    <div class="welcome-section">
    <!-- 背景装饰 -->
    <div class="welcome-bg-decor decor-1"></div>
    <div class="welcome-bg-decor decor-2"></div>
    
    <!-- 右侧大标题 -->
    <div class="section-title-right">宝妈社区</div>
    
    <div class="greeting">
        <h1 class="welcome-title">宝妈分享社区</h1>
        <p class="welcome-subtitle">关爱宝宝健康，分享育儿经验</p>
        
        <!-- 额外信息 -->
        <div class="welcome-stats">
          <div class="stat-item">
            <div class="stat-number">10000+</div>
            <div class="stat-label">宝妈加入</div>
          </div>
          <div class="stat-item">
            <div class="stat-number">50000+</div>
            <div class="stat-label">分享帖子</div>
          </div>
          <div class="stat-item">
            <div class="stat-number">99%</div>
            <div class="stat-label">满意度</div>
          </div>
        </div>
      </div>
      
      <div class="quick-actions">
        <button class="action-btn ai-btn" onclick="window.location.href='/user/agent'" style="cursor: pointer;">
          <el-icon class="btn-icon"><User /></el-icon>
          <span class="btn-text">AI健康助手</span>
        </button>
        <el-button class="action-btn community-btn" @click="goToCommunity">
          <el-icon class="btn-icon"><ChatLineSquare /></el-icon>
          <span class="btn-text">进入社区</span>
        </el-button>
      </div>
    </div>

    <!-- 功能卡片区 -->
    <div class="feature-grid">
      <div class="feature-card growth">
        <div class="card-decor"></div>
        <div class="card-content">
          <div class="icon-container">
            <el-icon class="feature-icon"><TrendCharts /></el-icon>
          </div>
          <h3>成长记录</h3>
          <p>记录身高体重，追踪成长轨迹</p>
          <el-button class="card-btn" type="primary" plain round @click="goToGrowthRecord">立即记录</el-button>
        </div>
      </div>

      <div class="feature-card consult">
        <div class="card-decor"></div>
        <div class="card-content">
          <div class="icon-container">
            <el-icon class="feature-icon"><ChatLineSquare /></el-icon>
          </div>
          <h3>AI健康助手</h3>
          <p>智能分析宝宝身体情况，提供专业建议</p>
          <button class="card-btn" onclick="window.location.href='/user/agent'" style="z-index: 9999; position: relative; pointer-events: auto; padding: 10px 28px; font-size: 16px; font-weight: 600; color: white; border-radius: 25px; background: linear-gradient(135deg, #67c23a, #4caf50); border: none; cursor: pointer;">立即咨询</button>
        </div>
      </div>

      <div class="feature-card vaccine">
        <div class="card-decor"></div>
        <div class="card-content">
          <div class="icon-container">
            <el-icon class="feature-icon"><FirstAidKit /></el-icon>
          </div>
          <h3>疫苗接种</h3>
          <p>科学规划接种时间，预防疾病</p>
          <el-button class="card-btn" type="warning" plain round @click="goToHealth">查看计划</el-button>
        </div>
      </div>

      <div class="feature-card nutrition">
        <div class="card-decor"></div>
        <div class="card-content">
          <div class="icon-container">
            <el-icon class="feature-icon"><Food /></el-icon>
          </div>
          <h3>营养建议</h3>
          <p>合理膳食搭配，助力健康成长</p>
          <el-button class="card-btn" type="info" plain round @click="goToEducation">了解更多</el-button>
        </div>
      </div>
      
      <div class="feature-card selfcheck">
        <div class="card-decor"></div>
        <div class="card-content">
          <div class="icon-container">
            <el-icon class="feature-icon"><Search /></el-icon>
          </div>
          <h3>自检助手</h3>
          <p>快速健康自检，及时发现潜在问题</p>
          <el-button class="card-btn" type="danger" plain round @click="goToSelfCheck">开始自检</el-button>
        </div>
      </div>
      
      <div class="feature-card navigation">
        <div class="card-decor"></div>
        <div class="card-content">
          <div class="icon-container">
            <el-icon class="feature-icon"><Location /></el-icon>
          </div>
          <h3>医院导航</h3>
          <p>查找附近医院，快速就医不迷路</p>
          <el-button class="card-btn" type="primary" plain round @click="goToHospitalNav">查找医院</el-button>
        </div>
      </div>
    </div>

    <!-- 健康小贴士 -->
    <div class="tips-section">
      <div class="section-header">
        <h2>健康小贴士</h2>
        <div class="divider"></div>
      </div>
      <div class="tips-grid">
        <div class="tip-card outdoor">
          <div class="tip-icon-container">
            <el-icon class="tip-icon"><Sunny /></el-icon>
          </div>
          <h4>户外活动</h4>
          <p>每天1小时户外活动，增强抵抗力</p>
        </div>
        <div class="tip-card sleep">
          <div class="tip-icon-container">
            <el-icon class="tip-icon"><MoonNight /></el-icon>
          </div>
          <h4>充足睡眠</h4>
          <p>保证充足睡眠，促进身体发育</p>
        </div>
        <div class="tip-card diet">
          <div class="tip-icon-container">
            <el-icon class="tip-icon"><Apple /></el-icon>
          </div>
          <h4>均衡饮食</h4>
          <p>营养均衡搭配，助力健康成长</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { 
  Edit, 
  Service,
  TrendCharts,
  ChatDotRound,
  FirstAidKit,
  Food,
  Sunny,
  MoonNight,
  Apple,
  ChatLineSquare
} from '@element-plus/icons-vue'

const router = useRouter()

const goToConsult = () => {
  console.log('goToConsult 被调用')
  console.log('当前路由:', router.currentRoute.value.path)
  // 使用直接跳转方式
  window.location.href = '/#/user/agent'
}

const goToCommunity = () => {
  router.push('/user/community')
}

const goToGrowthRecord = () => {
  router.push('/user/growth')
}
const goToHealth = () => {
  router.push('/user/health')
}
const goToEducation = () => {
  router.push('/user/education')
}
const goToSelfCheck = () => {
  router.push('/user/selfcheck')
}
// 新增的医院导航路由
const goToHospitalNav = () => {
  router.push('/user/hospitalNav')
}
// 切换选中的儿童
const handleChildChange = async (childId) => {
  selectedChild.value = childId
  // 重置数据为默认值
  latestGrowth.value = {
    height: 0,
    weight: 0,
    bmi: 0,
    heightDiff: 0,
    weightDiff: 0,
    bmiDiff: 0
  }
  chartLoading.value = true
  
  try {
    const data = await get(`/user/growth/latest/${childId}`)
    if (data && Object.keys(data).length > 0) {
      latestGrowth.value = data
    }
    await fetchGrowthData(childId)
  } catch (error) {
    console.error('获取生长数据失败:', error)
  } finally {
    chartLoading.value = false
  }
}

// 获取生长记录数据
const fetchGrowthData = async (childId) => {
  try {
    const data = await get(`/user/growth/list/${childId}`)
    if (data && data.length > 0) {
      // 处理图表数据
      const dates = data.map(item => formatDate(item.measureDate))
      const heights = data.map(item => item.height)
      const weights = data.map(item => item.weight)
      
      chartData.value = {
        dates,
        heights,
        weights
      }
      initChart()
    } else {
      // 没有历史数据时，显示空的图表
      chartData.value = {
        dates: [],
        heights: [],
        weights: []
      }
      chartInstance?.clear()
      chartInstance?.showLoading({
        text: '暂无历史记录',
        maskColor: 'rgba(255, 255, 255, 0.8)',
        fontSize: 14,
        showSpinner: false,
        color: '#909399'
      })
    }
  } catch (error) {
    console.error('获取生长记录列表失败:', error)
    chartInstance?.clear()
    chartInstance?.showLoading({
      text: '暂无历史记录',
      maskColor: 'rgba(255, 255, 255, 0.8)',
      fontSize: 14,
      showSpinner: false,
      color: '#909399'
    })
  }
}

// 初始化图表
const initChart = () => {
  if (!chartInstance || !chartData.value) return
  
  const option = {
    title: {
      text: chartData.value.dates.length ? '生长记录趋势' : '暂无历史记录',
      left: 'center',
      textStyle: {
        color: chartData.value.dates.length ? '#333' : '#909399',
        fontSize: chartData.value.dates.length ? 16 : 14
      }
    },
    tooltip: {
      trigger: 'axis',
      formatter: function(params) {
        if (!params.length) return '暂无数据'
        let result = params[0].axisValue + '<br/>'
        params.forEach(param => {
          const value = param.value === undefined ? '0' : param.value
          result += param.marker + param.seriesName + ': ' + value + (param.seriesName === '身高' ? 'cm' : 'kg') + '<br/>'
        })
        return result
      }
    },
    legend: {
      data: ['身高', '体重'],
      bottom: '5%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: chartData.value.dates,
      axisLabel: {
        rotate: 45
      }
    },
    yAxis: [
      {
        name: '身高(cm)',
        type: 'value',
        position: 'left',
        min: 0
      },
      {
        name: '体重(kg)',
        type: 'value',
        position: 'right',
        min: 0
      }
    ],
    series: [
      {
        name: '身高',
        type: 'line',
        data: chartData.value.heights,
        yAxisIndex: 0,
        itemStyle: {
          color: '#409EFF'
        },
        smooth: true
      },
      {
        name: '体重',
        type: 'line',
        data: chartData.value.weights,
        yAxisIndex: 1,
        itemStyle: {
          color: '#67C23A'
        },
        smooth: true
      }
    ]
  }
  
  chartInstance.setOption(option)
  chartInstance.hideLoading()
}
</script>

<style scoped>
/* 全局样式 */
.home-page {
  padding: 24px;
  background: #f0f2f5;
  min-height: 100vh;
  position: relative;
  overflow: hidden;
}

/* 装饰元素 */
.decorative-element {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.4;
  z-index: 0;
}

.decorative-element-1 {
  width: 400px;
  height: 400px;
  background: rgba(255, 105, 180, 0.3);
  top: -150px;
  right: -150px;
}

.decorative-element-2 {
  width: 300px;
  height: 300px;
  background: rgba(255, 182, 193, 0.3);
  bottom: -100px;
  left: -100px;
}

.decorative-element-3 {
  width: 250px;
  height: 250px;
  background: rgba(255, 150, 170, 0.3);
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

/* 欢迎区域 */
.welcome-section {
  background: linear-gradient(90deg, #e91e63 0%, #c2185b 100%);
  color: white;
  padding: 40px 60px;
  border-radius: 24px;
  margin-bottom: 30px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 8px 32px rgba(233, 30, 99, 0.35);
  position: relative;
  overflow: hidden;
  z-index: 1;
  animation: fadeIn 0.8s ease-out;
  transition: all 0.3s ease;
}

.welcome-section:hover {
  transform: translateY(-2px);
  box-shadow: 0 15px 56px rgba(255, 105, 180, 0.5);
}

/* 背景装饰效果 */
.welcome-bg-decor {
  position: absolute;
  border-radius: 50%;
  filter: blur(40px);
  opacity: 0.3;
  animation: pulse 4s infinite ease-in-out;
  z-index: -1;
}

.decor-1 {
  width: 300px;
  height: 300px;
  background: linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.1) 100%);
  top: -100px;
  right: -50px;
  animation-delay: 0s;
}

.decor-2 {
  width: 200px;
  height: 200px;
  background: linear-gradient(135deg, rgba(135,206,250,0.3) 0%, rgba(135,206,250,0.1) 100%);
  bottom: -80px;
  left: 10%;
  animation-delay: 1s;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 0.3;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.4;
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.logo-container {
  margin-bottom: 20px;
  position: relative;
}

.logo-circle {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(15px);
  border: 3px solid rgba(255, 255, 255, 0.25);
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
  animation: logoFloat 3s infinite ease-in-out;
}

/* 右侧大标题 */
.section-title-right {
  position: absolute;
  top: 20px;
  right: 40px;
  font-size: 48px;
  font-weight: 900;
  color: rgba(255, 255, 255, 0.3);
  letter-spacing: 8px;
  z-index: 2;
}

@keyframes textFloat {
  0%, 100% { transform: translateY(0) rotate(-2deg); }
  50% { transform: translateY(-5px) rotate(-2deg); }
}

.logo-circle::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: linear-gradient(45deg, transparent 45%, rgba(255, 255, 255, 0.1) 50%, transparent 55%);
  animation: logoShimmer 3s infinite linear;
}

@keyframes logoShimmer {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@keyframes logoFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
}

.logo-text {
  /* 原有logo-text隐藏，因为我们使用了新的放大版本 */
  display: none;
}

.welcome-title {
  font-size: 36px;
  margin: 0 0 12px;
  font-weight: 800;
  color: #FFFFFF;
  letter-spacing: 2px;
}

.welcome-subtitle {
  margin: 0 0 28px;
  opacity: 0.95;
  font-size: 16px;
  color: rgba(255, 255, 255, 0.9);
  font-weight: 400;
}

/* 统计数据部分 */
.welcome-stats {
  display: flex;
  gap: 24px;
  margin-top: 8px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: rgba(255, 255, 255, 0.2);
  padding: 16px 28px;
  border-radius: 16px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.stat-number {
  font-size: 28px;
  font-weight: 800;
  margin-bottom: 6px;
  color: #000000;
}

.stat-label {
  font-size: 13px;
  color: #000000;
  opacity: 0.9;
}

.quick-actions {
  display: flex;
  flex-direction: column;
  gap: 16px;
  flex-wrap: wrap;
  justify-content: center;
  margin-top: 20px;
}

.action-btn {
  padding: 14px 36px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 30px;
  border: none;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  min-width: 180px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.action-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
}

/* AI健康助手按钮 - 蓝色渐变 */
.ai-btn {
  background: linear-gradient(135deg, #64b5f6 0%, #1e88e5 100%);
  color: white;
}

.ai-btn:hover {
  background: linear-gradient(135deg, #42a5f5 0%, #1976d2 100%);
}

/* 进入社区按钮 - 粉色渐变 */
.community-btn {
  background: linear-gradient(135deg, #ff80ab 0%, #f48fb1 50%, #ff4081 100%);
  color: white;
}

.community-btn:hover {
  background: linear-gradient(135deg, #ff80ab 0%, #f48fb1 50%, #f06292 100%);
}

.btn-icon {
  font-size: 18px;
}

.btn-text {
  font-size: 16px;
}

/* 功能卡片区 */
.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 30px;
  margin-bottom: 50px;
  margin-top: 40px;
}

/* 放大记录成长和咨询医生卡片 */
.feature-card.growth,
.feature-card.consult {
  transform: scale(1.05);
  z-index: 2;
  box-shadow: 0 12px 35px rgba(0, 0, 0, 0.15);
}

.feature-card {
  background: white;
  border-radius: 24px;
  padding: 0;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
  height: 100%;
  min-height: 300px;
  animation: floatCard 7s ease-in-out infinite;
  will-change: transform, box-shadow;
}

/* 卡片浮动动画 */
@keyframes floatCard {
  0% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
  100% { transform: translateY(0); }
}

/* 为不同卡片设置不同的动画延迟 */
.feature-card:nth-child(1) { animation-delay: 0s; }
.feature-card:nth-child(2) { animation-delay: 0.5s; }
.feature-card:nth-child(3) { animation-delay: 1s; }
.feature-card:nth-child(4) { animation-delay: 1.5s; }
.feature-card:nth-child(5) { animation-delay: 2s; }
.feature-card:nth-child(6) { animation-delay: 2.5s; }

.feature-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 6px;
  background: linear-gradient(to right, #ff69b4, #ff1493);
}

.feature-card:hover {
  transform: translateY(-12px) scale(1.03);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
  animation-play-state: paused;
}

/* 卡片悬停时添加背景渐变 */
.feature-card:hover::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0) 100%);
  pointer-events: none;
}

.growth:hover::before {
  background: linear-gradient(to bottom, #409eff, #2080ff);
}

.consult:hover::before {
  background: linear-gradient(to bottom, #67c23a, #4caf50);
}

.vaccine:hover::before {
  background: linear-gradient(to bottom, #e6a23c, #f0c04e);
}

.nutrition:hover::before {
  background: linear-gradient(to bottom, #909399, #c0c4cc);
}

.selfcheck:hover::before {
  background: linear-gradient(to bottom, #f56c6c, #f78989);
}

.navigation:hover::before {
  background: linear-gradient(to bottom, #4b6cb7, #182848);
}

.card-content {
  padding: 35px 25px;
  text-align: center;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  position: relative;
  z-index: 1;
}

.icon-container {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 25px;
  background: linear-gradient(135deg, rgba(75, 108, 183, 0.1) 0%, rgba(24, 40, 72, 0.1) 100%);
  transition: all 0.4s ease;
  position: relative;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

/* 图标容器发光效果 */
.icon-container::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border-radius: 50%;
  background: radial-gradient(circle, transparent 60%, rgba(75, 108, 183, 0.3) 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.icon-container:hover::after {
  opacity: 1;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0% { transform: scale(1); opacity: 0.5; }
  50% { transform: scale(1.1); opacity: 0.3; }
  100% { transform: scale(1); opacity: 0.5; }
}

.growth .icon-container {
  background: linear-gradient(135deg, rgba(64, 158, 255, 0.1) 0%, rgba(32, 128, 255, 0.1) 100%);
}

.growth .icon-container::after {
  background: radial-gradient(circle, transparent 60%, rgba(64, 158, 255, 0.3) 100%);
}

.consult .icon-container {
  background: linear-gradient(135deg, rgba(103, 194, 58, 0.1) 0%, rgba(76, 175, 80, 0.1) 100%);
}

.consult .icon-container::after {
  background: radial-gradient(circle, transparent 60%, rgba(103, 194, 58, 0.3) 100%);
}

.vaccine .icon-container {
  background: linear-gradient(135deg, rgba(230, 162, 60, 0.1) 0%, rgba(240, 192, 78, 0.1) 100%);
}

.vaccine .icon-container::after {
  background: radial-gradient(circle, transparent 60%, rgba(230, 162, 60, 0.3) 100%);
}

.nutrition .icon-container {
  background: linear-gradient(135deg, rgba(144, 147, 153, 0.1) 0%, rgba(192, 196, 204, 0.1) 100%);
}

.nutrition .icon-container::after {
  background: radial-gradient(circle, transparent 60%, rgba(144, 147, 153, 0.3) 100%);
}

.selfcheck .icon-container {
  background: linear-gradient(135deg, rgba(245, 108, 108, 0.1) 0%, rgba(247, 137, 137, 0.1) 100%);
}

.selfcheck .icon-container::after {
  background: radial-gradient(circle, transparent 60%, rgba(245, 108, 108, 0.3) 100%);
}

.navigation .icon-container {
  background: linear-gradient(135deg, rgba(75, 108, 183, 0.1) 0%, rgba(24, 40, 72, 0.1) 100%);
}

.navigation .icon-container::after {
  background: radial-gradient(circle, transparent 60%, rgba(75, 108, 183, 0.3) 100%);
}

.feature-icon {
  font-size: 48px;
  transition: all 0.4s ease;
  animation: breathe 5s ease-in-out infinite;
  filter: drop-shadow(0 2px 8px rgba(0, 0, 0, 0.15));
}

/* 图标呼吸效果 */
@keyframes breathe {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.1); opacity: 0.8; }
}

.feature-card:hover .feature-icon {
  transform: scale(1.2) rotate(5deg);
  animation-play-state: paused;
}

.growth .feature-icon {
  color: #409eff;
}

.consult .feature-icon {
  color: #67c23a;
}

.vaccine .feature-icon {
  color: #e6a23c;
}

.nutrition .feature-icon {
  color: #909399;
}

.selfcheck .feature-icon {
  color: #f56c6c;
}

.navigation .feature-icon {
  color: #4b6cb7;
}

.card-content h3 {
  margin: 0 0 16px;
  font-size: 24px;
  font-weight: 700;
  color: #2c3e50;
  line-height: 1.3;
  transition: all 0.3s ease;
  position: relative;
  display: inline-block;
}

/* 放大记录成长和咨询医生卡片标题 */
.feature-card.growth .card-content h3,
.feature-card.consult .card-content h3 {
  font-size: 28px;
  font-weight: 800;
}

.card-content h3::after {
  content: '';
  position: absolute;
  bottom: -8px;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 3px;
  background: linear-gradient(to right, #ff69b4, #ff1493);
  transition: width 0.3s ease;
}

.feature-card:hover .card-content h3::after {
  width: 60%;
}

.card-content p {
  margin: 0 0 24px;
  color: #7f8c8d;
  line-height: 1.7;
  font-size: 16px;
  padding: 0 10px;
}

/* 放大记录成长和咨询医生卡片描述 */
.feature-card.growth .card-content p,
.feature-card.consult .card-content p {
  font-size: 18px;
  line-height: 1.8;
}

.card-btn {
  padding: 10px 28px;
  font-size: 16px;
  font-weight: 600;
  color: white;
  transition: all 0.4s ease;
  border-width: 2px;
  position: relative;
  overflow: hidden;
  z-index: 10;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  letter-spacing: 0.8px;
  border-radius: 25px;
  background-clip: padding-box;
  border: none;
  cursor: pointer;
  display: inline-block;
  text-decoration: none;
}

.card-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 0;
  background: currentColor;
  opacity: 0.1;
  transition: height 0.3s ease;
  z-index: -1;
}

.card-btn:hover::before {
  height: 100%;
}

/* 健康小贴士 */
.tips-section {
  background: white;
  border-radius: 20px;
  padding: 35px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
  position: relative;
  overflow: hidden;
}

.section-header {
  text-align: center;
  margin-bottom: 30px;
  position: relative;
}

.section-header h2 {
  margin: 0 0 12px;
  font-size: 28px;
  color: #2c3e50;
  font-weight: 700;
  position: relative;
  display: inline-block;
}

.divider {
  width: 80px;
  height: 4px;
  background: linear-gradient(135deg, #ff69b4 0%, #ff1493 100%);
  border-radius: 2px;
  margin: 0 auto;
}

.tips-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 25px;
}

.tip-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 25px;
  background: #f8f9fa;
  border-radius: 15px;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  cursor: pointer;
}

.tip-card:hover {
  transform: translateY(-5px) scale(1.03);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
  background: #fff;
}

/* 小贴士卡片发光效果 */
.tip-card:hover .tip-icon-container {
  box-shadow: 0 0 20px rgba(255, 105, 180, 0.4);
  transform: scale(1.05);
}

/* 小贴士卡片悬停时的光晕效果 */
.tip-card::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(255, 105, 180, 0.1) 0%, rgba(255, 20, 147, 0.1) 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.tip-card:hover::after {
  opacity: 1;
}

.tip-icon-container {
  width: 70px;
  height: 70px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
  background: linear-gradient(135deg, #4b6cb7 0%, #182848 100%);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

/* 户外活动图标颜色 - 淡蓝色 */
.outdoor .tip-icon-container {
  background: linear-gradient(135deg, #a6d0e2 0%, #69b3d1 100%);
}

/* 充足睡眠图标颜色 - 深蓝色 */
.sleep .tip-icon-container {
  background: linear-gradient(135deg, #4b6cb7 0%, #182848 100%);
}

/* 均匀饮食图标颜色 - 淡绿色 */
.diet .tip-icon-container {
  background: linear-gradient(135deg, #a6d9a6 0%, #69b369 100%);
}

/* 小贴士图标容器的光效 */
.tip-icon-container::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: linear-gradient(45deg, transparent 45%, rgba(255, 255, 255, 0.1) 50%, transparent 55%);
  animation: shimmer 4s infinite linear;
}

@keyframes shimmer {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.tip-icon {
  font-size: 28px;
  color: white;
}

.tip-card h4 {
  margin: 0 0 12px;
  font-size: 20px;
  color: #2c3e50;
  font-weight: 600;
}

.tip-card p {
  margin: 0;
  color: #7f8c8d;
  line-height: 1.6;
  font-size: 14px;
}

.growth .card-btn {
  background: linear-gradient(135deg, #409eff, #2080ff);
  border-color: #409eff;
  color: white;
}

.consult .card-btn {
  background: linear-gradient(135deg, #67c23a, #4caf50);
  border-color: #67c23a;
  color: white;
}

.vaccine .card-btn {
  background: linear-gradient(135deg, #e6a23c, #f0c04e);
  border-color: #e6a23c;
  color: white;
}

.nutrition .card-btn {
  background: linear-gradient(135deg, #909399, #c0c4cc);
  border-color: #909399;
  color: white;
}

.selfcheck .card-btn {
  background: linear-gradient(135deg, #f56c6c, #f78989);
  border-color: #f56c6c;
  color: white;
}

.navigation .card-btn {
  background: linear-gradient(135deg, #4b6cb7, #182848);
  border-color: #4b6cb7;
  color: white;
}

/* 组件样式覆盖 */
:deep(.el-button) {
  padding: 12px 24px;
  font-size: 14px;
  border-radius: 8px;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  z-index: 1;
}

/* 按钮波纹效果 */
:deep(.el-button::after) {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  transform: translate(-50%, -50%);
  transition: width 0.6s, height 0.6s;
  z-index: -1;
}

:deep(.el-button:active::after) {
  width: 300px;
  height: 300px;
}

:deep(.el-button--primary) {
  background: linear-gradient(135deg, #ff69b4 0%, #ff1493 100%);
  border: none;
  box-shadow: 0 4px 15px rgba(255, 105, 180, 0.4);
}

:deep(.el-button--primary:hover) {
  background: linear-gradient(135deg, #ff8fab 0%, #ff3d8a 100%);
  box-shadow: 0 6px 20px rgba(255, 105, 180, 0.5);
}

:deep(.el-button--success) {
  background: linear-gradient(135deg, #ff69b4 0%, #ff1493 100%);
  border: none;
  box-shadow: 0 4px 15px rgba(255, 105, 180, 0.4);
}

:deep(.el-button--success:hover) {
  background: linear-gradient(135deg, #ff8fab 0%, #ff3d8a 100%);
  box-shadow: 0 6px 20px rgba(255, 105, 180, 0.5);
}

:deep(.el-button--warning) {
  background: linear-gradient(135deg, #e6a23c 0%, #f0c04e 100%);
  border: none;
  box-shadow: 0 4px 15px rgba(230, 162, 60, 0.4);
}

:deep(.el-button--warning:hover) {
  background: linear-gradient(135deg, #f6b24c 0%, #f0d05e 100%);
  box-shadow: 0 6px 20px rgba(230, 162, 60, 0.5);
}

:deep(.el-button--info) {
  background: linear-gradient(135deg, #909399 0%, #c0c4cc 100%);
  border: none;
  box-shadow: 0 4px 15px rgba(144, 147, 153, 0.4);
}

:deep(.el-button--info:hover) {
  background: linear-gradient(135deg, #a0a3a9 0%, #d0d4dc 100%);
  box-shadow: 0 6px 20px rgba(144, 147, 153, 0.5);
}

:deep(.el-button--danger) {
  background: linear-gradient(135deg, #f56c6c 0%, #f78989 100%);
  border: none;
  box-shadow: 0 4px 15px rgba(245, 108, 108, 0.4);
}

:deep(.el-button--danger:hover) {
  background: linear-gradient(135deg, #f57c7c 0%, #f79999 100%);
  box-shadow: 0 6px 20px rgba(245, 108, 108, 0.5);
}

:deep(.el-button:hover) {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
}

/* 页面加载动画 */
.home-page {
  animation: fadeIn 0.8s ease-in-out;
  scroll-behavior: smooth;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 平滑滚动 */
* {
  scroll-behavior: smooth;
}

/* 元素进入动画 */
.welcome-section,
.feature-grid,
.tips-section {
  animation: slideInUp 0.6s ease-out;
  opacity: 1;
}

@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 为不同元素设置不同的动画延迟 */
.welcome-section {
  animation-delay: 0.1s;
}

.feature-grid {
  animation-delay: 0.3s;
}

.tips-section {
  animation-delay: 0.5s;
}

/* 按钮悬停时的光效 */
.card-btn:hover {
  box-shadow: 0 0 15px rgba(75, 108, 183, 0.4);
  transform: translateY(-2px);
}

/* 装饰元素的动画 */
.decorative-element {
  animation: float 8s ease-in-out infinite;
}

.decorative-element-1 {
  animation-delay: 0s;
}

.decorative-element-2 {
  animation-delay: 2s;
}

.decorative-element-3 {
  animation-delay: 4s;
}

@keyframes float {
  0%, 100% { transform: translate(0, 0); }
  25% { transform: translate(10px, 10px); }
  50% { transform: translate(0, 20px); }
  75% { transform: translate(-10px, 10px); }
}

/* 响应式设计 */
/* 桌面端 */
@media (max-width: 1200px) {
  .feature-grid {
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 25px;
    margin-top: 30px;
  }
  
  .tips-grid {
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 20px;
  }
}

/* 平板端 */
@media (max-width: 1024px) {
  .home-page {
    padding: 20px;
  }
  
  .welcome-section {
    flex-direction: column;
    text-align: center;
    gap: 30px;
    padding: 35px 25px;
  }
  
  .welcome-title {
    font-size: 32px;
  }
  
  .welcome-subtitle {
    font-size: 18px;
  }
  
  .welcome-stats {
    justify-content: center;
    flex-wrap: wrap;
  }
  
  .stat-item {
    min-width: 100px;
  }
  
  .quick-actions {
    flex-direction: row;
    justify-content: center;
  }
  
  .feature-grid {
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 18px;
  }
  
  .feature-card {
    min-height: 280px;
    padding: 0;
  }
  
  .card-content h3 {
    font-size: 20px;
  }
  
  .tips-section {
    padding: 30px 20px;
  }
  
  .section-header h2 {
    font-size: 26px;
  }
  
  .decorative-element {
    opacity: 0.3;
  }
  
  .decorative-element-1 {
    width: 350px;
    height: 350px;
  }
  
  .decorative-element-2 {
    width: 280px;
    height: 280px;
  }
}

/* 小型平板和大屏幕手机 */
@media (max-width: 768px) {
  .home-page {
    padding: 16px;
  }
  
  .welcome-section {
    margin-bottom: 30px;
    padding: 30px 20px;
  }
  
  .welcome-title {
    font-size: 28px;
  }
  
  .welcome-subtitle {
    font-size: 16px;
  }
  
  .welcome-stats {
    gap: 15px;
  }
  
  .stat-item {
    min-width: 80px;
    padding: 12px 15px;
  }
  
  .stat-number {
    font-size: 20px;
  }
  
  .stat-label {
    font-size: 12px;
  }
  
  .quick-actions {
    flex-direction: column;
    width: 100%;
    gap: 16px;
  }
  
  .action-btn {
    width: 100%;
    padding: 16px 32px;
    min-width: auto;
  }
  
  .feature-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 15px;
    margin-bottom: 30px;
  }
  
  .feature-card {
    min-height: 260px;
    padding: 0;
  }
  
  .card-content {
    padding: 25px 15px;
  }
  
  .icon-container {
    width: 60px;
    height: 60px;
    margin-bottom: 15px;
  }
  
  .feature-icon {
    font-size: 32px;
  }
  
  .card-content h3 {
    font-size: 18px;
    margin-bottom: 12px;
  }
  
  .card-content p {
    font-size: 14px;
    margin-bottom: 18px;
  }
  
  .tips-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 15px;
  }
  
  .tip-card {
    padding: 20px;
  }
  
  .tip-icon-container {
    width: 60px;
    height: 60px;
    margin-bottom: 15px;
  }
  
  .tip-icon {
    font-size: 28px;
  }
  
  .tip-card h4 {
    font-size: 16px;
  }
  
  .tip-card p {
    font-size: 13px;
  }
  
  .decorative-element-1 {
    width: 300px;
    height: 300px;
    top: -120px;
    right: -120px;
  }
  
  .decorative-element-2 {
    width: 250px;
    height: 250px;
    bottom: -80px;
    left: -80px;
  }
}

/* 移动设备 */
@media (max-width: 480px) {
  .home-page {
    padding: 12px;
  }
  
  .welcome-section {
    padding: 25px 15px;
    margin-bottom: 25px;
    border-radius: 16px;
  }
  
  .logo-circle {
    width: 60px;
    height: 60px;
  }
  
  .logo-text {
    font-size: 24px;
  }
  
  .welcome-title {
    font-size: 24px;
    margin-bottom: 10px;
  }
  
  .welcome-subtitle {
    font-size: 14px;
  }
  
  .welcome-stats {
    gap: 10px;
  }
  
  .stat-item {
    min-width: 70px;
    padding: 10px 12px;
  }
  
  .stat-number {
    font-size: 18px;
  }
  
  .stat-label {
    font-size: 11px;
  }
  
  .action-btn {
    padding: 12px 20px;
  }
  
  .btn-text {
    font-size: 14px;
  }
  
  .btn-icon {
    font-size: 16px;
  }
  
  .feature-grid {
    grid-template-columns: 1fr;
    gap: 15px;
    margin-bottom: 25px;
  }
  
  .feature-card {
    padding: 20px;
    min-height: 200px;
  }
  
  .card-content h3 {
    font-size: 18px;
  }
  
  .tips-section {
    padding: 25px 15px;
    border-radius: 16px;
  }
  
  .section-header h2 {
    font-size: 24px;
  }
  
  .divider {
    width: 60px;
    height: 3px;
  }
  
  .tips-grid {
    grid-template-columns: 1fr;
    gap: 15px;
  }
  
  .tip-card {
    padding: 20px 15px;
    border-radius: 12px;
  }
  
  .decorative-element {
    display: none;
  }
  
  .feature-card::before {
    height: 4px;
  }
  
  :deep(.el-button) {
    font-size: 13px;
    padding: 10px 20px;
  }
}
</style>