<template>
  <div class="community-page">
    <!-- 装饰元素 -->
    <div class="decorative-element decorative-element-1"></div>
    <div class="decorative-element decorative-element-2"></div>
    <div class="decorative-element decorative-element-3"></div>
    
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="logo-container">
          <div class="logo-circle">
            <span class="logo-text">童伴</span>
          </div>
        </div>
        <h1>育儿社区</h1>
        <p class="header-subtitle">分享育儿经验，连接爱心父母</p>
      </div>
      <el-button class="create-post-btn" type="primary" @click="handleCreatePost">
        <el-icon><Plus /></el-icon>发布新帖
      </el-button>
    </div>

    <!-- 帖子类型过滤 -->
    <div class="filter-section">
      <el-radio-group v-model="activeType" @change="handleTypeChange" class="filter-radio-group">
        <el-radio-button class="filter-button" label="all">全部</el-radio-button>
        <el-radio-button class="filter-button" :label="1">经验分享</el-radio-button>
        <el-radio-button class="filter-button" :label="2">提问求助</el-radio-button>
        <el-radio-button class="filter-button" :label="3">热门话题</el-radio-button>
      </el-radio-group>
    </div>

    <!-- 帖子列表 -->
    <div class="post-list" v-loading="loading">
      <el-card v-for="post in postList" :key="post.id" class="post-card">
        <div class="post-header">
          <div class="user-info">
            <el-avatar :size="48" :src="post.userAvatar" class="user-avatar" />
            <div class="user-meta">
              <span class="username">{{ post.username }}</span>
              <span class="post-time">{{ formatDate(post.createTime) }}</span>
            </div>
          </div>
          <el-tag class="post-type-tag" :type="getPostTypeTag(post.postType)">
            {{ postTypeMap[post.postType] }}
          </el-tag>
        </div>

        <div class="post-content" @click="handleViewPost(post)">
          <h3 class="post-title">{{ post.title }}</h3>
          <p class="post-text">{{ post.content }}</p>
        </div>

        <div class="post-footer">
          <div class="post-stats">
            <span class="stat-item">
              <el-icon><View /></el-icon>
              {{ post.viewCount }}
            </span>
            <span class="stat-item">
              <el-icon><ChatRound /></el-icon>
              {{ post.commentCount }}
            </span>
            <span class="stat-item" @click="handleLike(post)">
              <el-icon :class="{ 'liked': post.isLiked }">
                <StarFilled v-if="post.isLiked" />
                <Star v-else />
              </el-icon>
              {{ post.likeCount }}
            </span>
          </div>
        </div>
      </el-card>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :total="total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 发帖对话框 -->
    <el-dialog
        v-model="postDialogVisible"
        title="发布帖子"
        width="600px"
        :close-on-click-modal="false"
        class="post-dialog"
    >
      <el-form
          ref="postFormRef"
          :model="{ title, content, postType }"
          :rules="postRules"
          label-width="80px"
          class="post-form"
      >
        <el-form-item label="标题" prop="title">
          <el-input
              v-model="title"
              placeholder="请输入标题"
              maxlength="100"
              show-word-limit
              clearable
              class="title-input"
          />
        </el-form-item>

        <el-form-item label="类型" prop="postType">
          <el-select
              v-model="postType"
              placeholder="请选择帖子类型"
              style="width: 100%"
              clearable
              class="type-select"
          >
            <el-option
                v-for="(value, key) in postTypeMap"
                :key="key"
                :label="value"
                :value="Number(key)"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="内容" prop="content">
          <el-input
              v-model="content"
              type="textarea"
              :rows="8"
              placeholder="分享您的育儿经验或提问..."
              maxlength="2000"
              show-word-limit
              class="content-textarea"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="postDialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="submitting" @click="submitPost" class="submit-btn">
            发布
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { View, ChatRound, Star, StarFilled } from '@element-plus/icons-vue'
import { getPostList, createPost, likePost, unlikePost } from '@/api/community'
import { useRouter } from 'vue-router'
import dayjs from 'dayjs'

const router = useRouter()

// 帖子类型映射
const postTypeMap = {
  0: '普通帖子',
  1: '经验分享',
  2: '提问求助',
  3: '热门话题'
}

// 列表数据
const loading = ref(false)
const activeType = ref('all')
const postList = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 发帖对话框
const postDialogVisible = ref(false)
const submitting = ref(false)

// 分开定义表单字段
const title = ref('')
const content = ref('')
const postType = ref('')

