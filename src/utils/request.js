import axios from 'axios'
import { ElMessage } from 'element-plus'
import { removeToken } from '@/utils/auth'
import router from '@/router'

// 创建 axios 实例
const service = axios.create({
  baseURL: 'http://localhost:8081/api',
  timeout: 120000,  // 增加到120秒
  headers: {
    'Content-Type': 'application/json;charset=utf-8'
  },
  withCredentials: true
})

// 请求拦截器
service.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token')
    if (token) {
      // 根据请求路径区分用户端、管理端和专家端
      let tokenName = 'User-Token'
      if (config.url.startsWith('/admin')) {
        tokenName = 'Admin-Token'
      } else if (config.url.startsWith('/expert')) {
        tokenName = 'Expert-Token'
      }
      config.headers[tokenName] = token
    }
    return config
  },
  error => {
    console.error('请求拦截器错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  response => {
    console.log('响应拦截器 - 原始响应:', response)
    // 如果响应类型是blob，直接返回响应数据
    if (response.config.responseType === 'blob') {
      return response.data;
    }

    const res = response.data
    console.log('响应拦截器 - 响应数据:', res)
    const isAdminRoute = response.config.url.startsWith('/admin')

    // 成功
    if (res.code === 200) {
      console.log('响应拦截器 - 请求成功')
      // 对于分页查询，返回整个data对象
      if (res.data && (res.data.records !== undefined || res.data.pages !== undefined)) {
        return res.data
      }
      // 对于普通数据查询，返回data字段
      return res.data
    }

    // 处理各种错误情况
    switch (res.code) {
      // 未登录
      case 40100:
        ElMessage.error('请先登录')
        removeToken()
        router.push(isAdminRoute ? '/admin/login' : '/login')
        break
      
      // 无权限
      case 40101:
        ElMessage.error('无权限访问')
        break
      
      // 密码相关错误
      case 40102:
        ElMessage.error('密码错误')
        break
      case 40103:
        ElMessage.error('密码不能为空')
        break
      case 40104:
        ElMessage.error('密码长度必须在6-20位之间')
        break
      case 40105:
        ElMessage.error('密码必须包含字母和数字')
        break
      case 40106:
        ElMessage.error('原密码错误')
        break
      case 40107:
        ElMessage.error('两次输入的密码不一致')
        break
      
      // 账号相关错误
      case 40108:
        ElMessage.error('账号不存在')
        break
      case 40109:
        ElMessage.error('账号已存在')
        break
      case 40110:
        ElMessage.error('账号已被锁定')
        break
      case 40111:
        ElMessage.error('账号已被禁用')
        break
      case 40112:
        ElMessage.error('账号已过期')
        break
      case 40113:
        ElMessage.error('账号格式错误')
        break
      case 40114:
        ElMessage.error('账号不能为空')
        break
      case 40115:
        ElMessage.error('账号长度必须在4-20位之间')
        break
      
      // 参数错误
      case 40000:
        ElMessage.error(res.message || '请求参数错误')
        break
      
      // 禁止访问
      case 40300:
        ElMessage.error('禁止访问')
        break
      
      // 数据不存在
      case 40400:
        ElMessage.error('请求数据不存在')
        break
      
      // 系统错误
      case 50000:
        ElMessage.error('系统内部异常')
        break
      
      // 操作失败
      case 50001:
        ElMessage.error('操作失败')
        break
      
      // 其他错误
      default:
        ElMessage.error(res.message || '请求失败')
    }

    return Promise.reject(new Error(res.message || '请求失败'))
  },
  error => {
    console.error('响应拦截器错误:', error)
    // 如果是下载请求失败，检查是否有详细的错误信息
    if (error.config?.responseType === 'blob') {
      // 尝试读取blob中的错误信息
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const errorData = JSON.parse(reader.result);
          ElMessage.error(errorData.message || '下载失败，请重试');
        } catch (e) {
          ElMessage.error('下载失败，请重试');
        }
      };
      reader.onerror = () => {
        ElMessage.error('下载失败，请重试');
      };
      if (error.response?.data instanceof Blob) {
        reader.readAsText(error.response.data);
      } else {
        ElMessage.error('下载失败，请重试');
      }
    } else {
      const message = error.response?.data?.message || error.message || '请求失败'
      ElMessage.error(message)
    }
    
    // 处理 HTTP 状态码错误
    if (error.response?.status === 401) {
      removeToken()
      router.push(error.response.config.url.startsWith('/admin') ? '/admin/login' : '/login')
    }
    
    return Promise.reject(error)
  }
)

/**
 * GET 请求
 * @param {string} url - 请求地址
 * @param {Object} params - 请求参数
 * @param {Object} config - 额外配置
 * @returns {Promise}
 */
export function get(url, params = {}, config = {}) {
  return service.get(url, { params, ...config })
}

/**
 * POST 请求
 * @param {string} url - 请求地址
 * @param {Object} data - 请求体数据
 * @param {Object} config - 额外配置
 * @returns {Promise}
 */
export const post = (url, data, config = {}) => {
  return service.post(url, data, config)
}

/**
 * PUT 请求
 * @param {string} url - 请求地址
 * @param {Object} data - 请求体数据
 * @param {Object} config - 额外配置
 * @returns {Promise}
 */
export function put(url, data = {}, config = {}) {
  return service.put(url, data, config)
}

/**
 * DELETE 请求
 * @param {string} url - 请求地址
 * @param {Object} params - 请求参数
 * @param {Object} config - 额外配置
 * @returns {Promise}
 */
export function del(url, params = {}, config = {}) {
  return service.delete(url, { params, ...config })
}

/**
 * 上传文件
 * @param {string} url - 上传地址
 * @param {FormData} formData - 表单数据
 * @param {Object} config - 额外配置
 * @returns {Promise}
 */
export function upload(url, formData, config = {}) {
  return service.post(url, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    ...config
  })
}

// 针对下载报告等耗时操作的专用请求方法
export const postWithLongTimeout = (url, data, config = {}) => {
  return service.post(url, data, {
    timeout: 300000,  // 5分钟超时
    ...config
  })
}

export default service 