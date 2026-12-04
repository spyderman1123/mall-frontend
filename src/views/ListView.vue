<template>
  <div class="list-page">
    <Header />
    <div class="list-banner">
      <img :src="bannerImage" alt="">
    </div>
    <div class="list-content w">
      <div class="filter-bar">
        <div class="filter">
          <div class="filter-box">
            <h3>分类</h3>
            <ul>
              <li :class="{ active: selectedCategory === '' }" @click="selectedCategory = ''">全部</li>
              <li
                v-for="cat in categories"
                :key="cat.id"
                :class="{ active: selectedCategory === String(cat.id) }"
                @click="selectedCategory = String(cat.id)"
              >
                {{ cat.name }}
              </li>
            </ul>
          </div>
          <div class="filter-box">
            <h3>价格</h3>
            <ul>
              <li :class="{ active: selectedPrice === '' }" @click="selectedPrice = ''">全部</li>
              <li
                v-for="price in priceRanges"
                :key="price.label"
                :class="{ active: selectedPrice === price.label }"
                @click="selectedPrice = price.label"
              >
                {{ price.label }}
              </li>
            </ul>
          </div>
          <div class="filter-box">
            <h3>排序</h3>
            <ul>
              <li
                v-for="sort in sortOptions"
                :key="sort.value"
                :class="{ active: currentSort === sort.value }"
                @click="currentSort = sort.value"
              >
                {{ sort.label }}
              </li>
            </ul>
          </div>
        </div>
        <div class="filter-actions">
          <span class="result-count">共找到 {{ filteredAll.length }} 件商品</span>
          <button class="clear-filters" v-if="hasActiveFilters" @click="clearFilters">清除筛选</button>
        </div>
      </div>
      <p v-if="loading" class="list-tip">商品加载中…</p>
      <p v-else-if="errorMsg" class="list-tip error">{{ errorMsg }}</p>
      <p v-else-if="!filteredProducts.length" class="list-tip">没有找到符合条件的商品</p>
      <div v-else class="product-grid">
        <div v-for="product in filteredProducts" :key="product.id" class="product-item" @click="goDetail(product.id)">
          <img :src="product.image" :alt="product.name">
          <h3>{{ product.name }}</h3>
          <p class="price"><small>¥</small>{{ product.price }}</p>
          <div class="actions">
            <button @click.stop="addToCart(product)">加入购物车</button>
            <button @click.stop="addToFavorite(product)">收藏</button>
          </div>
        </div>
      </div>
      <div class="pagination">
        <button :disabled="currentPage === 1" @click="currentPage--">上一页</button>
        <span>{{ currentPage }} / {{ totalPages }}</span>
        <button :disabled="currentPage === totalPages" @click="currentPage++">下一页</button>
      </div>
    </div>
    <Footer />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import Header from '../components/Header.vue'
import Footer from '../components/Footer.vue'
import { useCartStore } from '../stores/cart'
import { api } from '../api'
import { buildCategoryIndex, toViewProducts } from '../data/adapter'
import { bannerImage } from '../assets/images'

const router = useRouter()
const route = useRoute()
const cartStore = useCartStore()

const categories = ref([]) // 顶级分类，来自 /api/categories
const categoryIndex = ref({ byId: {}, tops: [] })
const allProducts = ref([]) // 来自 /api/products
const loading = ref(false)
const errorMsg = ref('')
const priceRanges = [
  { label: '0-100', min: 0, max: 100 },
  { label: '100-300', min: 100, max: 300 },
  { label: '300-500', min: 300, max: 500 },
  { label: '500以上', min: 500, max: Infinity }
]
const sortOptions = [
  { label: '默认', value: 'default' },
  { label: '销量', value: 'sales' },
  { label: '价格低到高', value: 'price_asc' },
  { label: '价格高到低', value: 'price_desc' }
]

const searchQuery = ref('')
const selectedCategory = ref('')
const selectedPrice = ref('')
const currentSort = ref('default')
const currentPage = ref(1)
const pageSize = 12

// 一次拉全量（当前只有个位数商品），分类按“顶级分类 + 子分类”整体过滤，
// 避免后端只支持单分类精确匹配、点「手机数码」查不到子分类商品的问题。
const loadData = async () => {
  loading.value = true
  errorMsg.value = ''
  try {
    const [tree, res] = await Promise.all([
      api.categories.list(),
      api.products.list({ page: 1, limit: 100 })
    ])
    categoryIndex.value = buildCategoryIndex(tree)
    categories.value = categoryIndex.value.tops
    allProducts.value = toViewProducts(res.products || [], categoryIndex.value)
    applyRouteQuery()
  } catch (e) {
    errorMsg.value = e.message || '商品加载失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

const filteredAll = computed(() => {
  let result = [...allProducts.value]

  if (searchQuery.value) {
    const keyword = searchQuery.value.toLowerCase()
    result = result.filter(p =>
      p.name.toLowerCase().includes(keyword) ||
      (p.subtitle || '').toLowerCase().includes(keyword)
    )
  }

  if (selectedCategory.value) {
    const cat = categoryIndex.value.byId[Number(selectedCategory.value)]
    const groupIds = cat ? cat.groupIds : [Number(selectedCategory.value)]
    result = result.filter(p => groupIds.includes(p.categoryId))
  }

  if (selectedPrice.value) {
    const range = priceRanges.find(r => r.label === selectedPrice.value)
    if (range) {
      result = result.filter(p => p.price >= range.min && p.price < range.max)
    }
  }

  switch (currentSort.value) {
    case 'sales':
      result.sort((a, b) => b.sales - a.sales)
      break
    case 'price_asc':
      result.sort((a, b) => a.price - b.price)
      break
    case 'price_desc':
      result.sort((a, b) => b.price - a.price)
      break
  }

  return result
})

const filteredProducts = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredAll.value.slice(start, start + pageSize)
})