// 表单校验规则
const postRules = {
  title: [
    { required: true, message: '请输入标题', trigger: 'blur' },
    { max: 100, message: '标题长度不能超过100个字符', trigger: 'blur' }
  ],
  postType: [
    { required: true, message: '请选择帖子类型', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入内容', trigger: 'blur' },
    { max: 2000, message: '内容长度不能超过2000个字符', trigger: 'blur' }
  ]
}

// 获取帖子类型对应的标签类型
const getPostTypeTag = (type) => {
  const tagMap = {
    0: 'info',
    1: 'success',
    2: 'warning',
    3: 'primary'
  }
  return tagMap[type] || 'info'
}

// 格式化日期
const formatDate = (date) => {
  if (!date) return '--'
  console.log('原始日期:', date)
  const formattedDate = dayjs(date).format('YYYY-MM-DD HH:mm:ss')
  console.log('格式化后:', formattedDate)
  return formattedDate
}

// 获取帖子列表
const fetchPostList = async () => {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      size: pageSize.value,
      type: activeType.value === 'all' ? null : activeType.value
    }
    const res = await getPostList(params)
    console.log('帖子列表数据:', res)
    if (res && Array.isArray(res.records)) {
      postList.value = res.records.map(post => ({
        ...post,
        createTime: post.createTime,
        updateTime: post.updateTime
      }))
      total.value = res.total
    }
  } catch (error) {
    console.error('获取帖子列表失败:', error)
    ElMessage.error('获取帖子列表失败')
  } finally {
    loading.value = false
  }
}

// 处理类型切换
const handleTypeChange = () => {
  currentPage.value = 1
  fetchPostList()
}

// 分页处理
const handleSizeChange = (val) => {
  pageSize.value = val
  fetchPostList()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  fetchPostList()
}

// 发帖相关
const postFormRef = ref(null)  // 添加表单引用

const handleCreatePost = () => {
  title.value = ''
  content.value = ''
  postType.value = ''
  postDialogVisible.value = true
}

const submitPost = async () => {
  if (!postFormRef.value) return

  // 表单验证
  await postFormRef.value.validate(async (valid) => {
    if (!valid) {
      ElMessage.warning('请完善表单信息')
      return
    }

    submitting.value = true
    try {
      // 提交时组合数据
      const postData = {
        title: title.value,
        content: content.value,
        postType: postType.value
      }
      const res = await createPost(postData)
      if (res) {
        ElMessage.success('发布成功')
      }
    } catch (error) {
      console.error('发布失败:', error)
      ElMessage.error('发布失败')
    } finally {
      // 无论成功失败，都执行以下操作
      submitting.value = false
      // 关闭对话框
      postDialogVisible.value = false
      // 重置表单数据
      title.value = ''
      content.value = ''
      postType.value = ''
      // 刷新列表
      await fetchPostList()
    }
  })
}

// 查看帖子详情
const handleViewPost = (post) => {
  router.push(`/user/community/post/${post.id}`)
}

// 点赞/取消点赞
const handleLike = async (post) => {
  try {
    if (post.isLiked) {
      await unlikePost(post.id)
      post.likeCount--
    } else {
      await likePost(post.id)
      post.likeCount++
    }
    post.isLiked = !post.isLiked
  } catch (error) {
    console.error('操作失败:', error)
    ElMessage.error('操作失败')
  }
}

onMounted(() => {
  fetchPostList()
})
</script>

<style scoped>
/* 全局样式 */
.community-page {
  padding: 24px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e6e9f0 100%);
  min-height: calc(100vh - 60px);
  position: relative;
  overflow: hidden;
}

/* 装饰元素 */
.decorative-element {
  position: absolute;
  border-radius: 50%;
  z-index: 0;
  opacity: 0.5;
}

.decorative-element-1 {
  width: 300px;
  height: 300px;
  background: linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%);
  top: -150px;
  right: -100px;
  animation: float 15s ease-in-out infinite;
}

.decorative-element-2 {
  width: 200px;
  height: 200px;
  background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
  bottom: -100px;
  left: -50px;
  animation: float 18s ease-in-out infinite 2s;
}

