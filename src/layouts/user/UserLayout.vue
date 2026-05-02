<template>
  <div class="app-container">
    <!-- 顶部导航栏 -->
    <nav class="nav-bar">
      <div class="logo">
        <el-icon :size="32"><Service /></el-icon>
        <span>宝妈分享社区</span>
        <div class="logo-decoration"></div>
      </div>
      
      <!-- 桌面端导航 -->
      <div class="nav-items" v-if="!isMobile">
        <router-link to="/user/home" class="nav-item">
          <el-icon><HomeFilled /></el-icon>
          <span>首页</span>
        </router-link>
        
        <!-- 健康管理组 -->
        <el-dropdown trigger="hover" class="nav-group">
          <div class="nav-item group-title">
            <el-icon><TrendCharts /></el-icon>
            <span>健康管理</span>
            <el-icon class="group-arrow"><ArrowDown /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item>
                <router-link to="/user/growth" class="dropdown-link">
                  <el-icon><TrendCharts /></el-icon>
                  <span>成长记录</span>
                </router-link>
              </el-dropdown-item>
              <el-dropdown-item>
                <router-link to="/user/health" class="dropdown-link">
                  <el-icon><User /></el-icon>
                  <span>健康档案</span>
                </router-link>
              </el-dropdown-item>
              <el-dropdown-item>
                <router-link to="/user/selfcheck" class="dropdown-link">
                  <el-icon><FirstAidKit /></el-icon>
                  <span>自检助手</span>
                </router-link>
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        
        <!-- 学习与测评组 -->
        <el-dropdown trigger="hover" class="nav-group">
          <div class="nav-item group-title">
            <el-icon><Reading /></el-icon>
            <span>学习测评</span>
            <el-icon class="group-arrow"><ArrowDown /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item>
                <router-link to="/user/education" class="dropdown-link">
                  <el-icon><Reading /></el-icon>
                  <span>健康科普</span>
                </router-link>
              </el-dropdown-item>
              <el-dropdown-item>
                <router-link to="/user/assessment" class="dropdown-link">
                  <el-icon><DataAnalysis /></el-icon>
                  <span>心理测评</span>
                </router-link>
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        
        <!-- 服务支持组 -->
        <el-dropdown trigger="hover" class="nav-group">
          <div class="nav-item group-title">
            <el-icon><Service /></el-icon>
            <span>服务支持</span>
            <el-icon class="group-arrow"><ArrowDown /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item>
                <router-link to="/user/community" class="dropdown-link">
                  <el-icon><ChatLineSquare /></el-icon>
                  <span>育儿社区</span>
                </router-link>
              </el-dropdown-item>
              <el-dropdown-item>
                <router-link to="/user/hospitalNav" class="dropdown-link">
                  <el-icon><Location /></el-icon>
                  <span>医院导航</span>
                </router-link>
              </el-dropdown-item>
              <el-dropdown-item>
                <router-link to="/user/agent" class="dropdown-link">
                  <el-icon><ChatLineSquare /></el-icon>
                  <span>智能助手</span>
                </router-link>
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
      
      <!-- 移动端导航按钮 -->
      <div class="mobile-nav-toggle" v-else>
        <el-dropdown>
          <div class="nav-toggle-btn">
            <el-icon><Menu /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item>
                <router-link to="/user/home" class="mobile-dropdown-link">
                  <el-icon><HomeFilled /></el-icon>
                  <span>首页</span>
                </router-link>
              </el-dropdown-item>
              <el-dropdown-item>
                <router-link to="/user/growth" class="mobile-dropdown-link">
                  <el-icon><TrendCharts /></el-icon>
                  <span>成长记录</span>
                </router-link>
              </el-dropdown-item>
              <el-dropdown-item>
                <router-link to="/user/health" class="mobile-dropdown-link">
                  <el-icon><User /></el-icon>
                  <span>健康档案</span>
                </router-link>
              </el-dropdown-item>
              <el-dropdown-item>
                <router-link to="/user/education" class="mobile-dropdown-link">
                  <el-icon><Reading /></el-icon>
                  <span>健康科普</span>
                </router-link>
              </el-dropdown-item>
              <el-dropdown-item>
                <router-link to="/user/assessment" class="mobile-dropdown-link">
                  <el-icon><DataAnalysis /></el-icon>
                  <span>心理测评</span>
                </router-link>
              </el-dropdown-item>

              <el-dropdown-item>
                <router-link to="/user/community" class="mobile-dropdown-link">
                  <el-icon><ChatLineSquare /></el-icon>
                  <span>育儿社区</span>
                </router-link>
              </el-dropdown-item>
              <el-dropdown-item>
                <router-link to="/user/selfcheck" class="mobile-dropdown-link">
                  <el-icon><FirstAidKit /></el-icon>
                  <span>自检助手</span>
                </router-link>
              </el-dropdown-item>
              <el-dropdown-item>
                <router-link to="/user/agent" class="mobile-dropdown-link">
                  <el-icon><ChatLineSquare /></el-icon>
                  <span>智能助手</span>
                </router-link>
              </el-dropdown-item>
              <el-dropdown-item>
                <router-link to="/user/hospitalNav" class="mobile-dropdown-link">
                  <el-icon><Location /></el-icon>
                  <span>医院导航</span>
                </router-link>
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>

      <!-- 用户信息 -->
      <div class="user-section">
        <el-dropdown>
          <div class="user-info">
            <el-avatar :size="36" :src="userInfo.avatar || defaultAvatar" />
            <span class="user-name" :class="{ 'hide-text': isMobile }">{{ userInfo.nickname || userInfo.username }}</span>
            <el-icon><ArrowDown /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="handleProfile">
                <el-icon><UserFilled /></el-icon>
                我的信息
              </el-dropdown-item>
              <el-dropdown-item @click="handleSettings">
                <el-icon><Setting /></el-icon>
                个人设置
              </el-dropdown-item>
              <el-divider style="margin: 4px 0;" />
              <el-dropdown-item @click="handleLogout" class="logout-item">
                <el-icon><SwitchButton /></el-icon>
                退出登录
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </nav>

    <!-- 返回顶部按钮 -->
    <el-backtop target=".app-container" :visibility-height="300" :right="40" :bottom="80" />

    <!-- 主内容区 -->
    <main class="main-content">
      <router-view></router-view>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { 
  HomeFilled, 
  UserFilled, 
  Edit,
  TrendCharts, 
  Service, 
  Monitor, 
  Reading,
  ArrowDown,
  SwitchButton,
  Setting,
  DataAnalysis,
  FirstAidKit,
  ChatLineSquare,
  Location,
  Menu
} from '@element-plus/icons-vue'
import { getCurrentUsername, removeToken } from '@/utils/auth'
import { getUserInfo } from '@/api/user'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()

