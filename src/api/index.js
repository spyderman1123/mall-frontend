// 开发环境走 vite 代理（vite.config.js 里 /api → http://localhost:3000），
// 生产环境用 VITE_API_BASE_URL 指定后端地址。
// 之前这里硬编码成 Railway 的旧地址，本地起后端也连不上，改成按环境取值。
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? '/api' : 'https://mall-api-production-a754.up.railway.app/api')

const getToken = () => localStorage.getItem('token')

const request = async (endpoint, options = {}) => {
  const token = getToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers
    })

    const data = await response.json()

    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        window.location.href = '/login'
      }
      throw new Error(data.message || '请求失败')
    }

    return data
  } catch (error) {
    console.error('API请求错误:', error)
    throw error
  }
}

export const api = {
  users: {
    register: (data) => request('/users/register', { method: 'POST', body: JSON.stringify(data) }),
    login: (data) => request('/users/login', { method: 'POST', body: JSON.stringify(data) }),
    profile: () => request('/users/profile'),
    updateProfile: (data) => request('/users/profile', { method: 'PUT', body: JSON.stringify(data) })
  },

  products: {
    list: (params) => {
      const query = new URLSearchParams(params).toString()
      return request(`/products${query ? `?${query}` : ''}`)
    },
    hot: () => request('/products/hot'),
    new: () => request('/products/new'),
    detail: (id) => request(`/products/${id}`)
  },

  categories: {
    list: () => request('/categories'),
    detail: (id) => request(`/categories/${id}`)
  },

  cart: {
    get: () => request('/cart'),
    add: (productId, quantity = 1) => request('/cart/add', {
      method: 'POST',
      body: JSON.stringify({ product_id: productId, quantity })
    }),
    update: (id, quantity) => request(`/cart/update/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity })
    }),
    remove: (id) => request(`/cart/remove/${id}`, { method: 'DELETE' }),
    clear: () => request('/cart/clear', { method: 'DELETE' })
  },

  orders: {
    list: (params) => {
      const query = new URLSearchParams(params).toString()
      return request(`/orders${query ? `?${query}` : ''}`)
    },
    detail: (id) => request(`/orders/${id}`),
    create: (data) => request('/orders/create', { method: 'POST', body: JSON.stringify(data) }),
    pay: (id, paymentMethod) => request(`/orders/${id}/pay`, {
      method: 'PUT',
      body: JSON.stringify({ payment_method: paymentMethod })
    }),
    cancel: (id) => request(`/orders/${id}/cancel`, { method: 'PUT' }),
    confirm: (id) => request(`/orders/${id}/confirm`, { method: 'PUT' })
  },

  addresses: {
    list: () => request('/addresses'),
    detail: (id) => request(`/addresses/${id}`),
    create: (data) => request('/addresses', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/addresses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    setDefault: (id) => request(`/addresses/${id}/default`, { method: 'PUT' }),
    remove: (id) => request(`/addresses/${id}`, { method: 'DELETE' })
  }
}

export default api