const totalPages = computed(() => {
  return Math.max(1, Math.ceil(filteredAll.value.length / pageSize))
})

const hasActiveFilters = computed(() => {
  return searchQuery.value || selectedCategory.value || selectedPrice.value || currentSort.value !== 'default'
})

const clearFilters = () => {
  searchQuery.value = ''
  selectedCategory.value = ''
  selectedPrice.value = ''
  currentSort.value = 'default'
  currentPage.value = 1
}

const goDetail = (id) => {
  router.push(`/detail/${id}`)
}

const addToCart = (product) => {
  cartStore.addItem(product)
  alert('已加入购物车！')
}

const addToFavorite = (product) => {
  console.log('收藏商品', product.name)
}

const applyRouteQuery = () => {
  if (route.query.search) {
    searchQuery.value = String(route.query.search)
  }
  if (route.query.category) {
    const raw = String(route.query.category)
    // 兼容两种链接写法：?category=5（分类 id）与 ?category=手机数码（分类名）
    const matched = /^\d+$/.test(raw)
      ? raw
      : (categories.value.find(c => c.name === raw)?.id ?? '')
    selectedCategory.value = matched === '' ? '' : String(matched)
  }
}

watch([searchQuery, selectedCategory, selectedPrice, currentSort], () => {
  currentPage.value = 1
})

watch(() => route.query.search, (value) => {
  searchQuery.value = value ? String(value) : ''
  currentPage.value = 1
})

watch(() => route.query.category, () => {
  applyRouteQuery()
  currentPage.value = 1
})

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.list-page {
  padding-top: 184px;
}

.list-banner img {
  width: 100%;
  height: 300px;
  object-fit: cover;
}

.list-content {
  padding: 40px 0;
}

.filter {
  display: flex;
  gap: 40px;
}

.filter-bar {
  background-color: #fff;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.filter-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 15px;
  border-top: 1px solid #eee;
  margin-top: 10px;
}

.result-count {
  font-size: 14px;
  color: #666;
}

.clear-filters {
  padding: 6px 15px;
  border: 1px solid #AA2113;
  background: none;
  color: #AA2113;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
}

.clear-filters:hover {
  background-color: #AA2113;
  color: #fff;
}

.filter-box {
  margin-bottom: 20px;
}

.filter-box h3 {
  font-size: 18px;
  margin-bottom: 15px;
}

.filter-box ul {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
}

.filter-box li {
  padding: 8px 20px;
  background-color: #f5f5f5;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.3s;
}

.filter-box li:hover,
.filter-box li.active {
  background-color: #5EB69C;
  color: #fff;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 40px;
}

.list-tip {
  padding: 60px 0;
  text-align: center;
  color: #999;
  background-color: #fff;
  border-radius: 8px;
  margin-bottom: 40px;
}

.list-tip.error {
  color: #AA2113;
}

.product-item {
  background-color: #fff;
  padding: 20px;
  text-align: center;
  cursor: pointer;
  transition: transform 0.3s, box-shadow 0.3s;
}

.product-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.product-item img {
  width: 100%;
  height: 200px;
  object-fit: cover;
  margin-bottom: 15px;
}

.product-item h3 {
  font-size: 16px;
  margin-bottom: 10px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-item .price {
  font-size: 20px;
  color: #AA2113;
  margin-bottom: 15px;
}

.product-item .price small {
  font-size: 14px;
}

.actions {
  display: flex;
  gap: 10px;
  justify-content: center;
}

.actions button {
  padding: 8px 15px;
  border: 1px solid #5EB69C;
  background-color: #fff;
  color: #5EB69C;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.3s;
}

.actions button:hover {
  background-color: #5EB69C;
  color: #fff;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
}

.pagination button {
  padding: 8px 20px;
  border: 1px solid #ddd;
  background-color: #fff;
  cursor: pointer;
  border-radius: 4px;
}

.pagination button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination button:hover:not(:disabled) {
  background-color: #5EB69C;
  color: #fff;
  border-color: #5EB69C;
}

@media (max-width: 1024px) {
  .product-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .list-page {
    padding-top: 0;
  }

  .list-banner img {
    height: 150px;
  }

  .product-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }

  .product-item {
    padding: 10px;
  }

  .product-item img {
    height: 120px;
  }

  .product-item h3 {
    font-size: 12px;
  }

  .product-item .price {
    font-size: 16px;
  }

  .filter-box ul {
    gap: 8px;
  }

  .filter-box li {
    padding: 6px 12px;
    font-size: 12px;
  }

  .pagination {
    flex-wrap: wrap;
    gap: 10px;
  }
}
</style>
