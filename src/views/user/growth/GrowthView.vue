<template>
  <div class="growth-container">
    <!-- 儿童选择器 - 美化版导航栏 -->
    <div class="selector-card">
      <el-card class="children-selector modern-nav">
        <div class="selector-header">
          <div class="selector-title">
            <el-icon class="nav-icon"><User /></el-icon>
            <span class="nav-label">儿童管理</span>
          </div>
          
          <div class="selector-actions">
            <el-select
              v-model="currentChildId"
              placeholder="请选择儿童"
              @change="handleChildChange"
              class="child-selector"
              :popper-append-to-body="false"
              :loading="isLoading"
              :disabled="isLoading || children.length === 0"
              popper-class="custom-popper"
              autocomplete="off"
              aria-label="选择儿童"
            >
              <template #prefix>
                <el-icon class="el-input__icon">
                  <Avatar v-if="!isLoading" />
                  <Loading v-else :class="'is-spinning'" />
                </el-icon>
              </template>
              <template #empty>
                <div class="empty-option">暂无儿童信息</div>
              </template>
              <el-option
                v-for="child in children"
                :key="child.id"
                :label="child.name"
                :value="child.id"
                class="custom-option"
                :aria-label="`选择儿童 ${child.name}`"
              >
                <div class="child-option">
                  <el-avatar :src="child.avatar" :size="36" class="option-avatar" />
                  <div class="option-content">
                    <span class="child-name">{{ child.name }}</span>
                  </div>
                </div>
              </el-option>
            </el-select>
            
            <el-button 
              type="primary" 
              :icon="Plus" 
              @click="handleAddRecord"
              class="add-record-btn"
              :disabled="isLoading || !currentChildId"
              :loading="isLoading"
              aria-label="添加成长记录"
              title="添加成长记录"
            >
              <span>添加记录</span>
            </el-button>
          </div>
        </div>
      </el-card>
    </div>

    <template v-if="currentChildId">
      <!-- 成长数据卡片 -->
      <div class="data-cards">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-card class="metric-card">
              <template #header>
                <div class="card-header">
                  <span>身高</span>
                  <el-tag type="success" size="small">标准</el-tag>
                </div>
              </template>
              <div class="metric-value">
                <span class="number">{{ currentGrowth.height }}</span>
                <span class="unit">cm</span>
              </div>
              <div class="metric-change">
                <span class="label">较上次</span>
                <span :class="['value', changes.height >= 0 ? 'positive' : 'negative']">
                  {{ changes.height >= 0 ? '+' : '' }}{{ changes.height }}cm
                </span>
              </div>
            </el-card>
          </el-col>
          <el-col :span="8">
            <el-card class="metric-card">
              <template #header>
                <div class="card-header">
                  <span>体重</span>
                  <el-tag type="success" size="small">标准</el-tag>
                </div>
              </template>
              <div class="metric-value">
                <span class="number">{{ currentGrowth.weight }}</span>
                <span class="unit">kg</span>
              </div>
              <div class="metric-change">
                <span class="label">较上次</span>
                <span :class="['value', changes.weight >= 0 ? 'positive' : 'negative']">
                  {{ changes.weight >= 0 ? '+' : '' }}{{ changes.weight }}kg
                </span>
              </div>
            </el-card>
          </el-col>
          <el-col :span="8">
            <el-card class="metric-card">
              <template #header>
                <div class="card-header">
                  <span>BMI</span>
                  <el-tag type="warning" size="small">偏低</el-tag>
                </div>
              </template>
              <div class="metric-value">
                <span class="number">{{ currentGrowth.bmi }}</span>
              </div>
              <div class="metric-change">
                <span class="label">较上次</span>
                <span :class="['value', changes.bmi >= 0 ? 'positive' : 'negative']">
                  {{ changes.bmi >= 0 ? '+' : '' }}{{ changes.bmi }}
                </span>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <!-- 成长曲线 -->
      <el-card class="growth-chart">
        <template #header>
          <div class="card-header">
            <span>成长曲线</span>
            <el-radio-group v-model="chartType" size="small">
              <el-radio-button label="height">身高曲线</el-radio-button>
              <el-radio-button label="weight">体重曲线</el-radio-button>
              <el-radio-button label="bmi">BMI曲线</el-radio-button>
            </el-radio-group>
          </div>
        </template>
        <div class="chart-container">
          <div id="growthChart" style="width: 100%; height: 100%;"></div>
        </div>
      </el-card>

      <!-- 历史记录 -->
      <el-card class="history-records">
        <template #header>
          <div class="card-header">
            <span>历史记录</span>
          </div>
        </template>
        <el-table :data="growthRecords" stripe style="width: 100%">
          <el-table-column prop="date" label="记录日期" width="120" />
          <el-table-column prop="height" label="身高(cm)" width="100" />
          <el-table-column prop="weight" label="体重(kg)" width="100" />
          <el-table-column prop="bmi" label="BMI" width="80" />
          <el-table-column prop="evaluation" label="评估" />
          <el-table-column label="操作" width="150">
            <template #default="scope">
              <el-button-group>
                <el-button 
                  type="primary" 
                  text 
                  @click="handleEdit(scope.row)"
                >
                  编辑
                </el-button>
                <el-button 
                  type="danger" 
                  text 
                  @click="handleDelete(scope.row)"
                >
                  删除
                </el-button>
              </el-button-group>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </template>

    <!-- 未选择儿童时的提示 -->
    <el-empty v-else description="请先选择儿童" />

    <!-- 添加记录对话框 -->
    <el-dialog
      v-model="addRecordDialogVisible"
      title="添加成长记录"
      width="400px"
      class="neumorphic-dialog"
      :show-close="false"
      :close-on-click-modal="false"
    >
      <el-form :model="recordForm" label-width="80px" class="neumorphic-form">
        <el-form-item label="日期">
          <el-date-picker
            v-model="recordForm.date"
            type="date"
            placeholder="选择日期"
            class="neumorphic-input w-full"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="身高">
          <el-input
            v-model="recordForm.height"
            class="neumorphic-input w-full"
            placeholder="请输入身高(cm)"
            type="number"
            step="0.1"
          >
            <template #append>cm</template>
          </el-input>
        </el-form-item>
        <el-form-item label="体重">
          <el-input
            v-model="recordForm.weight"
            class="neumorphic-input w-full"
            placeholder="请输入体重(kg)"
            type="number"
            step="0.1"
          >
            <template #append>kg</template>
          </el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button 
            @click="addRecordDialogVisible = false"
            class="neumorphic-button cancel-button"
          >
            取消
          </el-button>
          <el-button 
            type="primary" 
            @click="handleSaveRecord"
            class="confirm-button"
          >
            保存
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch, onUnmounted, nextTick } from 'vue'
import { Plus, Avatar, Loading } from '@element-plus/icons-vue'
import { getChildList } from '@/api/child'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getToken, isLoggedIn } from '@/utils/auth'
import { get, post } from '@/utils/request'
import * as echarts from 'echarts'

