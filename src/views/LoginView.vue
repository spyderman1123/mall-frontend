<template>
  <div class="login-page">
    <div class="login-box">
      <div class="login-header">
        <h2>{{ isRegister ? '注册' : '登录' }}</h2>
        <p>{{ isRegister ? '注册新账号' : '欢迎回来' }}</p>
      </div>

      <form @submit.prevent="handleSubmit" class="login-form">
        <div class="form-item">
          <input
            type="text"
            v-model="form.username"
            :placeholder="isRegister ? '请输入用户名（3 位以上）' : '请输入用户名'"
            required
          >
        </div>

        <div class="form-item" v-if="isRegister">
          <input
            type="email"
            v-model="form.email"
            placeholder="请输入邮箱"
            required
          >
        </div>

        <div class="form-item">
          <input
            type="password"
            v-model="form.password"
            placeholder="请输入密码（至少 6 位）"
            required
          >
        </div>

        <div class="form-item" v-if="isRegister">
          <input
            type="password"
            v-model="form.confirmPassword"
            placeholder="请确认密码"
            required
          >
        </div>

        <p v-if="errorMsg" class="form-error">{{ errorMsg }}</p>

        <button type="submit" class="submit-btn" :disabled="submitting">
          {{ submitting ? '处理中…' : (isRegister ? '注册' : '登录') }}
        </button>

        <p class="demo-tip" v-if="!isRegister">
          演示账号：<strong>demo</strong> / <strong>demo1234</strong>
        </p>
      </form>

      <div class="login-footer">
        <span v-if="!isRegister">还没有账号？</span>
        <span v-else>已有账号？</span>
        <a href="#" @click.prevent="isRegister = !isRegister">
          {{ isRegister ? '登录' : '立即注册' }}
        </a>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'

const router = useRouter()
const userStore = useUserStore()

const isRegister = ref(false)
const submitting = ref(false)
const errorMsg = ref('')

const form = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: ''
})

const handleSubmit = async () => {
  if (submitting.value) return
  errorMsg.value = ''

  if (!form.username.trim()) {
    errorMsg.value = '请输入用户名'
    return
  }
  if (form.password.length < 6) {
    errorMsg.value = '密码至少 6 位'
    return
  }
  if (isRegister.value && form.password !== form.confirmPassword) {
    errorMsg.value = '两次输入的密码不一致'
    return
  }
  if (isRegister.value && !/^\S+@\S+\.\S+$/.test(form.email)) {
    errorMsg.value = '请输入有效的邮箱地址'
    return
  }

  submitting.value = true
  try {
    if (isRegister.value) {
      await userStore.register({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password
      })
    } else {
      await userStore.login(form.username.trim(), form.password)
    }
    router.push('/')
  } catch (e) {
    errorMsg.value = e.message || (isRegister.value ? '注册失败，请稍后重试' : '登录失败，请检查账号密码')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 184px 0 60px;
}

.login-box {
  width: 420px;
  background-color: #fff;
  border-radius: 12px;
  padding: 40px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-header h2 {
  font-size: 28px;
  color: #333;
  margin-bottom: 10px;
}

.login-header p {
  color: #999;
  font-size: 14px;
}

.form-item {
  margin-bottom: 20px;
}

.form-item input {
  width: 100%;
  height: 48px;
  padding: 0 15px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.3s;
}

.form-item input:focus {
  border-color: #5EB69C;
  outline: none;
}

.form-item.captcha {
  display: flex;
  gap: 10px;
}

.form-item.captcha input {
  flex: 1;
}

.captcha-btn {
  width: 120px;
  height: 48px;
  background-color: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  white-space: nowrap;
}

.captcha-btn:hover:not(:disabled) {
  background-color: #eee;
}

.captcha-btn:disabled {
  color: #999;
  cursor: not-allowed;
}

.form-item.remember {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.form-item.remember label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 14px;
  color: #666;
}

.form-item.remember input {
  width: auto;
  height: auto;
}

.forgot {
  color: #5EB69C;
  font-size: 14px;
}

.forgot:hover {
  text-decoration: underline;
}

.submit-btn {
  width: 100%;
  height: 48px;
  background-color: #5EB69C;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 16px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.submit-btn:hover {
  background-color: #4a9f89;
}

.submit-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.form-error {
  margin-bottom: 15px;
  padding: 10px 12px;
  border-radius: 6px;
  background-color: #fff1f0;
  color: #c0392b;
  font-size: 13px;
  line-height: 1.5;
}

.demo-tip {
  margin-top: 15px;
  text-align: center;
  font-size: 13px;
  color: #999;
}

.demo-tip strong {
  color: #5EB69C;
}

.social-login {
  margin-top: 30px;
  text-align: center;
}

.social-login p {
  color: #999;
  font-size: 14px;
  margin-bottom: 15px;
}

.social-icons {
  display: flex;
  justify-content: center;
  gap: 15px;
}

.social-icons button {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  border: 1px solid #ddd;
  background-color: #fff;
  cursor: pointer;
  font-size: 12px;
}

.social-icons button:hover {
  background-color: #f5f5f5;
}

.login-footer {
  text-align: center;
  margin-top: 30px;
  font-size: 14px;
  color: #666;
}

.login-footer a {
  color: #5EB69C;
  margin-left: 5px;
}

.login-footer a:hover {
  text-decoration: underline;
}
</style>
