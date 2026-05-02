<template>
  <div class="hospital-nav">
    <!-- 页面标题 -->
    <div class="page-title">
      <span class="icon">🏥</span>
      医院导航
    </div>
    
    <!-- 地图容器 -->
    <div class="map-container">
      <div id="map" ref="map"></div>
    </div>
    
    <!-- 搜索容器 -->
    <div class="search-container">
      <el-input
          placeholder="输入医院名称或地址"
          v-model="searchKeyword"
          @keyup.enter="searchHospitals"
          class="search-input"
      >
        <template #append>
          <el-button @click="searchHospitals">搜索</el-button>
        </template>
      </el-input>
    </div>
    
    <!-- 路线信息框 -->
    <div v-if="routeInfo" class="route-info-box">
      <h4>路线信息</h4>
      <p><span class="icon">📏</span>距离：{{ routeInfo.distance }}</p>
      <p><span class="icon">⏱️</span>预计时间：{{ routeInfo.duration }}</p>
      <p><span class="icon">📍</span>起点：{{ routeInfo.start }}</p>
      <p><span class="icon">🎯</span>终点：{{ routeInfo.end }}</p>
      <el-button size="small" @click="clearRoute">清除路线</el-button>
    </div>
    
    <!-- 医院列表 -->
    <div class="hospital-list">
      <h3>
        <span class="icon">🏥</span>
        附近儿童医院
      </h3>
      
      <div class="hospital-item" v-for="(hospital, index) in hospitals" :key="index">
        <div class="hospital-item-content">
          <h4>
            <span class="icon">🏥</span>
            {{ hospital.name }}
          </h4>
          <p>
            {{ hospital.address }}
          </p>
        </div>
        <div class="actions">
          <el-button type="primary" @click="navigateToHospital(hospital)">导航</el-button>
        </div>
      </div>
      
      <!-- 加载状态 -->
      <div v-if="isLoading" class="loading-state">
        <div class="loading-spinner"></div>
        <span>正在搜索医院信息...</span>
      </div>
      
      <!-- 空状态 -->
      <div v-else-if="hospitals.length === 0" class="empty-state">
        <span class="icon">🔍</span>
        <p>未找到附近的医院，请尝试其他关键词或位置</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

// 高德地图的 API Key 和安全密钥
const gaodeKey = '1618cb3ea5acb4630432377d4c0dfaac'
const securityJsCode = 'e337b9acb193f7a78144a64cbd1a3506'

// 页面元素引用
const map = ref(null)

// 搜索结果关键词绑定的关键词
const searchKeyword = ref('医院')

// 存储搜索到的医院结果
const hospitals = ref([])

// 存储用户当前位置
const currentPosition = ref(null)

// 存储当前路线对象，便于清除
const currentRoute = ref(null)

// 路线信息展示
const routeInfo = ref(null);

// 加载状态
const isLoading = ref(false);

// 初始化地图
let amap = null

// 城市名称转换为中文
const translateCityName = (city, region) => {
  const cityMap = {
    'Beijing': '北京',
    'Shanghai': '上海',
    'Guangzhou': '广州',
    'Shenzhen': '深圳',
    'Zhengzhou': '郑州',
    'Hangzhou': '杭州',
    'Nanjing': '南京',
    'Wuhan': '武汉',
    'Chengdu': '成都',
    'Xi\'an': '西安',
    'Chongqing': '重庆',
    'Tianjin': '天津'
  }

  const regionMap = {
    'Beijing': '北京',
    'Shanghai': '上海',
    'Guangdong': '广东',
    'Henan': '河南',
    'Zhejiang': '浙江',
    'Jiangsu': '江苏',
    'Hubei': '湖北',
    'Sichuan': '四川',
    'Shaanxi': '陕西',
    'Chongqing': '重庆',
    'Tianjin': '天津'
  }

  const chineseRegion = regionMap[region] || region
  const chineseCity = cityMap[city] || city

  return `${chineseRegion}${chineseCity}`
}

onMounted(() => {
  // 添加try-catch以捕获可能的初始化错误
  try {
    initMap()
  } catch (error) {
    console.error('初始化地图时出错:', error)
    ElMessage.error('页面初始化失败，请刷新页面重试')
    isLoading.value = false
  }
})



// 初始化地图
const initMap = () => {
  if (window.AMap) {
    createMap()
  } else {
    loadGaodeMapAPI()
  }
}

