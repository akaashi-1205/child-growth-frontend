<template>
  <div class="login-container">
    <!-- 装饰元素 -->
    <div class="decorative-element decorative-element-1"></div>
    <div class="decorative-element decorative-element-2"></div>
    <div class="decorative-element decorative-element-3"></div>
    <div class="decorative-element decorative-element-4"></div>
    <div class="decorative-element decorative-element-5"></div>
    
    <div class="login-box">
      <!-- 左侧品牌展示 -->
      <div class="login-left">
        <div class="login-left-content">
          <div class="logo-container">
            <div class="logo-circle">
              <span class="logo-text">智护</span>
            </div>
          </div>
          <h1 class="system-name">宝妈分享社区</h1>
          <p class="system-slogan" style="color: #ff69b4;">关爱宝贝健康，分享育儿经验</p>
          <div class="feature-icons">
            <div class="feature-icon-item">
              <div class="icon-circle"><span class="icon-text">🏥</span></div>
              <span style="color: #ff69b4;">健康监测</span>
            </div>
            <div class="feature-icon-item">
              <div class="icon-circle"><span class="icon-text">📊</span></div>
              <span style="color: #ff69b4;">成长记录</span>
            </div>
            <div class="feature-icon-item">
              <div class="icon-circle"><span class="icon-text">🤖</span></div>
              <span style="color: #ff69b4;">AI健康助手</span>
            </div>
          </div>
          <div class="decoration-image">
            <el-image src="https://cdn.pixabay.com/photo/2016/03/26/13/09/cup-of-coffee-1280537_1280.jpg" fit="contain" />
          </div>
        </div>
      </div>
      <!-- 右侧登录表单 -->
      <div class="login-right">
        <div class="login-form-container">
          <div class="form-header">
            <h2 class="form-title">欢迎回来</h2>
            <p class="form-subtitle">请登录您的账号继续使用</p>
          </div>
          <el-form 
            ref="loginForm" 
            :model="form" 
            :rules="rules" 
            class="login-form"
            @keyup.enter="handleLogin"
          >
            <el-form-item class="role-select form-animate-enter">
              <el-radio-group v-model="form.role" size="large">
                <el-radio-button label="user">
                  <el-icon class="role-icon"><UserFilled /></el-icon>
                  <span>普通用户</span>
                </el-radio-button>
                <el-radio-button label="expert">
                  <el-icon class="role-icon"><Service /></el-icon>
                  <span>专家用户</span>
                </el-radio-button>
                <el-radio-button label="admin">
                  <el-icon class="role-icon"><Monitor /></el-icon>
                  <span>管理员</span>
                </el-radio-button>
              </el-radio-group>
            </el-form-item>
            <el-form-item prop="username" class="custom-form-item form-animate-enter form-animate-delay-1">
              <div class="input-wrapper">
                <el-input 
                  v-model="form.username"
                  placeholder="请输入用户名"
                  clearable
                  class="custom-input"
                >
                  <template #prefix>
                    <el-icon class="input-icon"><User /></el-icon>
                  </template>
                </el-input>
              </div>
            </el-form-item>
            <el-form-item prop="password" class="custom-form-item form-animate-enter form-animate-delay-2">
              <div class="input-wrapper">
                <el-input 
                  v-model="form.password"
                  type="password"
                  placeholder="请输入密码"
                  show-password
                  class="custom-input"
                >
                  <template #prefix>
                    <el-icon class="input-icon"><Lock /></el-icon>
                  </template>
                </el-input>
              </div>
            </el-form-item>
            <div class="remember-forgot form-animate-enter form-animate-delay-3">
              <div class="remember-me">
                <el-checkbox v-model="form.remember" class="custom-checkbox">
                  <template #default>
                    <span class="checkbox-label">记住我</span>
                  </template>
                </el-checkbox>
              </div>
              <el-link type="primary" :underline="false" class="forgot-password">
                <el-icon class="link-icon"><QuestionFilled /></el-icon>
                忘记密码？
              </el-link>
            </div>
            <el-form-item class="form-animate-enter form-animate-delay-4">
              <el-button type="primary" class="login-button" :loading="loading" @click="handleLogin">
                <el-icon v-if="!loading" class="button-icon"><ArrowRight /></el-icon>
                <span>登录</span>
              </el-button>
            </el-form-item>
            <div class="register-link text-center form-animate-enter form-animate-delay-5">
                <span class="text-muted">还没有账号？</span>
                <router-link to="/register" class="register-btn">
                  <el-icon class="link-icon"><CirclePlus /></el-icon>
                  立即注册
                </router-link>
              </div>
          </el-form>
        </div>
      </div>
    </div>


  </div>
</template>