// 儿童列表
const children = ref([])
const currentChildId = ref(null)
const loading = ref(false)
const isLoading = ref(false)

// 获取儿童列表
const fetchChildren = async () => {
  try {
    // 检查登录状态
    if (!isLoggedIn()) {
      ElMessage.warning('用户未登录或登录已过期，请重新登录')
      return
    }

    loading.value = true
    console.log('开始获取儿童列表，Token:', getToken())
    
    const res = await getChildList()
    console.log('获取儿童列表响应:', res)
    
    children.value = res.map(child => ({
      id: child.id,
      name: child.name,
      avatar: child.avatar || 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'
    }))
    
    // 如果有儿童，默认选中第一个并获取其生长记录
    if (children.value.length > 0 && !currentChildId.value) {
      currentChildId.value = children.value[0].id
      await getGrowthRecords(children.value[0].id)
    }
  } catch (error) {
    console.error('获取儿童列表失败:', error)
    console.error('错误详情:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    })
    
    if (error.response?.status === 401) {
      ElMessage.error('登录已过期，请重新登录')
    } else if (error.response?.data?.message) {
      ElMessage.error(error.response.data.message)
    } else {
      ElMessage.error('获取儿童列表失败，请稍后重试')
    }
  } finally {
    loading.value = false
  }
}

// 图表类型
const chartType = ref('height')

// 当前成长数据
const currentGrowth = reactive({
  height: 0,
  weight: 0,
  bmi: 0
})

// 成长记录列表
const growthRecords = ref([])

// 添加记录对话框
const addRecordDialogVisible = ref(false)
const recordForm = reactive({
  date: new Date(),
  height: '',
  weight: ''
})

// 在 script setup 顶部添加响应式变量
const currentEditId = ref(null)
const isEditing = ref(false)

// 获取生长记录
const getGrowthRecords = async (childId) => {
  try {
    console.log('开始获取生长记录，childId:', childId)
    const res = await get(`/user/growthRecord/childinfo?childId=${childId}`)
    console.log('后端返回的原始数据:', res)
    
    // 直接使用后端返回的已排序数据
    growthRecords.value = res
    console.log('设置到 growthRecords 的数据:', growthRecords.value)
    
    // 更新当前生长数据（取第一条记录，即最新记录）
    if (growthRecords.value.length > 0) {
      const latest = growthRecords.value[0]
      console.log('取出的最新记录 (index 0):', latest)
      currentGrowth.height = latest.height
      currentGrowth.weight = latest.weight
      currentGrowth.bmi = latest.bmi
      console.log('更新后的当前生长数据:', { ...currentGrowth })
    }
  } catch (error) {
    console.error('获取生长记录失败:', error)
    ElMessage.error('获取生长记录失败')
  }
}

// 处理儿童切换
const handleChildChange = async (childId) => {
  isLoading.value = true
  currentChildId.value = childId
  if (childId) {
    await getGrowthRecords(childId)
    setTimeout(() => {
      isLoading.value = false
    }, 300)
  } else {
    isLoading.value = false
  }
}

// 处理添加记录
const handleAddRecord = () => {
  if (!currentChildId.value) {
    ElMessage.warning('请先选择儿童')
    return
  }
  // 重置表单
  recordForm.date = new Date()
  recordForm.height = ''
  recordForm.weight = ''
  // 重置编辑状态
  isEditing.value = false
  currentEditId.value = null
  // 打开对话框
  addRecordDialogVisible.value = true
}

// 处理编辑
const handleEdit = (row) => {
  // 设置表单数据
  recordForm.date = row.date
  recordForm.height = row.height
  recordForm.weight = row.weight
  currentEditId.value = row.id
  // 打开对话框
  addRecordDialogVisible.value = true
  isEditing.value = true
}

// 处理删除
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除这条记录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    // 修改删除接口的调用
    await post(`/user/growthRecord/del/${row.id}`)
    ElMessage.success('删除成功')
    // 刷新记录列表
    await getGrowthRecords(currentChildId.value)
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败，请稍后重试')
    }
  }
}