.decorative-element-3 {
  width: 150px;
  height: 150px;
  background: linear-gradient(135deg, #d299c2 0%, #fef9d7 100%);
  top: 50%;
  right: -75px;
  animation: float 20s ease-in-out infinite 4s;
}

/* 页面头部 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  padding: 24px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
  position: relative;
  z-index: 1;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.logo-container {
  display: flex;
  align-items: center;
}

.logo-circle {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(135deg, #9c27b0 0%, #673ab7 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 16px rgba(156, 39, 176, 0.3);
}

.logo-text {
  color: white;
  font-size: 24px;
  font-weight: bold;
}

.page-header h1 {
  margin: 0;
  font-size: 32px;
  color: #303133;
  font-weight: 700;
}

.header-subtitle {
  margin: 0;
  color: #606266;
  font-size: 16px;
}

.create-post-btn {
  padding: 12px 24px;
  font-size: 16px;
  border-radius: 25px;
  background: linear-gradient(135deg, #9c27b0 0%, #673ab7 100%);
  color: white;
  border: none;
  transition: all 0.3s ease;
  animation: pulse 2s infinite;
  overflow: hidden;
  position: relative;
}

.create-post-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(156, 39, 176, 0.4);
  animation: none;
}

.create-post-btn::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.5);
  transform: translate(-50%, -50%);
  transition: width 0.6s, height 0.6s;
}

.create-post-btn:active::after {
  width: 300px;
  height: 300px;
}

/* 按钮波纹效果 */
.ripple-btn {
  position: relative;
  overflow: hidden;
}

.ripple-btn .ripple {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.7);
  transform: scale(0);
  animation: ripple 0.6s linear;
}

/* 过滤部分 */
.filter-section {
  margin-bottom: 24px;
  position: relative;
  z-index: 1;
}

.filter-radio-group {
  background: white;
  padding: 8px;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  display: inline-flex;
}

.filter-button {
  font-size: 14px;
  padding: 8px 16px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

/* 帖子列表 */
.post-list {
  margin-top: 24px;
  position: relative;
  z-index: 1;
}

.post-card {
  margin-bottom: 24px;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  border: none;
  background: #f0fdf4;
  animation: fadeInUp 0.6s ease-out;
  position: relative;
}

.post-card:hover {
  animation: cardHover 0.3s ease forwards;
}

/* 为卡片添加渐变边框效果 */
.post-card::before {
  content: '';
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  z-index: -1;
  border-radius: 18px;
  background: linear-gradient(45deg, #bbf7d0, #86efac, #bbf7d0);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.post-card:hover::before {
  opacity: 1;
}

/* 延迟执行不同卡片的动画，创造流畅的视觉效果 */
.post-card:nth-child(1) { animation-delay: 0s; }
.post-card:nth-child(2) { animation-delay: 0.1s; }
.post-card:nth-child(3) { animation-delay: 0.2s; }
.post-card:nth-child(4) { animation-delay: 0.3s; }
.post-card:nth-child(5) { animation-delay: 0.4s; }

.post-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.12);
}

.post-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding: 0 2px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  border: 3px solid #f0f0f0;
  transition: all 0.3s ease;
}