<script setup>
import { ref } from 'vue'
import { User, Lock, UserFilled, Service, Monitor, ArrowRight, QuestionFilled, CirclePlus } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { userLogin, expertLogin, register } from '@/api/user'
import { adminLogin } from '@/api/admin'
import { setToken, parseToken, isLoggedIn } from '@/utils/auth'
import router from '@/router'

const loginForm = ref(null)
const form = ref({
  username: '',
  password: '',
  remember: false,
  role: 'user' // 默认选择普通用户
})

const loading = ref(false)

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '长度在 6 到 20 个字符', trigger: 'blur' }
  ]
}

const handleLogin = async () => {
  if (!loginForm.value) return
  
  try {
    const valid = await loginForm.value.validate()
    if (valid) {
      loading.value = true
      
      // 根据选择的角色使用对应的登录API
      let loginApi
      switch (form.value.role) {
        case 'expert':
          loginApi = expertLogin
          break
        case 'admin':
          loginApi = adminLogin
          break
        default:
          loginApi = userLogin
      }
      
      // 调用对应的登录API
      const res = await loginApi({
        username: form.value.username,
        password: form.value.password
      })
      
      // 打印原始token
      console.log('登录成功，获取到的token:', res.token)
      
      // 保存token
      setToken(res.token)
      
      // 解析token内容
      const tokenInfo = parseToken(res.token)
      console.log('token解析结果:', tokenInfo)
      
      // 根据token中的用户类型设置角色
      const userType = tokenInfo?.userType || form.value.role
      localStorage.setItem('userRole', userType)
      console.log('设置用户角色:', userType)
      
      // 验证登录状态是否正确设置
      const loggedIn = isLoggedIn()
      console.log('登录状态验证:', loggedIn)
      
      ElMessage.success('登录成功')
      
      // 如果记住密码，保存用户名
      if (form.value.remember) {
        localStorage.setItem('rememberedUsername', form.value.username)
      } else {
        localStorage.removeItem('rememberedUsername')
      }
      
      // 根据用户类型跳转
      console.log('用户类型:', userType)
      
      try {
        if (userType === 'admin') {
          console.log('准备跳转到管理后台')
          router.push('/admin/dashboard')
        } else if (userType === 'expert') {
          console.log('准备跳转到专家工作台')
          router.push('/expert/consultation')
        } else {
          console.log('准备跳转到用户首页')
          router.push('/user/home')
        }
        console.log('路由跳转完成')
      } catch (error) {
        console.error('路由跳转失败:', error)
      }
    }
  } catch (error) {
    console.error('登录失败:', error)
    if (error.response) {
      ElMessage.error('登录失败: ' + (error.response.data.message || '用户名或密码错误'))
    } else {
      ElMessage.error('登录失败: ' + error.message)
    }
  } finally {
    loading.value = false
  }
}

// 初始化时，如果有记住的用户名则填充
if (localStorage.getItem('rememberedUsername')) {
  form.value.username = localStorage.getItem('rememberedUsername')
  form.value.remember = true
}


</script>

<style scoped>
.login-container {
  width: 100%;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-image: url('@/assets/images/medical_bg.svg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  padding: 20px;
  margin: 0;
  position: fixed;
  top: 0;
  left: 0;
  overflow: hidden;
  will-change: transform;
  -webkit-font-smoothing: antialiased;
  box-sizing: border-box;
}

/* 装饰元素样式 */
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
  background: rgba(255, 105, 180, 0.4);
  top: -100px;
  right: -100px;
  animation-delay: 0s;
}

.decorative-element-2 {
  width: 250px;
  height: 250px;
  background: rgba(255, 182, 193, 0.4);
  bottom: -100px;
  left: -100px;
  animation-delay: 2s;
}

.decorative-element-3 {
  width: 200px;
  height: 200px;
  background: rgba(255, 150, 170, 0.3);
  top: 50%;
  left: 10%;
  transform: translateY(-50%);
  animation-delay: 4s;
}

.decorative-element-4 {
  width: 180px;
  height: 180px;
  background: rgba(255, 120, 160, 0.3);
  bottom: 20%;
  right: 15%;
  animation-delay: 6s;
}

.decorative-element-5 {
  width: 150px;
  height: 150px;
  background: rgba(255, 180, 200, 0.4);
  top: 30%;
  right: 30%;
  animation-delay: 8s;
}

/* 左侧品牌展示区域优化 */
.logo-container {
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
}

.logo-circle {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #fff 0%, #f5f5f5 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
  animation: pulse 2s ease-in-out infinite;
}