// 动态加载高德地图 API
const loadGaodeMapAPI = () => {
  // 先设置安全配置
  window._AMapSecurityConfig = {
    securityJsCode: securityJsCode
  }
  
  // 将createMap函数挂载到window对象上，使其在全局作用域可用
  window.createMap = createMap
  
  const script = document.createElement('script')
  script.type = 'text/javascript'
  script.src = `https://webapi.amap.com/maps?v=2.0&key=${gaodeKey}&callback=createMap`
  
  // 添加错误处理
  script.onerror = () => {
    ElMessage.error('高德地图API加载失败，请检查网络连接后重试')
    isLoading.value = false
  }
  
  document.head.appendChild(script)
}

// 创建地图实例
const createMap = () => {
  if (window.AMap) {
    try {
      amap = new window.AMap.Map(map.value, {
        center: [116.397428, 39.90923], // 默认北京中心点
        zoom: 12
      })
      // 添加地图加载完成事件监听
      amap.on('complete', () => {
        console.log('地图加载完成')
        searchNearbyHospitals()
      })
    } catch (error) {
      console.error('创建地图实例失败:', error)
      ElMessage.error('地图初始化失败，请刷新页面重试')
      isLoading.value = false
    }
  } else {
    ElMessage.error('地图加载失败，请刷新页面重试')
    isLoading.value = false
  }
}

// 搜索包含的搜索医院功能
const searchHospitals = () => {
  if (!amap) {
    ElMessage.error('地图尚未加载完成，请稍后再试')
    return
  }
  
  // 显示加载状态
  isLoading.value = true;
  performPlaceSearch(searchKeyword.value, null, true)
}

// 搜索功能 - 使用第三方IP定位
const searchNearbyHospitals = () => {
  if (!amap) return
  
  // 显示加载状态
  isLoading.value = true;
  // 使用第三方IP定位服务
  getThirdPartyIpLocation()
}



// 使用第三方IP定位服务
const getThirdPartyIpLocation = async () => {
  try {
    // 使用 ipapi.co 服务
    const response = await fetch('https://ipapi.co/json/')
    const data = await response.json()

    if (data.latitude && data.longitude) {
      // 保存用户当前位置
      currentPosition.value = [data.longitude, data.latitude]

      // 更新地图中心点
      amap.setCenter(currentPosition.value)

      // 搜索附近医院
      performPlaceSearch('医院', currentPosition.value)

      // 显示中文城市名称
      const chineseCityName = translateCityName(data.city, data.region)
      ElMessage.success(`定位成功 - ${chineseCityName}`)
    } else {
      useDefaultLocation()
    }

  } catch (error) {
    // 隐藏加载状态
    isLoading.value = false;
    ElMessage.error('定位失败，使用默认位置')
    useDefaultLocation()
  }
}

// 使用默认位置
const useDefaultLocation = () => {
  const defaultPosition = [116.397428, 39.90923]
  currentPosition.value = defaultPosition
  amap.setCenter(currentPosition.value)
  performPlaceSearch('医院', currentPosition.value)
  ElMessage.warning('使用默认位置（北京）')
}



// 执行地点搜索
const performPlaceSearch = (keyword, position = null, autoNavigate = false) => {
  // 确保先加载 PlaceSearch 插件
  window.AMap.plugin('AMap.PlaceSearch', () => {
    const placeSearch = new window.AMap.PlaceSearch({
      pageSize: 9999,
      extensions: 'all',
      types: '医院',
      city: '全国' // 搜索框限在全国范围搜索
    })

    const callback = (status, result) => {
      // 隐藏加载状态
      isLoading.value = false;
      
      if (status === 'complete' && result.info === 'OK') {
        if (result.poiList && result.poiList.pois && result.poiList.pois.length > 0) {
          hospitals.value = result.poiList.pois
          addMarkersToMap(result.poiList.pois)
          // 如果是输入目的地且只有一个结果，自动导航
          if (autoNavigate && result.poiList.pois.length === 1) {
            navigateToHospital(result.poiList.pois[0])
          }
        } else {
          ElMessage.warning('未找到附近的医院，请尝试其他关键词或位置')
          hospitals.value = []
        }
      } else {
        ElMessage.error('搜索失败，请稍后再试')
      }
    }

    // 如果有指定位置，则使用该位置作为搜索中心点
    if (position) {
      placeSearch.searchNearBy(keyword, position, 10000, callback) // 增大搜索半径至10000米
    } else {
      // 如果没有指定位置，则使用用户当前位置（如果已知）
      if (currentPosition.value) {
        placeSearch.searchNearBy(keyword, currentPosition.value, 10000, callback)
      } else {
        placeSearch.search(keyword, callback)
      }
    }
  })
}

