<template>
  <div class="register-card-container">
    <el-card class="register-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <h2>用户注册</h2>
          <p class="subtitle">加入我们，开启专业的儿童健康管理之旅</p>
        </div>
      </template> 
      
      <!-- 注册表单 -->
      <el-form 
        ref="registerFormRef"
        :model="registerForm" 
        :rules="registerRules"
        label-width="0px"
        class="register-form"
      >
        <!-- 用户名 -->
        <el-form-item prop="username" class="custom-form-item">
          <div class="input-wrapper">
            <el-input 
              v-model="registerForm.username" 
              type="text" 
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
        
        <!-- 手机号 -->
        <el-form-item prop="phone" class="custom-form-item">
          <div class="input-wrapper">
            <el-input 
              v-model="registerForm.phone" 
              type="tel" 
              placeholder="请输入手机号" 
              maxlength="11"
              class="custom-input"
            >
              <template #prefix>
                <el-icon class="input-icon"><Phone /></el-icon>
              </template>
            </el-input>
          </div>
        </el-form-item>
        
        <!-- 密码 -->
        <el-form-item prop="password" class="custom-form-item">
          <div class="input-wrapper">
            <el-input 
              v-model="registerForm.password" 
              type="password" 
              placeholder="请设置密码" 
              show-password
              class="custom-input"
            >
              <template #prefix>
                <el-icon class="input-icon"><Lock /></el-icon>
              </template>
            </el-input>
          </div>
        </el-form-item>
        
        <!-- 确认密码 -->
        <el-form-item prop="confirmPassword" class="custom-form-item">
          <div class="input-wrapper">
            <el-input 
              v-model="registerForm.confirmPassword" 
              type="password" 
              placeholder="请确认密码" 
              show-password
              class="custom-input"
            >
              <template #prefix>
                <el-icon class="input-icon"><Lock /></el-icon>
              </template>
            </el-input>
          </div>
        </el-form-item>
        
        <!-- 用户协议 -->
        <el-form-item class="agreement-item">
          <div class="remember-me">
            <el-checkbox v-model="registerForm.agree" class="custom-checkbox">
              <span class="checkbox-label">
                我已阅读并同意 <a href="#" class="agreement-link">《用户协议》</a>和<a href="#" class="agreement-link">《隐私政策》</a>
              </span>
            </el-checkbox>
          </div>
        </el-form-item>
        
        <!-- 注册按钮 -->
        <el-form-item>
          <button 
            type="button" 
            @click="handleRegister" 
            class="login-button"
            :disabled="registering"
          >
            <el-icon v-if="!registering" class="button-icon"><CirclePlus /></el-icon>
            <el-icon v-else class="button-icon"><loading /></el-icon>
            {{ registering ? '注册中...' : '注册' }}
          </button>
        </el-form-item>
        
        <!-- 登录链接 -->
        <div class="login-link">
          <span class="text-muted">已有账号？</span>
          <router-link to="/login" class="login-btn">
            <el-icon class="link-icon"><ArrowLeft /></el-icon>
            立即登录
          </router-link>
        </div>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import router from '@/router'
