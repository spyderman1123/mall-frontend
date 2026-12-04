// 开发环境走 vite 代理（vite.config.js 里 /api → http://localhost:3000），
// 生产环境用 VITE_API_BASE_URL 指定后端地址，默认指向 Netlify Functions 上的 Express 服务。
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? '/api' : 'https://spyderman-mall-api.netlify.app/api')

const getToken = () => localStorage.getItem('token')

const buildQuery = (params = {}) => {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.append(key, value)
    }
  })
  const qs = search.toString()
  return qs ? `?${qs}` : ''
}

const request = async (endpoint, options = {}) => {
  const token = getToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  })

  let data = null
  try {
    data = await response.json()
  } catch (e) {
    data = null
  }

  if (!response.ok) {
    const message =
      (data && (data.message || (data.errors && data.errors[0] && data.errors[0].msg))) ||
      `请求失败（${response.status}）`
    const error = new Error(message)
    error.status = response.status
    error.payload = data
    throw error
  }

  return data
}

export const api = {
  users: {
    register: (data) => request('/users/register', { method: 'POST', body: JSON.stringify(data) }),
    login: (data) => request('/users/login', { method: 'POST', body: JSON.stringify(data) }),
    profile: () => request('/users/profile'),
    updateProfile: (data) => request('/users/profile', { method: 'PUT', body: JSON.stringify(data) })
  },

  products: {
    // 后端查询参数：page / limit / category / search / sort / price_min / price_max
    list: async (params = {}) => {
      const res = await request(`/products${buildQuery(params)}`)
      return res?.data || { products: [], pagination: { total: 0, totalPages: 0, page: 1, limit: 12 } }
    },
    detail: async (id) => {
      const res = await request(`/products/${id}`)
      return res?.data || null
    },
    hot: async () => {
      const res = await request('/products/hot')
      return res?.data || []
    },
    new: async () => {
      const res = await request('/products/new')
      return res?.data || []
    }
  },

  categories: {
    list: async () => {
      const res = await request('/categories')
      return res?.data || []
    },
    detail: async (id) => {
      const res = await request(`/categories/${id}`)
      return res?.data || null
    }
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
    list: (params = {}) => request(`/orders${buildQuery(params)}`),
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
