<template>
  <div class="w hot">
    <div class="box-hd">
      <h2>人气推荐<small>热门榜单 畅销好物</small></h2>
    </div>
    <div class="box-bd">
      <ul>
        <li v-for="product in products" :key="product.id" @click="goDetail(product.id)">
          <a href="javascript:void(0)">
            <img :src="product.image" :alt="product.name">
            <h3 class="title">{{ product.name }}</h3>
            <p class="price"><small>¥</small>{{ product.price }}</p>
          </a>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../api'
import { toViewProducts } from '../data/adapter'

const router = useRouter()

const goDetail = (id) => {
  router.push(`/detail/${id}`)
}

// 人气推荐来自后端 /api/products/hot
const products = ref([])

const loadProducts = async () => {
  try {
    const list = await api.products.hot()
    products.value = toViewProducts(list)
  } catch (e) {
    console.warn('热门商品加载失败', e)
  }
}

onMounted(loadProducts)
</script>

<style scoped>
.hot {
  margin-bottom: 60px;
}

.box-hd {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 112px;
}

.box-hd h2 {
  font-size: 30px;
}

.box-hd h2 small {
  font-size: 16px;
  color: #A1A1A1;
  margin-left: 30px;
}

.box-bd ul {
  display: flex;
  justify-content: space-between;
}

.box-bd ul li {
  width: 240px;
  height: 320px;
  background-color: #fff;
  text-align: center;
  cursor: pointer;
  transition: transform 0.3s, box-shadow 0.3s;
}

.box-bd ul li:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.box-bd ul li a {
  display: block;
  height: 100%;
}

.box-bd ul li img {
  width: 240px;
  height: 240px;
}

.box-bd ul li .title {
  margin: 15px 0 10px;
  font-size: 16px;
  padding: 0 15px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.box-bd ul li .price {
  font-size: 18px;
  color: #AA2113;
}

.box-bd ul li .price small {
  font-size: 14px;
}
</style>