.user-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.username {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.post-time {
  font-size: 12px;
  color: #909399;
}

.post-type-tag {
  font-size: 12px;
  padding: 4px 12px;
  border-radius: 12px;
  font-weight: 500;
}

/* 帖子内容 */
.post-content {
  cursor: pointer;
  padding: 0 2px;
}

.post-title {
  margin: 0 0 12px;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  line-height: 1.4;
  transition: color 0.3s ease;
}

.post-content:hover .post-title {
  color: #9c27b0;
}

.post-text {
  margin: 0;
  color: #606266;
  line-height: 1.7;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
  font-size: 15px;
}

/* 帖子底部 */
.post-footer {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  color: #909399;
  font-size: 14px;
}

.post-stats {
  display: flex;
  gap: 24px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
  padding: 6px 12px;
  border-radius: 16px;
  position: relative;
  overflow: hidden;
  background: #f8f9fa;
}

.stat-item:hover {
  background-color: #e9ecef;
  color: #9c27b0;
  transform: translateY(-1px) scale(1.05);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.stat-item:active {
  transform: translateY(0);
}

/* 点赞按钮特殊效果 */
.stat-item.liked {
  animation: likeAnimation 0.5s ease;
}

/* 评论按钮效果 */
.stat-item:nth-child(2):hover .el-icon-chat-round {
  transform: scale(1.2);
  transition: transform 0.2s ease;
}

.liked {
  color: #16a34a;
  font-weight: 600;
}

/* 分页 */
.pagination-container {
  margin-top: 32px;
  display: flex;
  justify-content: center;
  position: relative;
  z-index: 1;
}

/* 发帖对话框 */
:deep(.post-dialog .el-dialog__header) {
  background: linear-gradient(135deg, #9c27b0 0%, #673ab7 100%);
  color: white;
  padding: 20px 24px;
  border-radius: 16px 16px 0 0;
}

:deep(.post-dialog .el-dialog__title) {
  color: white;
  font-size: 20px;
  font-weight: 600;
}

:deep(.post-dialog .el-dialog__close) {
  color: white;
}

:deep(.post-dialog .el-dialog__close:hover) {
  color: #e0e0e0;
}

:deep(.post-dialog .el-dialog__body) {
  padding: 24px;
  background: white;
}

.post-form {
  max-width: 100%;
}

.title-input {
  border-radius: 8px;
  font-size: 16px;
  transition: all 0.3s ease;
}

.title-input:focus {
  border-color: #9c27b0;
  box-shadow: 0 0 0 2px rgba(156, 39, 176, 0.2);
}

.type-select {
  border-radius: 8px;
  font-size: 15px;
  transition: all 0.3s ease;
}

.type-select:focus {
  border-color: #9c27b0;
  box-shadow: 0 0 0 2px rgba(156, 39, 176, 0.2);
}

.content-textarea {
  border-radius: 8px;
  font-size: 15px;
  transition: all 0.3s ease;
  resize: vertical;
  min-height: 150px;
}

.content-textarea:focus {
  border-color: #9c27b0;
  box-shadow: 0 0 0 2px rgba(156, 39, 176, 0.2);
}

:deep(.post-dialog .el-dialog__footer) {
  padding: 16px 24px 24px;
  background: white;
  border-top: 1px solid #f0f0f0;
  border-radius: 0 0 16px 16px;
}

.submit-btn {
  padding: 10px 24px;
  border-radius: 8px;
  background: linear-gradient(135deg, #9c27b0 0%, #673ab7 100%);
  border: none;
  transition: all 0.3s ease;
}

.submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(156, 39, 176, 0.4);
}

/* 动画效果 */
@keyframes float {
  0% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-20px) rotate(10deg);
  }
  100% {
    transform: translateY(0) rotate(0deg);
  }
}

/* 卡片悬停动画 */
@keyframes cardHover {
  0% {
    transform: translateY(0) scale(1);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  }
  100% {
    transform: translateY(-4px) scale(1.01);
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
  }
}

/* 点赞动画 */
@keyframes likeAnimation {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.3);
  }
  100% {
    transform: scale(1);
  }
}

/* 按钮波纹效果 */
@keyframes ripple {
  0% {
    transform: scale(0);
    opacity: 1;
  }
  100% {
    transform: scale(4);
    opacity: 0;
  }
}

/* 呼吸效果 */
@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(156, 39, 176, 0.4);
  }
  70% {
    box-shadow: 0 0 0 15px rgba(156, 39, 176, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(156, 39, 176, 0);
  }
}

