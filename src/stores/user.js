import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '../api'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '')
  const userInfo = ref(JSON.parse(localStorage.getItem('user') || 'null'))

  const isLoggedIn = computed(() => !!token.value)

  const setSession = (data) => {
    token.value = data.token
    userInfo.value = data.user
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
  }

  // 真实登录：POST /api/users/login
  const login = async (username, password) => {
    const res = await api.users.login({ username, password })
    setSession(res.data)
    return res.data.user
  }

  // 真实注册：POST /api/users/register
  const register = async (payload) => {
    const res = await api.users.register(payload)
    setSession(res.data)
    return res.data.user
  }

  const logout = () => {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    login,
    register,
    logout,
    setSession
  }
})
