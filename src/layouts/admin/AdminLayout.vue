<template>
  <el-container class="admin-layout">
    <!-- 侧边栏 -->
    <el-aside width="240px" class="sidebar-wrapper">
      <div class="logo-container">
        <el-icon :size="36" class="logo-icon"><Monitor /></el-icon>
        <span class="logo-text">智护童行</span>
      </div>
      <el-menu
        :default-active="activeMenu"
        class="admin-menu"
        router
        background-color="#2c3e50"
        text-color="#ecf0f1"
        active-text-color="#3498db"
        :collapse-transition="true"
      >
        <el-menu-item index="/admin/dashboard" class="menu-item">
          <el-icon class="menu-icon"><DataLine /></el-icon>
          <template #title>
            <span class="menu-text">数据统计</span>
          </template>
        </el-menu-item>
        
        <el-sub-menu index="user" class="menu-item sub-menu-item">
          <template #title>
            <el-icon class="menu-icon"><User /></el-icon>
            <span class="menu-text">用户管理</span>
          </template>
          <el-menu-item index="/admin/users" class="sub-menu-child">用户列表</el-menu-item>
          <el-menu-item index="/admin/experts" class="sub-menu-child">专家管理</el-menu-item>
        </el-sub-menu>

        <el-menu-item index="/admin/science" class="menu-item">
          <el-icon class="menu-icon"><Reading /></el-icon>
          <template #title>
            <span class="menu-text">科普管理</span>
          </template>
        </el-menu-item>
      </el-menu>
    </el-aside>
    
    <!-- 主内容区 -->
    <el-container>
      <el-header>
        <div class="header-content">
          <div class="breadcrumb">
            <el-breadcrumb>
              <el-breadcrumb-item>首页</el-breadcrumb-item>
              <el-breadcrumb-item>{{ currentRoute }}</el-breadcrumb-item>
            </el-breadcrumb>
          </div>
          <div class="user-info">
            <el-dropdown>
              <span class="user-dropdown">
                <el-avatar :size="32" :src="adminInfo.avatar" />
                <span>{{ adminInfo.username }}</span>
                <el-icon><ArrowDown /></el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </el-header>
      <el-main>
        <router-view></router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { 
  Monitor,
  DataLine,
  User,
  ArrowDown,
  Reading
} from '@element-plus/icons-vue'
import { removeToken } from '@/utils/auth'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()

// 当前激活的菜单
const activeMenu = computed(() => route.path)

// 当前路由名称
const currentRoute = computed(() => route.meta.title || '')

// 管理员信息
const adminInfo = ref({
  username: 'Admin',
  avatar: ''
})

// 退出登录
const handleLogout = () => {
  removeToken()
  ElMessage.success('退出成功')
  router.push('/login')
}
</script>

<style scoped>
.admin-layout {
  height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.sidebar-wrapper {
  background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
  color: #ecf0f1;
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  overflow: hidden;
}

/* Logo样式 */
.logo-container {
  height: 70px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  background-color: rgba(44, 62, 80, 0.95);
}

.logo-icon {
  color: #3498db;
  transition: transform 0.3s ease;
}

.logo-container:hover .logo-icon {
  transform: rotate(180deg);
}

.logo-text {
  margin-left: 12px;
  font-size: 20px;
  font-weight: 600;
  background: linear-gradient(to right, #3498db, #2ecc71);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* 菜单样式 */
.admin-menu {
  border-right: none;
  background-color: transparent;
  padding: 10px 0;
}

/* 菜单项样式 */
.menu-item {
  position: relative;
  transition: all 0.3s ease;
  margin: 4px 8px;
  border-radius: 6px;
  overflow: hidden;
}

.menu-item:hover {
  background-color: rgba(52, 152, 219, 0.2);
}

.menu-item.is-active {
  background-color: rgba(52, 152, 219, 0.3);
  box-shadow: 0 2px 8px rgba(52, 152, 219, 0.4);
}

.menu-item.is-active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  width: 4px;
  background: linear-gradient(to bottom, #3498db, #2ecc71);
}

/* 图标样式 */
.menu-icon {
  font-size: 18px;
  transition: all 0.3s ease;
}

.menu-item:hover .menu-icon {
  color: #3498db;
  transform: scale(1.1);
}

/* 文字样式 */
.menu-text {
  font-size: 15px;
  font-weight: 500;
  transition: color 0.3s ease;
}

/* 子菜单样式 */
.sub-menu-item {
  margin-bottom: 8px;
}

.sub-menu-child {
  padding-left: 40px !important;
  margin: 2px 0;
  font-size: 14px;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.sub-menu-child:hover {
  background-color: rgba(52, 152, 219, 0.2);
  padding-left: 45px !important;
}

.sub-menu-child.is-active {
  background-color: rgba(52, 152, 219, 0.25);
  color: #3498db;
}

/* 展开动画 */
.el-menu--collapse-transition {
  transition: all 0.3s ease-in-out;
}

.el-sub-menu__title:hover {
  background-color: rgba(52, 152, 219, 0.2) !important;
}

/* 头部样式 */
.el-header {
  background-color: #fff;
  border-bottom: 1px solid #e6e6e6;
  padding: 0 20px;
}

.header-content {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.user-dropdown {
  display: flex;
  align-items: center;
  cursor: pointer;
  transition: all 0.3s ease;
  padding: 5px 10px;
  border-radius: 6px;
}

.user-dropdown:hover {
  background-color: #f5f5f5;
}

.user-dropdown span {
  margin: 0 8px;
}

.el-main {
  background-color: #f0f2f5;
  padding: 20px;
}

/* 滚动条样式优化 */
.sidebar-wrapper ::-webkit-scrollbar {
  width: 6px;
}

.sidebar-wrapper ::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
}

.sidebar-wrapper ::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 3px;
}

.sidebar-wrapper ::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.5);
}
</style> 