const defaultAvatar = 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'
const userInfo = ref({
  username: '',
  nickname: '',
  avatar: ''
})

// 判断是否为移动端
const isMobile = computed(() => {
  return window.innerWidth < 768
})

// 处理窗口大小变化
const handleResize = () => {
  // 响应式处理逻辑
}

// 获取用户信息
const fetchUserInfo = async () => {
  try {
    const data = await getUserInfo()
    userInfo.value = data
  } catch (error) {
    console.error('获取用户信息失败:', error)
    // 显示友好的错误提示
    ElMessage.error('获取用户信息失败，请稍后重试')
  }
}

const handleProfile = () => {
  router.push('/user/profile')
}

const handleSettings = () => {
  router.push('/user/settings')
}

const handleLogout = () => {
  removeToken()
  ElMessage.success('退出成功')
  router.push('/login')
}

onMounted(() => {
  fetchUserInfo()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  background: linear-gradient(to bottom, #fff0f5, #ffffff);
}

.nav-bar {
  background: linear-gradient(135deg, #ff69b4 0%, #ff1493 100%);
  backdrop-filter: blur(10px);
  height: 70px;
  padding: 0 32px;
  display: flex;
  align-items: center;
  box-shadow: 0 4px 20px rgba(255, 105, 180, 0.3);
  position: fixed;
  width: 100%;
  top: 0;
  left: 0;
  z-index: 100;
}

.logo {
  display: flex;
  align-items: center;
  font-size: 22px;
  color: #ffffff;
  font-weight: bold;
  position: relative;
}

.logo .el-icon {
  margin-right: 12px;
  color: #ffffff;
}

.logo-decoration {
  position: absolute;
  bottom: -8px;
  left: 0;
  width: 100%;
  height: 3px;
  background: linear-gradient(90deg, rgba(255,255,255,0.8), transparent);
  border-radius: 2px;
}

.nav-items {
  display: flex;
  margin-left: 60px;
  gap: 36px;
}

.nav-item {
  display: flex;
  align-items: center;
  color: rgba(255, 255, 255, 0.9);
  text-decoration: none;
  font-size: 16px;
  padding: 10px 20px;
  border-radius: 25px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}

.nav-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(255, 255, 255, 0.2);
  opacity: 0;
  transform: translateY(100%);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: -1;
}

.nav-item:hover::before {
  transform: translateY(0);
  opacity: 1;
}

.nav-item:hover {
  color: #ffffff;
}

.nav-item .el-icon {
  margin-right: 8px;
  font-size: 20px;
  transition: transform 0.3s ease;
}

.nav-item:hover .el-icon {
  transform: translateY(-2px);
}

.nav-item span {
  font-weight: 500;
}

.nav-item.router-link-active {
  background: rgba(255, 255, 255, 0.25);
  color: white;
  box-shadow: 0 4px 12px rgba(255, 255, 255, 0.2);
}

.nav-item.router-link-active .el-icon {
  transform: scale(1.1);
}

/* 导航分组样式 */
.nav-group {
  position: relative;
}

.group-title {
  cursor: pointer;
}

.group-arrow {
  margin-left: 4px;
  font-size: 12px;
  transition: transform 0.3s;
}

.nav-group:hover .group-arrow {
  transform: rotate(180deg);
}

/* 下拉菜单链接样式 */
.dropdown-link {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  color: inherit;
  text-decoration: none;
  padding: 8px 0;
}

.mobile-dropdown-link {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  color: inherit;
  text-decoration: none;
}

/* 退出登录项样式 */
.logout-item {
  color: #f56c6c;
}

.logout-item:hover {
  background-color: #fef0f0 !important;
  color: #f56c6c !important;
}

/* 移动端导航按钮 */
.mobile-nav-toggle {
  display: none;
}

.nav-toggle-btn {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #f0f7ff;
  border: 1px solid var(--el-color-primary-light-7);
  cursor: pointer;
  transition: all 0.3s;
}

.nav-toggle-btn:hover {
  background: var(--el-color-primary);
  color: white;
  transform: rotate(90deg);
}

/* 用户信息在移动端的隐藏文本 */
.hide-text {
  display: none;
}

.main-content {
  padding-top: 90px;
  max-width: 1200px;
  margin: 0 auto;
  padding-left: 24px;
  padding-right: 24px;
}

.user-section {
  margin-left: auto;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  padding: 6px 16px;
  border-radius: 25px;
  transition: all 0.3s;
  border: 1px solid transparent;
  background-color: rgba(255, 255, 255, 0.2);
}

.user-info:hover {
  background: rgba(255, 255, 255, 0.3);
  border-color: rgba(255, 255, 255, 0.3);
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(255, 255, 255, 0.2);
}

.user-info span {
  color: #ffffff;
  font-size: 15px;
  font-weight: 500;
}

.user-info .el-icon {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
  transition: transform 0.3s;
}

.user-info:hover .el-icon {
  transform: rotate(180deg);
}

:deep(.el-dropdown-menu) {
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  border: 1px solid #ebeef5;
}

:deep(.el-dropdown-menu__item) {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  transition: all 0.3s;
}

:deep(.el-dropdown-menu__item:hover) {
  background-color: #f0f7ff;
  color: var(--el-color-primary);
}

:deep(.el-dropdown-menu__item .el-icon) {
  font-size: 16px;
  min-width: 20px;
}

:deep(.el-avatar) {
  border: 2px solid var(--el-color-primary-light-8);
  transition: transform 0.3s;
}

.user-info:hover :deep(.el-avatar) {
  transform: scale(1.05);
}

/* 返回顶部按钮样式优化 */
:deep(.el-backtop) {
  background-color: #ff69b4;
  border-radius: 50%;
  box-shadow: 0 4px 12px rgba(255, 105, 180, 0.4);
  transition: all 0.3s;
}

:deep(.el-backtop:hover) {
  background-color: #ff1493;
  transform: scale(1.1);
}

/* 响应式适配 */
@media (max-width: 768px) {
  .nav-items {
    display: none;
  }
  
  .mobile-nav-toggle {
    display: block;
  }
  
  .nav-bar {
    padding: 0 16px;
  }
  
  .logo span {
    font-size: 18px;
  }
  
  .main-content {
    padding: 80px 16px 20px;
  }
}

@media (min-width: 769px) and (max-width: 1024px) {
  .nav-items {
    gap: 12px;
    margin-left: 30px;
  }
  
  .nav-item {
    padding: 8px 16px;
    font-size: 14px;
  }
  
  .nav-item .el-icon {
    font-size: 16px;
  }
}
</style> 