// 在地图上添加标记
const addMarkersToMap = (pois) => {
  if (!amap) return

  amap.clearMap() // 清除地图上的所有内容

  pois.forEach((poi) => {
    const marker = new window.AMap.Marker({
      position: [poi.location.lng, poi.location.lat]
    })
    amap.add(marker)
  })

  amap.setFitView()
}

// 导航到医院
const navigateToHospital = (hospital) => {
  if (!amap) return;
  if (!currentPosition.value) {
    ElMessage.error('请先允许定位，获取当前位置后再导航');
    return;
  }
  window.AMap.plugin('AMap.Driving', () => {
    const driving = new window.AMap.Driving({
      policy: window.AMap.DrivingPolicy.LEAST_DISTANCE,
      map: amap
    });
    const start = new window.AMap.LngLat(currentPosition.value[0], currentPosition.value[1]);
    const end = new window.AMap.LngLat(hospital.location.lng, hospital.location.lat);
    // 清除上一次路线
    if (currentRoute.value) {
      currentRoute.value.clear();
    }
    driving.search(start, end, (status, result) => {
      if (status === 'complete' && result.routes && result.routes.length > 0) {
        ElMessage.success('已为您规划路线');
        currentRoute.value = driving;
        // 解析路线信息
        const route = result.routes[0];
        routeInfo.value = {
          distance: (route.distance / 1000).toFixed(1) + '公里',
          duration: Math.round(route.time / 60) + '分钟',
          start: '当前位置',
          end: hospital.name
        };
      } else {
        ElMessage.error('导航失败，请稍后再试');
      }
    });
  });
};

// 清除路线
const clearRoute = () => {
  if (currentRoute.value) {
    currentRoute.value.clear();
    currentRoute.value = null;
  }
  routeInfo.value = null;
};
</script>

<style scoped>
.hospital-nav {
  padding: 20px;
  min-height: 100vh;
  background: linear-gradient(135deg, #f9f9ff 0%, #f0f5ff 100%);
  font-family: 'PingFang SC', 'Helvetica Neue', Arial, sans-serif;
}

/* 页面标题 */
.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin-bottom: 24px;
  display: flex;
  align-items: center;
}

.page-title .icon {
  font-size: 28px;
  margin-right: 12px;
  color: #9c27b0;
}

/* 地图容器样式 */
.map-container {
  height: 500px;
  width: 100%;
  margin-bottom: 24px;
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(156, 39, 176, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;
}

.map-container:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 40px rgba(156, 39, 176, 0.2);
}

#map {
  height: 100%;
  width: 100%;
}

