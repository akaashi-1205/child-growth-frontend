/**
 * 设置token
 * @param {string} token - token字符串
 */
export function setToken(token) {
  localStorage.setItem('token', token)
}

/**
 * 获取token
 * @returns {string} token字符串
 */
export function getToken() {
  return localStorage.getItem('token')
}

/**
 * 移除token
 */
export function removeToken() {
  localStorage.removeItem('token')
}

/**
 * 解析token中的用户信息
 * @param {string} token - token字符串
 * @returns {Object} 解析后的用户信息
 */
export function parseToken(token) {
  if (!token) return null

  try {
    const parts = token.split('.')
    // 标准JWT格式应该有3个部分
    if (parts.length !== 3) {
      console.warn('Token格式不正确，不是标准JWT格式')
      return null
    }
    
    const base64Url = parts[1]
    if (!base64Url) {
      console.warn('Token payload部分为空')
      return null
    }
    
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(c => {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
    }).join(''))

    return JSON.parse(jsonPayload)
  } catch (error) {
    console.error('Token解析失败:', error)
    return null
  }
}

/**
 * 获取当前用户名
 * @returns {string} 用户名
 */
export function getCurrentUsername() {
  const token = getToken()
  const userInfo = parseToken(token)
  return userInfo?.username || ''
}

/**
 * 检查是否已登录
 * @returns {boolean} 是否已登录
 */
export function isLoggedIn() {
  const token = getToken()
  console.log('isLoggedIn - token:', token ? '存在' : '不存在')
  if (!token) return false

  try {
    const tokenInfo = parseToken(token)
    console.log('isLoggedIn - tokenInfo:', tokenInfo)
    
    if (!tokenInfo) {
      // 如果token解析失败，但token存在，仍然认为已登录
      console.log('isLoggedIn - token解析失败，但token存在')
      return true
    }

    // 如果没有exp字段，直接认为已登录
    if (!tokenInfo.exp) {
      console.log('isLoggedIn - token没有exp字段，认为已登录')
      return true
    }

    // 检查token是否过期
    const now = Math.floor(Date.now() / 1000)
    const isExpired = tokenInfo.exp <= now
    console.log('isLoggedIn - token是否过期:', isExpired)
    return !isExpired
  } catch (error) {
    console.error('isLoggedIn - 检查登录状态出错:', error)
    return false
  }
} 