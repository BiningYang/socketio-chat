const API = 'http://localhost:3001/api/v1'

// 注册
export const signup = async ({ username, password }) => {
  const res = await fetch(`${API}/user/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })

  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    console.error('Signup error:', data)
    throw new Error(data.error || 'failed to sign up')
  }

  return data
}

// 登录
export const login = async ({ username, password }) => {
  const res = await fetch(`${API}/user/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })

  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    console.error('Login error:', data)
    throw new Error(data.error || 'failed to login')
  }

  return data
}

// 获取用户信息（✅ 已修复 users 路径）
export const getUserInfo = async (id) => {
  const res = await fetch(`${API}/users/${id}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  })

  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    console.error('Get user error:', data)
    throw new Error('failed to get user info')
  }

  return data
}