/* 平滑滚动效果 */
@keyframes fadeInUp {
  0% {
    opacity: 0;
    transform: translateY(30px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 修改Element Plus默认样式 */
:deep(.el-pagination.is-background .el-pager li:not(.disabled):hover) {
  color: #9c27b0;
}

:deep(.el-pagination.is-background .el-pager li.is-active) {
  background-color: #86efac;
  color: #16a34a;
}

:deep(.el-radio-button__inner:hover) {
  color: #16a34a;
}

:deep(.el-pagination.is-background .el-pager li:not(.disabled):hover) {
  color: #16a34a;
}

:deep(.el-radio-button__orig-radio:checked + .el-radio-button__inner) {
  background-color: #86efac;
  border-color: #86efac;
  color: #16a34a;
}

:deep(.el-radio-button__orig-radio:checked + .el-radio-button__inner:hover) {
  background-color: #6ee7b7;
  border-color: #6ee7b7;
}

/* 响应式设计 */
/* 平板设备 (1024px 及以下) */
@media (max-width: 1024px) {
  .community-page {
    padding: 20px 16px;
  }
  
  .page-header {
    padding: 20px;
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .header-content {
    flex-wrap: wrap;
  }
  
  .page-header h1 {
    font-size: 28px;
  }
  
  .logo-circle {
    width: 50px;
    height: 50px;
  }
  
  .logo-text {
    font-size: 20px;
  }
  
  .create-post-btn {
    width: 100%;
    justify-content: center;
  }
  
  .filter-radio-group {
    width: 100%;
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .filter-button {
    margin-bottom: 4px;
  }
  
  .post-card {
    margin-bottom: 20px;
  }
  
  .post-title {
    font-size: 18px;
  }
  
  .post-stats {
    gap: 16px;
  }
}

/* 小平板和大屏手机 (768px 及以下) */
@media (max-width: 768px) {
  .community-page {
    padding: 16px 12px;
  }
  
  .page-header {
    padding: 16px;
    margin-bottom: 24px;
  }
  
  .page-header h1 {
    font-size: 24px;
  }
  
  .header-subtitle {
    font-size: 14px;
  }
  
  .logo-circle {
    width: 45px;
    height: 45px;
  }
  
  .logo-text {
    font-size: 18px;
  }
  
  .decorative-element-1 {
    width: 200px;
    height: 200px;
    top: -100px;
    right: -60px;
  }
  
  .decorative-element-2 {
    width: 150px;
    height: 150px;
    bottom: -70px;
    left: -30px;
  }
  
  .decorative-element-3 {
    width: 120px;
    height: 120px;
  }
  
  .post-card {
    margin-bottom: 16px;
  }
  
  .post-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .post-title {
    font-size: 17px;
  }
  
  .post-text {
    font-size: 14px;
  }
  
  .post-stats {
    gap: 12px;
  }
  
  .stat-item {
    padding: 4px 8px;
    font-size: 13px;
  }
  
  .post-dialog {
    width: 90% !important;
    margin: 0 auto;
  }
}

/* 手机设备 (480px 及以下) */
@media (max-width: 480px) {
  .community-page {
    padding: 12px 8px;
    background: #f5f7fa;
  }
  
  /* 隐藏装饰元素，减少移动设备性能消耗 */
  .decorative-element {
    display: none;
  }
  
  .page-header {
    padding: 16px 12px;
    margin-bottom: 20px;
    border-radius: 12px;
  }
  
  .header-content {
    gap: 12px;
  }
  
  .page-header h1 {
    font-size: 22px;
  }
  
  .logo-circle {
    width: 40px;
    height: 40px;
    box-shadow: 0 3px 12px rgba(156, 39, 176, 0.3);
  }
  
  .logo-text {
    font-size: 16px;
  }
  
  .header-subtitle {
    font-size: 13px;
    display: none;
  }
  
  .filter-radio-group {
    padding: 6px;
    border-radius: 10px;
  }
  
  .filter-button {
    padding: 6px 12px;
    font-size: 13px;
  }
  
  .post-card {
    border-radius: 12px;
    margin-bottom: 16px;
  }
  
  .user-info {
    gap: 10px;
  }
  
  .user-avatar {
    border-width: 2px;
    width: 40px !important;
    height: 40px !important;
  }
  
  .username {
    font-size: 15px;
  }
  
  .post-time {
    font-size: 11px;
  }
  
  .post-type-tag {
    padding: 3px 10px;
    font-size: 11px;
  }
  
  .post-title {
    font-size: 16px;
    line-height: 1.3;
  }
  
  .post-text {
    font-size: 13px;
    line-height: 1.6;
  }
  
  .post-footer {
    margin-top: 16px;
    padding-top: 12px;
  }
  
  .post-stats {
    gap: 8px;
  }
  
  .stat-item {
    padding: 4px 6px;
    font-size: 12px;
    gap: 4px;
  }
  
  .pagination-container {
    margin-top: 24px;
  }
  
  /* 简化分页组件在移动端的显示 */
  :deep(.el-pagination .el-pager li) {
    min-width: 28px;
    height: 28px;
    line-height: 28px;
    font-size: 13px;
    margin: 0 2px;
  }
  
  :deep(.post-dialog .el-dialog__header) {
    padding: 16px 20px;
  }
  
  :deep(.post-dialog .el-dialog__title) {
    font-size: 18px;
  }
  
  :deep(.post-dialog .el-dialog__body) {
    padding: 16px 20px;
  }
  
  .title-input,
  .type-select,
  .content-textarea {
    font-size: 14px;
  }
  
  .content-textarea {
    min-height: 120px;
  }
}

/* 超小屏幕设备 (360px 及以下) */
@media (max-width: 360px) {
  .page-header h1 {
    font-size: 20px;
  }
  
  .post-title {
    font-size: 15px;
  }
  
  .filter-radio-group {
    overflow-x: auto;
    white-space: nowrap;
    -webkit-overflow-scrolling: touch;
  }
  
  .filter-radio-group::-webkit-scrollbar {
    height: 2px;
  }
}
</style> 