// 修改保存记录方法
const handleSaveRecord = async () => {
  try {
    // 表单验证
    if (!recordForm.date || !recordForm.height || !recordForm.weight) {
      ElMessage.warning('请填写完整的记录信息')
      return
    }

    // 构造请求数据
    const data = {
      childId: currentChildId.value,
      height: recordForm.height,
      weight: recordForm.weight,
      recordTime: recordForm.date
    }

    if (isEditing.value) {
      // 编辑模式，添加id字段
      data.id = currentEditId.value
      await post('/user/growthRecord/update', data)
      ElMessage.success('更新记录成功')
    } else {
      // 添加模式
      await post('/user/growthRecord/add', data)
      ElMessage.success('添加记录成功')
    }
    
    // 关闭对话框
    addRecordDialogVisible.value = false
    // 重置编辑状态
    isEditing.value = false
    currentEditId.value = null
    // 刷新记录列表
    await getGrowthRecords(currentChildId.value)
  } catch (error) {
    console.error(isEditing.value ? '更新记录失败:' : '添加记录失败:', error)
    ElMessage.error(isEditing.value ? '更新记录失败，请稍后重试' : '添加记录失败，请稍后重试')
  }
}

// 计算变化值
const changes = computed(() => {
  if (growthRecords.value.length < 2) {
    return {
      height: 0,
      weight: 0,
      bmi: 0
    }
  }
  
  // 直接使用前两条记录计算变化值
  const latest = growthRecords.value[0]
  const previous = growthRecords.value[1]
  
  return {
    height: +(latest.height - previous.height).toFixed(1),
    weight: +(latest.weight - previous.weight).toFixed(1),
    bmi: +(latest.bmi - previous.bmi).toFixed(1)
  }
})

// 图表实例
let chartInstance = null

