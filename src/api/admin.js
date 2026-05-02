import { post, get } from '@/utils/request'

/**
 * 管理员登录
 * @param {Object} data 登录参数
 * @returns {Promise} 返回登录结果
 */
export function adminLogin(data) {
  const params = new URLSearchParams()
  params.append('username', data.username)
  params.append('password', data.password)
  return post('/admin/login', params, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    }
  })
}

/**
 * 获取管理员信息
 * @returns {Promise} 返回管理员信息
 */
export function getAdminInfo() {
  return get('/admin/info')
} 