/* 搜索容器样式 */
.search-container {
  margin-bottom: 24px;
  background: white;
  padding: 24px;
  border-radius: 18px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.search-input {
  width: 100%;
  max-width: 600px;
}

:deep(.el-input) {
  --el-input-focus-border-color: #9c27b0;
}

:deep(.el-input__inner) {
  border-radius: 25px;
  padding: 12px 20px;
  border: 1px solid #e4e7ed;
  transition: all 0.3s ease;
}

:deep(.el-input__inner:focus) {
  border-color: #9c27b0;
  box-shadow: 0 0 0 2px rgba(156, 39, 176, 0.1);
}

:deep(.el-button) {
  border-radius: 25px;
  background: linear-gradient(135deg, #9c27b0 0%, #673ab7 100%);
  border: none;
  padding: 12px 24px;
  font-weight: 500;
  transition: all 0.3s ease;
}

:deep(.el-button:hover) {
  background: linear-gradient(135deg, #8e24aa 0%, #5e35b1 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(156, 39, 176, 0.3);
}

/* 路线信息框样式 */
.route-info-box {
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
  border: 1px solid rgba(21, 101, 192, 0.2);
  border-radius: 18px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 4px 20px rgba(21, 101, 192, 0.1);
  position: relative;
  overflow: hidden;
}

.route-info-box::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
  background: linear-gradient(180deg, #1976d2 0%, #2196f3 100%);
}

.route-info-box h4 {
  margin: 0 0 16px 12px;
  color: #1976d2;
  font-size: 18px;
  font-weight: 600;
}

.route-info-box p {
  margin: 8px 0 8px 12px;
  color: #666;
  font-size: 14px;
  display: flex;
  align-items: center;
}

.route-info-box p span.icon {
  margin-right: 8px;
  color: #1976d2;
  font-size: 16px;
}

.route-info-box .el-button {
  position: absolute;
  right: 24px;
  bottom: 24px;
  background: rgba(255, 255, 255, 0.9);
  color: #1976d2;
  padding: 8px 16px;
  font-size: 12px;
}

.route-info-box .el-button:hover {
  background: white;
  box-shadow: 0 2px 8px rgba(21, 101, 192, 0.2);
}

/* 医院列表样式 */
.hospital-list {
  background: white;
  border-radius: 18px;
  padding: 24px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  position: relative;
}

.hospital-list::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #9c27b0 0%, #673ab7 100%);
}

.hospital-list h3 {
  margin-top: 0;
  margin-bottom: 24px;
  color: #333;
  font-size: 20px;
  font-weight: 600;
  display: flex;
  align-items: center;
}

.hospital-list h3 .icon {
  font-size: 20px;
  margin-right: 10px;
  color: #9c27b0;
}

/* 医院项样式 */
.hospital-item {
  padding: 0;
  border-radius: 16px;
  background: white;
  margin-bottom: 20px;
  border: 1px solid #e8e8e8;
  overflow: hidden;
  transition: all 0.4s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
}

.hospital-item:hover {
    border-color: #1976d2;
    transform: translateY(-3px);
    box-shadow: 0 12px 32px rgba(25, 118, 210, 0.16);
  }

  .hospital-item:hover::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: linear-gradient(90deg, #1976d2 0%, #2196f3 100%);
    animation: gradientShift 3s ease infinite;
  }

@keyframes gradientShift {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

.hospital-item-content {
  padding: 24px;
  position: relative;
}

.hospital-item h4 {
  margin: 0 0 12px 0;
  color: #333;
  font-size: 20px;
  font-weight: 600;
  display: flex;
  align-items: center;
  transition: color 0.3s ease;
}

.hospital-item:hover h4 {
    color: #1976d2;
  }

.hospital-item p {
  margin: 0 0 20px 0;
  color: #666;
  font-size: 15px;
  line-height: 1.6;
  display: flex;
  align-items: flex-start;
  padding-left: 24px;
  position: relative;
  background: #f8f9fd;
  padding: 12px 16px 12px 48px;
  border-radius: 12px;
  border-left: 4px solid #e0e7ff;
}

.hospital-item p::before {
    content: '📍';
    position: absolute;
    left: 16px;
    top: 12px;
    font-size: 18px;
    color: #1976d2;
  }

.hospital-item p span.icon {
  display: none;
}

.actions {
  display: flex;
  justify-content: flex-end;
  padding: 0 24px 20px 24px;
}

.actions .el-button {
    border-radius: 25px;
    padding: 10px 28px;
    font-size: 14px;
    font-weight: 500;
    background: linear-gradient(135deg, #1976d2 0%, #2196f3 100%);
    border: none;
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
  }

.actions .el-button::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: linear-gradient(
    45deg,
    transparent 25%,
    rgba(255, 255, 255, 0.2) 50%,
    transparent 75%
  );
  transform: rotate(45deg);
  animation: shine 3s infinite;
}

@keyframes shine {
  0% { transform: translateX(-100%) rotate(45deg); }
  100% { transform: translateX(100%) rotate(45deg); }
}

.actions .el-button:hover {
    background: linear-gradient(135deg, #1565c0 0%, #1976d2 100%);
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(25, 118, 210, 0.3);
  }

.actions .el-button {
  padding: 8px 20px;
  font-size: 14px;
}

/* 空状态样式 */
.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #999;
}

.empty-state .icon {
  font-size: 48px;
  margin-bottom: 16px;
  color: #ddd;
}

.empty-state p {
  margin: 0;
  font-size: 16px;
}

/* 动画和交互效果 */

/* 页面加载动画 */
.hospital-nav {
  animation: fadeIn 0.6s ease-in-out;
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

/* 列表项进入动画 */
.hospital-item {
  animation: slideInUp 0.5s ease-out;
  animation-fill-mode: both;
}

.hospital-item:nth-child(1) { animation-delay: 0.1s; }
.hospital-item:nth-child(2) { animation-delay: 0.2s; }
.hospital-item:nth-child(3) { animation-delay: 0.3s; }
.hospital-item:nth-child(4) { animation-delay: 0.4s; }
.hospital-item:nth-child(5) { animation-delay: 0.5s; }
.hospital-item:nth-child(n+6) { animation-delay: 0.6s; }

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

/* 路线信息框滑入动画 */
.route-info-box {
  animation: slideInLeft 0.5s ease-out;
}

@keyframes slideInLeft {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* 按钮交互增强 */
:deep(.el-button) {
  position: relative;
  overflow: hidden;
}

:deep(.el-button)::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
  transition: all 0.5s ease;
}

:deep(.el-button:hover)::before {
  left: 100%;
}

/* 卡片浮动效果 */
.hospital-list,
.search-container,
.map-container {
  transition: all 0.3s ease;
}

.hospital-list:hover,
.search-container:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 24px rgba(156, 39, 176, 0.15);
}

/* 输入框焦点动画 */
:deep(.el-input__inner) {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

:deep(.el-input__inner:focus) {
  transform: translateY(-1px);
}

/* 滚动平滑效果 */
.hospital-nav {
  scroll-behavior: smooth;
}

/* 加载状态动画 */
.loading-state {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px;
  color: #9c27b0;
}

.loading-spinner {
  width: 30px;
  height: 30px;
  border: 3px solid rgba(156, 39, 176, 0.3);
  border-top-color: #9c27b0;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-right: 12px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* 图标呼吸效果 */
.icon {
  display: inline-block;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
  100% {
    transform: scale(1);
  }
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .hospital-nav {
    padding: 16px;
  }
  
  .page-title {
    font-size: 22px;
  }
  
  .map-container {
    height: 400px;
    margin-bottom: 20px;
    border-radius: 16px;
  }
  
  .search-container,
  .route-info-box,
  .hospital-list {
    border-radius: 16px;
    padding: 20px;
    margin-bottom: 20px;
  }
  
  .hospital-item {
    padding: 16px;
  }
}

/* 移动端适配 */
@media (max-width: 768px) {
  .hospital-nav {
    padding: 16px;
  }
  
  .map-container {
    height: 350px;
  }
  
  .search-input {
    max-width: 100%;
  }
  
  :deep(.el-input__inner) {
    padding: 10px 16px;
  }
  
  :deep(.el-button) {
    padding: 10px 20px;
  }
  
  .route-info-box h4 {
    font-size: 16px;
    margin-bottom: 12px;
  }
  
  .route-info-box p {
    font-size: 13px;
    margin: 6px 0 6px 12px;
  }
  
  .route-info-box .el-button {
    position: relative;
    right: auto;
    bottom: auto;
    margin-top: 16px;
    margin-left: 12px;
    padding: 6px 12px;
  }
  
  .hospital-list h3 {
    font-size: 18px;
    margin-bottom: 20px;
  }
  
  .hospital-item {
    margin-bottom: 16px;
    border-radius: 12px;
  }
  
  .hospital-item-content {
    padding: 16px;
  }
  
  .hospital-item h4 {
    font-size: 18px;
    margin-bottom: 8px;
  }
  
  .hospital-item p {
    font-size: 14px;
    padding: 10px 12px 10px 40px;
    margin-bottom: 16px;
  }
  
  .hospital-item p::before {
    left: 12px;
    top: 10px;
    font-size: 16px;
  }
  
  .actions {
    padding: 0 16px 16px 16px;
  }
  
  .actions .el-button {
    padding: 8px 24px;
    font-size: 13px;
    width: 100%;
    justify-content: center;
  }
  
  .empty-state {
    padding: 30px 16px;
  }
  
  .empty-state .icon {
    font-size: 40px;
    margin-bottom: 12px;
  }
  
  .empty-state p {
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .hospital-nav {
    padding: 8px;
  }
  
  .page-title {
    font-size: 18px;
    margin-bottom: 16px;
  }
  
  .page-title .icon {
    font-size: 22px;
    margin-right: 6px;
  }
  
  .map-container {
    height: 280px;
    border-radius: 12px;
    overflow: hidden;
  }
  
  #map {
    width: 100%;
    height: 100%;
  }
  
  .search-container,
  .route-info-box,
  .hospital-list {
    border-radius: 12px;
    padding: 12px;
  }
  
  :deep(.el-input__inner) {
    border-radius: 20px;
    padding: 8px 14px;
    font-size: 14px;
  }
  
  :deep(.el-button) {
    border-radius: 20px;
    padding: 8px 16px;
    font-size: 13px;
  }
  
  .hospital-item {
    padding: 12px;
  }
  
  .hospital-item h4 {
    font-size: 15px;
  }
  
  .hospital-item p {
    font-size: 12px;
  }
  
  .empty-state {
    padding: 20px 12px;
  }
  
  .empty-state .icon {
    font-size: 32px;
  }
  
  .empty-state p {
    font-size: 13px;
  }
}
</style>