// 更新图表数据
const updateChart = () => {
  if (!chartInstance || growthRecords.value.length === 0) {
    return
  }
    // 对记录按日期进行排序
  const sortedRecords = [...growthRecords.value].sort((a, b) => {
    const dateA = new Date(a.date)
    const dateB = new Date(b.date)
    return dateA - dateB
  })
  
  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: function(params) {
        const data = params[0]
        const record = sortedRecords[data.dataIndex]
        const date = new Date(record.date)
        return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日<br/>${data.seriesName}: ${data.value}${
          chartType.value === 'height' ? 'cm' : 
          chartType.value === 'weight' ? 'kg' : ''
        }`
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: sortedRecords.map(record => {
        const date = new Date(record.date)
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
      }),
      boundaryGap: false,
      axisLabel: {
        show: true,
        formatter: function(value) {
          const date = new Date(value)
          // 只显示月/日，年份在tooltip中显示
          return `${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`
        },
        interval: 'auto',  // 自动计算间隔
        rotate: 0,         // 不旋转
        align: 'center',
        margin: 8,
        fontSize: 12
      },
      axisTick: {
        show: true,
        alignWithLabel: true
      },
      axisLine: {
        show: true
      }
    },
    yAxis: {
      type: 'value',
      name: chartType.value === 'height' ? '身高(cm)' : 
            chartType.value === 'weight' ? '体重(kg)' : 'BMI',
      nameTextStyle: {
        padding: [0, 0, 0, 40]
      },
      axisLabel: {
        formatter: '{value}'
      }
    },
    series: [
      {
        name: chartType.value === 'height' ? '身高' : 
              chartType.value === 'weight' ? '体重' : 'BMI',
        type: 'line',
        data: sortedRecords.map(record => {
          switch (chartType.value) {
            case 'height':
              return record.height
            case 'weight':
              return record.weight
            case 'bmi':
              return record.bmi
          }
        }),
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        lineStyle: {
          width: 3,
          color: '#409EFF'
        },
        itemStyle: {
          color: '#409EFF'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: 'rgba(64, 158, 255, 0.3)'
            },
            {
              offset: 1,
              color: 'rgba(64, 158, 255, 0.1)'
            }
          ])
        }
      }
    ]
  }
  
  chartInstance.setOption(option, true)
}

// 初始化图表
const initChart = () => {
  console.log('开始初始化图表')
  const chartDom = document.getElementById('growthChart')
  if (!chartDom) {
    console.log('未找到图表DOM元素')
    return
  }
  
  // 销毁已存在的实例
  if (chartInstance) {
    console.log('销毁已存在的图表实例')
    chartInstance.dispose()
  }
  
  console.log('创建新的图表实例')
  chartInstance = echarts.init(chartDom)
  chartInstance.showLoading()
  
  if (growthRecords.value.length > 0) {
    console.log('有生长记录，更新图表')
    updateChart()
    chartInstance.hideLoading()
  } else {
    console.log('没有生长记录，保持加载状态')
  }
}

// 监听数据变化
watch([growthRecords, chartType], () => {
  console.log('数据或图表类型发生变化，准备更新图表')
  if (chartInstance) {
    if (growthRecords.value.length > 0) {
      updateChart()
      chartInstance.hideLoading()
    } else {
      chartInstance.showLoading()
    }
  } else {
    // 如果图表实例不存在但有数据，则初始化图表
    if (growthRecords.value.length > 0) {
      console.log('检测到数据但图表未初始化，开始初始化')
      nextTick(() => {
        initChart()
      })
    }
  }
}, { deep: true })

// 监听窗口大小变化
const handleResize = () => {
  if (chartInstance) {
    console.log('窗口大小变化，重置图表大小')
    chartInstance.resize()
  }
}

onMounted(() => {
  fetchChildren()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.growth-container {
  padding: 24px;
}

.selector-card {
  margin-bottom: 24px;
}

/* 现代化导航栏样式 */
  .children-selector.modern-nav {
    background: linear-gradient(135deg, #8795e8 0%, #b084cc 100%);
  border: none;
  color: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 
    0 10px 30px rgba(0, 0, 0, 0.15),
    0 4px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  position: relative;
  isolation: isolate;
}

.children-selector.modern-nav::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.1) 0%, transparent 100%);
  pointer-events: none;
  z-index: -1;
}

.children-selector.modern-nav:hover {
  box-shadow: 
    0 15px 35px rgba(0, 0, 0, 0.2),
    0 6px 16px rgba(0, 0, 0, 0.12);
  transform: translateY(-2px);
}

.selector-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 24px;
  flex-wrap: wrap;
  gap: 16px;
}

.selector-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-icon {
  font-size: 20px;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
}

.nav-label {
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.selector-actions {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

/* 美化下拉选择器 */
.child-selector {
  width: 220px;
  background: rgba(255, 255, 255, 0.15) !important;
  border: 2px solid rgba(255, 255, 255, 0.2) !important;
  border-radius: 12px !important;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.child-selector:hover {
  background: rgba(255, 255, 255, 0.2) !important;
  border-color: rgba(255, 255, 255, 0.3) !important;
  transform: translateY(-1px);
}

:deep(.child-selector .el-select__wrapper) {
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  color: white !important;
}

:deep(.child-selector .el-input__inner) {
  color: white !important;
  font-size: 14px;
  font-weight: 500;
  background: transparent !important;
  padding: 10px 16px !important;
  height: 44px !important;
}

:deep(.child-selector .el-input__inner::placeholder) {
  color: rgba(255, 255, 255, 0.7) !important;
}

:deep(.child-selector .el-select__arrow) {
  color: white !important;
  transition: transform 0.3s ease;
}

:deep(.child-selector:hover .el-select__arrow) {
  transform: translateY(2px);
}

/* 自定义选项样式 */
:deep(.custom-option) {
  transition: all 0.2s ease;
  border-radius: 8px;
  margin: 2px 8px;
  padding: 8px;
}

:deep(.custom-option:hover) {
  background: rgba(102, 126, 234, 0.1) !important;
  transform: translateX(4px);
}

.child-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 0;
}

.option-avatar {
  transition: transform 0.3s ease;
  border: 2px solid rgba(255, 255, 255, 0.8);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

:deep(.custom-option:hover .option-avatar) {
  transform: scale(1.1);
}

.child-name {
    font-weight: 600;
    font-size: 15px;
    color: #333;
  }
  
  /* 自定义下拉框样式 */
  :deep(.custom-popper) {
    border-radius: 12px !important;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15) !important;
    border: none !important;
    overflow: hidden !important;
  }
  
  :deep(.custom-popper .el-popper__arrow) {
    display: none !important;
  }
  
  /* 空状态样式 */
  .empty-option {
    text-align: center;
    padding: 20px;
    color: #909399;
    font-size: 14px;
  }
  
  /* 加载状态优化 */
  :deep(.child-selector.is-loading .el-input__icon.is-spinning) {
    color: white;
  }
  
  /* 禁用状态样式 */
  :deep(.child-selector.is-disabled .el-input__wrapper) {
    opacity: 0.7;
  }
  
  /* 无障碍优化 */
  :focus-visible {
    outline: 2px solid rgba(255, 255, 255, 0.5);
    outline-offset: 2px;
    border-radius: 4px;
  }
  
  /* 高对比度模式支持 */
  @media (prefers-contrast: high) {
    .children-selector.modern-nav {
      border: 2px solid currentColor;
    }
    
    .child-selector {
      border: 2px solid currentColor !important;
    }
  }
  
  /* 减少动画模式支持 */
  @media (prefers-reduced-motion: reduce) {
    * {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }

/* 美化添加记录按钮 */
.add-record-btn {
  background: linear-gradient(135deg, #98e698 0%, #81c784 100%);
  border: none;
  border-radius: 12px;
  padding: 10px 20px;
  font-weight: 600;
  font-size: 14px;
  color: #2e7d32;
  box-shadow: 
    0 4px 12px rgba(102, 187, 106, 0.4),
    0 2px 4px rgba(102, 187, 106, 0.3);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .growth-container {
    padding: 10px;
  }

  .selector-header {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }

  .selector-title {
    justify-content: center;
  }

  .selector-actions {
    flex-direction: column;
    gap: 12px;
  }

  .child-selector {
    width: 100%;
  }

  .add-record-btn {
    width: 100%;
    justify-content: center;
  }

  .chart-container {
    height: 300px;
    padding: 15px;
  }

  .el-row {
    margin-left: 0 !important;
    margin-right: 0 !important;
  }

  .el-col {
    padding-left: 0 !important;
    padding-right: 0 !important;
    margin-bottom: 16px;
  }

  /* 调整圆角和间距 */
  .children-selector.modern-nav {
    border-radius: 12px;
  }

  .metric-card,
  .growth-chart,
  .history-records {
    border-radius: 12px;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
  }

  .metric-card::before {
    border-radius: 14px;
  }

  /* 调整字体大小 */
  .metric-value .number {
    font-size: 28px;
  }

  .metric-value .unit {
    font-size: 16px;
  }

  /* 优化表格在平板上的显示 */
  :deep(.history-records .el-table__header-wrapper th),
  :deep(.history-records .el-table__body-wrapper td) {
    padding: 12px 8px;
    font-size: 14px;
  }

  /* 调整按钮大小 */
  :deep(.history-records .el-button) {
    padding: 4px 8px;
    font-size: 11px;
  }

  /* 图表切换按钮调整 */
  :deep(.growth-chart .el-radio-button__inner) {
    padding: 4px 12px;
    font-size: 12px;
  }
}

@media (max-width: 480px) {
  .growth-container {
    padding: 8px;
  }

  /* 进一步减少图表高度 */
  .chart-container {
    height: 250px;
    padding: 10px;
  }

  /* 更小的字体 */
  .metric-value .number {
    font-size: 24px;
  }

  .metric-value .unit {
    font-size: 14px;
  }

  /* 调整卡片样式 */
  .metric-card {
    border-radius: 10px;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.06);
  }

  .metric-card::before {
    border-radius: 12px;
    /* 移动设备上降低发光效果的复杂度 - 浅色系 */
    background: linear-gradient(135deg, #8795e8, #b084cc);
    animation: none;
  }

  /* 简化悬停效果，适应触摸设备 */
  .metric-card:active {
    transform: scale(0.98);
  }

  /* 表格在手机上的优化 */
  :deep(.history-records .el-table__header-wrapper th),
  :deep(.history-records .el-table__body-wrapper td) {
    padding: 8px 4px;
    font-size: 12px;
  }

  /* 按钮进一步缩小 */
  :deep(.history-records .el-button) {
    padding: 2px 6px;
    font-size: 10px;
  }

  /* 图表切换按钮进一步调整 */
  :deep(.growth-chart .el-radio-button__inner) {
    padding: 3px 8px;
    font-size: 11px;
  }

  /* 调整卡片头部样式 */
  .card-header {
    padding: 12px 16px;
  }

  .card-header span {
    font-size: 14px;
  }
}

/* 为触摸设备优化交互 */
@media (hover: none) and (pointer: coarse) {
  /* 触摸设备上移除悬停效果，改为激活状态效果 */
  .metric-card:active,
  .growth-chart:active,
  .history-records:active {
    transform: scale(0.98);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.1);
  }

  /* 触摸设备上的按钮效果 */
  :deep(.history-records .el-button:active) {
    transform: scale(0.95);
  }

  /* 优化下拉选择器在移动设备上的显示 */
  :deep(.child-selector .el-input__wrapper) {
    min-height: 44px; /* 满足移动设备触摸目标大小要求 */
  }
}

/* 针对高分辨率屏幕优化 */
@media (min-resolution: 2dppx) {
  /* 增强高分辨率屏幕上的阴影效果 */
  .metric-card,
  .growth-chart,
  .history-records {
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.04);
  }
}

/* 打印样式优化 */
@media print {
  /* 移除动画和过渡效果 */
  * {
    animation: none !important;
    transition: none !important;
  }

  /* 简化打印样式 */
  .metric-card,
  .growth-chart,
  .history-records {
    box-shadow: none;
    border: 1px solid #ccc;
  }

  .metric-card::before {
    display: none;
  }
}

.add-record-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s ease;
}

.add-record-btn:hover {
  background: linear-gradient(135deg, #81c784 0%, #66bb6a 100%);
  box-shadow: 
    0 6px 16px rgba(102, 187, 106, 0.5),
    0 3px 6px rgba(102, 187, 106, 0.4);
  transform: translateY(-2px);
}

.add-record-btn:hover::before {
  left: 100%;
}

.add-record-btn:active {
  transform: translateY(0);
  box-shadow: 
    0 2px 8px rgba(102, 187, 106, 0.4),
    0 1px 2px rgba(102, 187, 106, 0.3);
}

:deep(.add-record-btn .el-icon) {
  margin-right: 6px;
  font-size: 16px;
  transition: transform 0.3s ease;
}

.add-record-btn:hover :deep(.el-icon) {
  transform: rotate(90deg) scale(1.1);
}

.data-cards {
  margin-bottom: 24px;
}

/* 现代化数据卡片样式 - 添加霓虹光效和渐变背景 */
.metric-card {
  transition: all 0.3s ease;
  border: none;
  border-radius: 16px;
  background: linear-gradient(135deg, #ffffff 0%, #f0f4ff 100%);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  position: relative;
  cursor: pointer;
}

/* 添加发光边框效果 - 浅色系 */
.metric-card::before {
  content: '';
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  background: linear-gradient(135deg, #a8c0ff, #e6e9ff, #ffd6ff, #ffecef);
  z-index: -1;
  border-radius: 18px;
  opacity: 0;
  transition: opacity 0.3s ease;
  animation: glowing 3s ease-in-out infinite;
  background-size: 400% 400%;
}

@keyframes glowing {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

/* 悬停效果 - 激活发光边框并添加缩放 */
.metric-card:hover {
  transform: translateY(-5px) scale(1.02);
  box-shadow: 0 8px 25px rgba(135, 149, 232, 0.2);
}

.metric-card:hover::before {
  opacity: 1;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
}

.card-header span {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.metric-value {
  text-align: center;
  padding: 20px 0;
  transition: transform 0.3s ease;
}

.metric-card:hover .metric-value {
  transform: scale(1.05);
}

.metric-value .number {
  font-size: 36px;
  font-weight: 600;
  color: #333;
  background: linear-gradient(135deg, #8795e8, #b084cc);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.metric-value .unit {
  font-size: 16px;
  color: #999;
  margin-left: 4px;
}

.metric-change {
  text-align: center;
  padding: 12px 0;
  background: #f8f9fa;
  border-top: 1px solid #f0f0f0;
}

.metric-change .label {
  color: #999;
  margin-right: 8px;
}

.metric-change .value {
  font-weight: 600;
  font-size: 16px;
  transition: all 0.3s ease;
}

.metric-change .positive {
  color: #67c23a;
  position: relative;
}

.metric-change .positive::before {
  content: '↑';
  margin-right: 2px;
}

.metric-change .negative {
  color: #f56c6c;
  position: relative;
}

.metric-change .negative::before {
  content: '↓';
  margin-right: 2px;
}

/* 为标签添加渐变背景和阴影 */
:deep(.metric-card .el-tag) {
  padding: 4px 10px;
  border-radius: 20px;
  font-weight: 500;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

:deep(.metric-card .el-tag--success) {
  background: linear-gradient(135deg, #b7eb8f, #d9f7be);
  border: none;
  color: #389e0d;
}

:deep(.metric-card .el-tag--warning) {
  background: linear-gradient(135deg, #ffe58f, #fff7ba);
  border: none;
  color: #d48806;
}

/* 添加数值变化时的动画 */
@keyframes valueChange {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
  100% {
    transform: scale(1);
  }
}

/* 脉冲动画 */
@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.2);
  }
}

/* 平滑淡入动画 */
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

/* 为卡片添加进入动画 */
.metric-card,
.growth-chart,
.history-records {
  animation: fadeIn 0.5s ease-out;
}

/* 为表格行添加交替颜色和悬停效果 */
:deep(.history-records .el-table__body tr) {
  transition: all 0.2s ease;
}

:deep(.history-records .el-table__body tr:hover > td) {
  background-color: rgba(102, 126, 234, 0.08) !important;
  border-color: rgba(102, 126, 234, 0.2) !important;
}

/* 为操作按钮添加微交互 */
:deep(.history-records .el-button) {
  position: relative;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

:deep(.history-records .el-button::before) {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

:deep(.history-records .el-button:hover::before) {
  left: 100%;
}

/* 为对话框添加动画效果 */
:deep(.neumorphic-dialog .el-dialog__wrapper) {
  transition: all 0.3s ease;
}

:deep(.neumorphic-dialog .el-dialog) {
  border-radius: 16px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  animation: fadeIn 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

/* 为表单输入框添加焦点动画 */
:deep(.neumorphic-form .el-input__wrapper:focus-within) {
  border-color: #667eea !important;
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.2) !important;
}

/* 优化滚动条样式 */
:deep(.history-records .el-table__body-wrapper::-webkit-scrollbar) {
  width: 6px;
  height: 6px;
}

:deep(.history-records .el-table__body-wrapper::-webkit-scrollbar-track) {
  background: #f1f1f1;
  border-radius: 3px;
}

:deep(.history-records .el-table__body-wrapper::-webkit-scrollbar-thumb) {
  background: rgba(102, 126, 234, 0.5);
  border-radius: 3px;
  transition: background 0.3s ease;
}

:deep(.history-records .el-table__body-wrapper::-webkit-scrollbar-thumb:hover) {
  background: rgba(102, 126, 234, 0.8);
}

/* 为所有卡片添加统一的过渡效果 */
.metric-card,
.growth-chart,
.history-records {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.value-changed {
  animation: valueChange 0.5s ease;
}

/* 优化图表区域视觉效果 */
.growth-chart {
  margin-bottom: 24px;
  border: none;
  border-radius: 16px;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  background: linear-gradient(135deg, #ffffff 0%, #f8f9ff 100%);
  overflow: hidden;
  position: relative;
  transition: all 0.3s ease;
}

/* 图表容器悬停效果 */
.growth-chart:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 30px rgba(102, 126, 234, 0.15);
}

/* 图表容器内部样式 */
.chart-container {
  height: 400px;
  padding: 20px;
  background: #fff;
  position: relative;
  overflow: hidden;
}

/* 添加图表加载状态 */
.chart-loading {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  color: #667eea;
}

/* 优化图表切换按钮样式 */
:deep(.growth-chart .el-radio-group) {
  display: flex;
  gap: 4px;
}

:deep(.growth-chart .el-radio-button__inner) {
  border-radius: 8px;
  transition: all 0.3s ease;
  background: transparent;
  border: 1px solid #e4e7ed;
  color: #606266;
  padding: 6px 16px;
}

:deep(.growth-chart .el-radio-button__inner:hover) {
  background: rgba(102, 126, 234, 0.1);
  color: #667eea;
  border-color: #667eea;
}

:deep(.growth-chart .el-radio-button.is-active .el-radio-button__inner) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-color: #667eea;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
}

/* 优化历史记录表格区域 */
.history-records {
  margin-bottom: 24px;
  border: none;
  border-radius: 16px;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  background: linear-gradient(135deg, #ffffff 0%, #f8f9ff 100%);
  overflow: hidden;
  position: relative;
  transition: all 0.3s ease;
}

/* 表格容器悬停效果 */
.history-records:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 30px rgba(102, 126, 234, 0.15);
}

/* 优化表格样式 */
:deep(.history-records .el-table) {
  border-radius: 16px;
  overflow: hidden;
}

:deep(.history-records .el-table__header-wrapper th) {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  font-weight: 600;
  color: #333;
  border-bottom: none;
  padding: 16px 12px;
}

:deep(.history-records .el-table__body-wrapper td) {
  padding: 16px 12px;
  border-bottom: 1px solid #f0f0f0;
  transition: all 0.2s ease;
}

:deep(.history-records .el-table__row:hover td) {
  background-color: rgba(102, 126, 234, 0.05);
}

/* 美化表格操作按钮 */
:deep(.history-records .el-button-group) {
  display: flex;
  gap: 6px;
}

:deep(.history-records .el-button) {
  border-radius: 6px;
  padding: 4px 12px;
  font-size: 12px;
  transition: all 0.3s ease;
}

:deep(.history-records .el-button--primary) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  color: white;
  box-shadow: 0 2px 6px rgba(102, 126, 234, 0.3);
}

:deep(.history-records .el-button--primary:hover) {
  background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

:deep(.history-records .el-button--danger) {
  background: linear-gradient(135deg, #f56565 0%, #fc8181 100%);
  border: none;
  color: white;
  box-shadow: 0 2px 6px rgba(245, 101, 101, 0.3);
}

:deep(.history-records .el-button--danger:hover) {
  background: linear-gradient(135deg, #fc8181 0%, #f56565 100%);
  box-shadow: 0 4px 12px rgba(245, 101, 101, 0.4);
}

/* 表格滚动条美化 */
:deep(.history-records .el-table__body-wrapper::-webkit-scrollbar) {
  width: 8px;
  height: 8px;
}

:deep(.history-records .el-table__body-wrapper::-webkit-scrollbar-track) {
  background: #f1f1f1;
  border-radius: 4px;
}

:deep(.history-records .el-table__body-wrapper::-webkit-scrollbar-thumb) {
  background: #c1c1c1;
  border-radius: 4px;
  transition: background 0.3s ease;
}

:deep(.history-records .el-table__body-wrapper::-webkit-scrollbar-thumb:hover) {
  background: #a8a8a8;
}

/* 通用按钮样式优化 */
:deep(.el-button) {
  border-radius: 8px;
  transition: all 0.3s ease;
}

:deep(.el-dialog) {
  border-radius: 16px;
}

:deep(.el-dialog__header) {
  margin: 0;
  padding: 20px;
  border-bottom: 1px solid #f0f0f0;
}

:deep(.el-dialog__body) {
  padding: 24px;
}

:deep(.el-dialog__footer) {
  padding: 16px 24px;
  border-top: 1px solid #f0f0f0;
}

/* 新拟态对话框样式 - 暗色风格 */
:deep(.neumorphic-dialog) {
  background: #1a1a1a;
  border-radius: 12px;
  box-shadow: 
    5px 5px 10px #0d0d0d,
    -5px -5px 10px #272727;
  border: none;
}

:deep(.neumorphic-dialog .el-dialog__header) {
  padding: 16px 20px;
  margin: 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  background: #1a1a1a;
  border-radius: 12px 12px 0 0;
}

:deep(.neumorphic-dialog .el-dialog__title) {
  font-size: 16px;
  font-weight: 500;
  color: #e5e7eb;
}

:deep(.neumorphic-dialog .el-dialog__body) {
  padding: 20px;
  background: #1a1a1a;
}

:deep(.neumorphic-dialog .el-dialog__footer) {
  padding: 16px 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  background: #1a1a1a;
  border-radius: 0 0 12px 12px;
}

/* 新拟态表单控件样式 - 暗色风格 */
:deep(.neumorphic-input) {
  background: #1a1a1a !important;
  border: none !important;
  border-radius: 8px !important;
  box-shadow: 
    inset 3px 3px 6px #0d0d0d,
    inset -3px -3px 6px #272727 !important;
  color: #e5e7eb !important;
}

:deep(.neumorphic-input:focus),
:deep(.neumorphic-input:hover) {
  box-shadow: 
    inset 4px 4px 8px #0d0d0d,
    inset -4px -4px 8px #272727 !important;
}

:deep(.neumorphic-input .el-input__wrapper) {
  background: transparent !important;
  box-shadow: none !important;
}

:deep(.neumorphic-input .el-input__inner) {
  color: #e5e7eb !important;
}

:deep(.neumorphic-input .el-input-number__decrease),
:deep(.neumorphic-input .el-input-number__increase) {
  background: #262626 !important;
  border: none !important;
  color: #e5e7eb !important;
}

:deep(.neumorphic-input .el-input-number__decrease:hover),
:deep(.neumorphic-input .el-input-number__increase:hover) {
  background: #333333 !important;
}

:deep(.neumorphic-button) {
  background: #1a1a1a !important;
  border: none !important;
  border-radius: 8px !important;
  padding: 8px 16px !important;
  font-weight: 500 !important;
  transition: all 0.2s ease !important;
  box-shadow: 
    3px 3px 6px #0d0d0d,
    -3px -3px 6px #272727 !important;
  color: #e5e7eb !important;
}

:deep(.neumorphic-button:hover) {
  box-shadow: 
    4px 4px 8px #0d0d0d,
    -4px -4px 8px #272727 !important;
  transform: translateY(-1px);
}

:deep(.neumorphic-button:active) {
  box-shadow: 
    inset 3px 3px 6px #0d0d0d,
    inset -3px -3px 6px #272727 !important;
  transform: translateY(1px);
}

:deep(.confirm-button) {
  background: #3b82f6 !important;
  color: white !important;
  box-shadow: 
    3px 3px 6px rgba(0, 0, 0, 0.3),
    -3px -3px 6px rgba(255, 255, 255, 0.1) !important;
}

:deep(.confirm-button:hover) {
  box-shadow: 
    4px 4px 8px rgba(0, 0, 0, 0.3),
    -4px -4px 8px rgba(255, 255, 255, 0.1) !important;
}

:deep(.confirm-button:active) {
  box-shadow: 
    inset 3px 3px 6px rgba(0, 0, 0, 0.3),
    inset -3px -3px 6px rgba(255, 255, 255, 0.1) !important;
}

/* 表单项样式 */
:deep(.el-form-item__label) {
  font-weight: 500;
  color: #e5e7eb !important;
}

/* 日期选择器暗色样式 */
:deep(.el-date-editor .el-input__wrapper) {
  background: transparent !important;
  box-shadow: none !important;
}

:deep(.el-date-editor .el-input__inner) {
  color: #e5e7eb !important;
}

:deep(.el-date-editor .el-input__prefix-inner i) {
  color: #e5e7eb !important;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

/* 工具类 */
.w-full {
  width: 100%;
}
</style> 