import {
  User, Lock, Phone, CirclePlus, ArrowLeft
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { register } from '@/api/user'

// 表单引用
const registerFormRef = ref()

// 加载状态
const registering = ref(false)

// 注册表单数据
const registerForm = reactive({
  username: '',
  phone: '',
  password: '',
  confirmPassword: '',
  agree: false
})

// 密码强度计算（已移除长度要求）
const passwordStrength = computed(() => {
  const password = registerForm.password
  if (!password) return 0
  
  let strength = 0
  // 包含数字
  if (password.match(/\d/)) strength++
  // 包含小写字母
  if (password.match(/[a-z]/)) strength++
  // 包含大写字母或特殊字符
  if (password.match(/[A-Z]/) || password.match(/[^a-zA-Z0-9]/)) strength++
  
  return strength
})

// 表单验证规则
const registerRules = reactive({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' },
    { pattern: /^[\w\u4e00-\u9fa5]+$/, message: '用户名只能包含字母、数字、下划线和中文', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== registerForm.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  agree: [
    {
      validator: (rule, value, callback) => {
        if (!value) {
          callback(new Error('请阅读并同意用户协议和隐私政策'))
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ]
})

// 处理注册
const handleRegister = () => {
  // 使用卡片表单引用进行验证
  registerFormRef.value.validate(async (valid) => {
    if (valid) {
      // 统一使用registering变量管理加载状态
      registering.value = true
      try {
        // 构建注册数据对象，只传递必要的字段
        const registerData = {
          username: registerForm.username,
          phone: registerForm.phone,
          password: registerForm.password
          // 确认密码和同意协议字段不需要传递给后端
        }
        
        // 调用后端注册API
        const response = await register(registerData)
        
        ElMessage.success('注册成功！')
        
        // 注册成功后跳转到登录页面
        router.push('/login')
      } catch (error) {
        // 优先使用后端返回的错误信息，如果没有则使用默认错误信息
        const errorMessage = error.response?.data?.message || '注册失败，请重试'
        ElMessage.error(errorMessage)
        console.error('注册失败:', error)
      } finally {
        registering.value = false
      }
    } else {
      return false
    }
  })
}
</script>

<style scoped>
/* 卡片容器样式 */
.register-card-container {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background-image: url('@/assets/images/medical_bg.svg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

/* 注册卡片样式 */
.register-card {
  width: 100%;
  max-width: 500px;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  background: white;
}

/* 卡片头部样式 */
.card-header {
  text-align: center;
  padding-bottom: 10px;
}

.card-header h2 {
  font-size: 28px;
  font-weight: 700;
  color: #1f2937;
  margin: 0;
}

.subtitle {
  font-size: 14px;
  color: #6b7280;
  margin: 8px 0 0 0;
}

/* 注册表单样式 */
.register-form {
  width: 100%;
  padding: 20px;
}

/* 自定义表单样式 */
.custom-form-item {
  margin-bottom: 28px !important;
  position: relative;
}

.input-wrapper {
  position: relative;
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
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  z-index: -1;
  animation: pulse-border 1.5s ease-in-out infinite;
}

.custom-input :deep(.el-input__wrapper) {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  padding: 0 16px;
  height: 52px;
  background-color: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  transition: all 0.3s ease;
}

.custom-input :deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.2) !important;
  border-color: #667eea !important;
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

/* 用户协议样式 */
.agreement-item {
  margin-bottom: 30px !important;
}

.remember-me {
  display: flex;
  align-items: flex-start;
}

.custom-checkbox :deep(.el-checkbox__inner) {
  width: 18px;
  height: 18px;
  border-radius: 4px;
  border: 2px solid #d1d5db;
  transition: all 0.3s ease;
  margin-top: 2px;
}

.custom-checkbox :deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-color: #667eea;
}

.checkbox-label {
  font-size: 14px;
  color: #4b5563;
  margin-left: 8px;
  line-height: 1.5;
}

.agreement-link {
  color: #667eea;
  text-decoration: none;
  transition: color 0.3s ease;
}

.agreement-link:hover {
  color: #764ba2;
  text-decoration: underline;
}

/* 登录按钮样式 */
.login-button {
  width: 100%;
  height: 52px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 10px;
  letter-spacing: 1px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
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
  cursor: pointer;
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
  box-shadow: 0 10px 25px rgba(102, 126, 234, 0.4);
  background-position: right center;
}

.login-button:active {
  transform: translateY(0);
}

.login-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.button-icon {
  font-size: 18px;
  transition: transform 0.3s ease;
}

.login-button:hover .button-icon {
  transform: translateX(3px);
}

/* 登录链接样式 */
.login-link {
  margin-top: 30px;
  text-align: center;
}

.login-link .text-muted {
  color: #6b7280;
  font-size: 14px;
  margin-right: 8px;
}

.login-btn {
  font-size: 14px;
  font-weight: 500;
  color: #667eea;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  transition: all 0.3s ease;
  text-decoration: none;
}

.login-btn:hover {
  color: #764ba2;
  transform: translateX(-2px);
}

.link-icon {
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .register-card-container {
    padding: 10px;
  }
  
  .register-card {
    border-radius: 15px;
  }
  
  .card-header h2 {
    font-size: 24px;
  }
  
  .register-form {
    padding: 15px;
  }
  
  .custom-form-item {
    margin-bottom: 20px !important;
  }
  
  .login-button {
    height: 48px;
    font-size: 15px;
  }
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
</style>