.logo-text {
  font-size: 24px;
  font-weight: bold;
  background: linear-gradient(135deg, #ff69b4 0%, #ff1493 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.system-slogan {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 30px;
  opacity: 0;
  animation: slideUp 0.5s ease-out forwards;
  animation-delay: 0.5s;
}

.feature-icons {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 30px;
  opacity: 0;
  animation: slideUp 0.5s ease-out forwards;
  animation-delay: 0.7s;
}

.feature-icon-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.icon-circle {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.icon-text {
  font-size: 18px;
}

.feature-icon-item span {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
}

/* 背景已更改为静态图片 */

/* 装饰元素浮动动画 */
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

/* Logo脉冲动画 */
@keyframes pulse {
  0% {
    transform: scale(1);
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
  }
  50% {
    transform: scale(1.05);
    box-shadow: 0 15px 30px rgba(0, 0, 0, 0.15);
  }
  100% {
    transform: scale(1);
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
  }
}

.login-box {
  width: 100%;
  max-width: 900px;
  height: auto;
  max-height: 90vh;
  min-height: 550px;
  background: white;
  border-radius: 20px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  display: flex;
  overflow: hidden;
  animation: fadeIn 0.5s ease-out;
  will-change: transform, opacity;
  transform: translateZ(0);
}

.login-left {
  flex: 1;
  background: linear-gradient(135deg, #fff0f5 0%, #ffc0cb 50%, #ffb6c1 100%);
  padding: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ff69b4;
  position: relative;
}

.login-left-content {
  text-align: center;
  z-index: 1;
}

.welcome-text {
  font-size: 24px;
  margin-bottom: 10px;
  opacity: 0;
  animation: slideUp 0.5s ease-out forwards;
  animation-delay: 0.2s;
}

.system-name {
  font-size: 32px;
  margin-bottom: 30px;
  opacity: 0;
  animation: slideUp 0.5s ease-out forwards;
  animation-delay: 0.4s;
}

.decoration-image {
  width: 200px;
  height: 200px;
  margin: 0 auto;
  opacity: 0;
  animation: slideUp 0.5s ease-out forwards;
  animation-delay: 0.6s;
  will-change: transform, opacity;
}

.decoration-image :deep(img) {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.login-right {
  flex: 1;
  padding: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  position: relative;
  overflow: hidden;
}

/* 右侧装饰元素 */
.login-right::before {
  content: '';
  position: absolute;
  top: -50px;
  right: -50px;
  width: 200px;
  height: 200px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  opacity: 0.05;
  filter: blur(40px);
}

.login-right::after {
  content: '';
  position: absolute;
  bottom: -50px;
  left: -50px;
  width: 150px;
  height: 150px;
  border-radius: 50%;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  opacity: 0.05;
  filter: blur(30px);
}

.login-form-container {
  width: 100%;
  max-width: 380px;
  padding: 10px;
  z-index: 1;
}

.form-header {
  text-align: center;
  margin-bottom: 40px;
}

.form-title {
  font-size: 24px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 8px;
  position: relative;
  display: inline-block;
}

.form-title::after {
  content: '';
  position: absolute;
  bottom: -10px;
  left: 50%;
  transform: translateX(-50%);
  width: 40px;
  height: 3px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 3px;
}

.form-subtitle {
  font-size: 14px;
  color: #6b7280;
  margin-top: 15px;
  margin-bottom: 25px;
}

.login-form {
    width: 100%;
  }
  
  /* 表单元素进入动画 */
  .form-animate-enter {
    animation: slideUp 0.5s ease-out;
  }
  
  .form-animate-delay-1 {
    animation-delay: 0.1s;
  }
  
  .form-animate-delay-2 {
    animation-delay: 0.2s;
  }
  
  .form-animate-delay-3 {
    animation-delay: 0.3s;
  }
  
  .form-animate-delay-4 {
    animation-delay: 0.4s;
  }
  
  .form-animate-delay-5 {
    animation-delay: 0.5s;
  }

/* 自定义表单样式 */
.custom-form-item {
  margin-bottom: 20px !important;
  position: relative;
}

.input-wrapper {
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.input-wrapper:focus-within {
  transform: translateY(-2px);
}

.input-wrapper:focus-within::before {
  content: '';
  position: absolute;
  top: -3px;
  left: -3px;
  right: -3px;
  bottom: -3px;
  background: linear-gradient(135deg, #ff69b4 0%, #ff1493 100%);
  border-radius: 12px;
  z-index: -1;
  animation: pulse-border 1.5s ease-in-out infinite;
}

.custom-input :deep(.el-input__wrapper) {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  padding: 0 16px;
  height: 45px;
  background-color: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.custom-input :deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 2px rgba(255, 105, 180, 0.2) !important;
  border-color: #ff69b4 !important;
}

.custom-input :deep(.el-input__wrapper:hover) {
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
  border-color: #d1d5db;
}

.custom-input :deep(.el-input__inner) {
  height: 52px;
  line-height: 52px;
  font-size: 15px;
  color: #1f2937;
}

.input-icon {
  font-size: 20px;
  color: #9ca3af;
  transition: color 0.3s ease;
}

.custom-input:focus-within .input-icon {
  color: #667eea;
}

.login-form :deep(.el-form-item__error) {
  position: absolute;
  top: 100%;
  left: 0;
  padding-top: 4px;
  font-size: 13px;
  color: #ef4444;
  animation: shake 0.5s ease-in-out;
}

/* 角色选择样式 */
.role-select {
  margin-bottom: 30px;
  display: flex;
  justify-content: center;
}

.role-select :deep(.el-radio-group) {
  width: 100%;
  display: flex;
  gap: 15px;
  background: #f9fafb;
  padding: 8px;
  border-radius: 10px;
}

.role-select :deep(.el-radio-button) {
  flex: 1;
  border: none;
  background: transparent;
}

.role-select :deep(.el-radio-button__inner) {
  width: 100%;
  height: 42px;
  border: 2px solid transparent;
  background: transparent;
  border-radius: 8px;
  font-size: 14px;
  color: #6b7280;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.role-select :deep(.el-radio-button__original-radio:checked + .el-radio-button__inner) {
  background: #ffffff;
  border-color: #ff69b4;
  color: #ff69b4;
  box-shadow: 0 4px 12px rgba(255, 105, 180, 0.2);
}

.role-select :deep(.el-radio-button:hover .el-radio-button__inner:not(.is-active)) {
  border-color: #e5e7eb;
  color: #4b5563;
}

.role-icon {
  font-size: 16px;
}

/* 记住我和忘记密码样式 */
.remember-forgot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: -10px 0 30px;
}

.remember-me {
  display: flex;
  align-items: center;
}

.custom-checkbox :deep(.el-checkbox__inner) {
  width: 18px;
  height: 18px;
  border-radius: 4px;
  border: 2px solid #d1d5db;
  transition: all 0.3s ease;
}

.custom-checkbox :deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-color: #667eea;
}

.checkbox-label {
  font-size: 14px;
  color: #4b5563;
  margin-left: 8px;
}

.forgot-password, .register-btn {
  font-size: 14px;
  font-weight: 500;
  color: #ff69b4;
  display: flex;
  align-items: center;
  gap: 4px;
  transition: all 0.3s ease;
}

.forgot-password:hover, .register-btn:hover {
  color: #ff1493;
  transform: translateX(2px);
}

.link-icon {
  font-size: 14px;
}

/* 登录按钮样式 */
.login-button {
  width: 100%;
  height: 45px;
  font-size: 15px;
  font-weight: 600;
  border-radius: 8px;
  letter-spacing: 1px;
  background: linear-gradient(135deg, #ff69b4 0%, #ff1493 100%);
  background-size: 200% auto;
  border: none;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.login-button::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: all 0.5s ease;
}

.login-button:hover::before {
  left: 100%;
}

.login-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(255, 105, 180, 0.4);
  background-position: right center;
}

.login-button:active {
  transform: translateY(0);
}

.button-icon {
  font-size: 18px;
  transition: transform 0.3s ease;
}

.login-button:hover .button-icon {
  transform: translateX(3px);
}

/* 注册链接样式 */
.register-link {
  margin-top: 30px;
}

.register-link .text-muted {
  color: #6b7280;
  font-size: 14px;
  margin-right: 8px;
}

/* 动画效果 */
@keyframes pulse-border {
  0% {
    opacity: 0.6;
    transform: scale(1);
  }
  50% {
    opacity: 0.3;
    transform: scale(1.03);
  }
  100% {
    opacity: 0.6;
    transform: scale(1);
  }
}

@keyframes shake {
  0%, 100% {
    transform: translateX(0);
  }
  20%, 60% {
    transform: translateX(-5px);
  }
  40%, 80% {
    transform: translateX(5px);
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

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-box {
    flex-direction: column;
    height: auto;
    width: 100%;
    max-width: 500px;
  }

  .login-left {
    padding: 30px;
  }

  .login-right {
    padding: 30px;
  }

  .decoration-image {
    width: 200px;
    height: 200px;
  }
}

@media (max-width: 480px) {
  .login-container {
    padding: 10px;
  }
  
  .login-box {
    height: auto;
    min-height: 90vh;
  }
  
  .login-left,
  .login-right {
    padding: 20px;
  }
  
  .login-form-container {
    padding: 0 10px;
  }
  
  .role-select :deep(.el-radio-group) {
    flex-direction: column;
    gap: 8px;
  }
  
  .role-select :deep(.el-radio-button) {
    width: 100%;
  }
  
  .remember-forgot {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .login-button {
    height: 48px;
    font-size: 15px;
  }
  
  .system-name {
    font-size: 24px;
  }
  
  .decoration-image {
    width: 150px;
    height: 150px;
  }
}


</style> 