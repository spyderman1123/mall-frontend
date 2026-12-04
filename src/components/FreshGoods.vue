<template>
  <div class="w fresh">
    <div class="box-hd">
      <h2>{{ title }}<small>{{ subtitle }}</small></h2>
      <router-link to="/list">{{ link }} <span class="iconfont icon-arrow-right-bold"></span></router-link>
    </div>
    <div class="box-bd">
      <ul>
        <li v-for="product in products" :key="product.id" @click="goDetail(product.id)">
          <a href="javascript:void(0)">
            <img :src="product.image" :alt="product.name">
            <h3 class="title">{{ product.name }}</h3>
            <p class="price"><small>¥</small>{{ product.price }}</p>
            <button class="add-cart" @click.stop="addToCart(product)">加入购物车</button>
          </a>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'
import { api } from '../api'
import { toViewProducts } from '../data/adapter'

const router = useRouter()
const cartStore = useCartStore()

defineProps({
  title: {
    type: String,
    required: true
  },
  subtitle: {
    type: String,
    default: ''
  },
  link: {
    type: String,
    default: '查看全部'
  }
})

// 新品来自后端 /api/products/new
const products = ref([])

const loadProducts = async () => {
  try {
    const list = await api.products.new()
    products.value = toViewProducts(list).slice(0, 4)
  } catch (e) {
    console.warn('新品加载失败', e)
  }
}

onMounted(loadProducts)

const goDetail = (id) => {
  router.push(`/detail/${id}`)
}

const addToCart = (product) => {
  cartStore.addItem(product)
  alert(`已添加 ${product.name} 到购物车`)
}
</script>

<style scoped>
.fresh {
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

.box-hd a {
  font-size: 16px;
  color: #A1A1A1;
}

.box-hd a:hover {
  color: #5EB69C;
}

.box-bd ul {
  display: flex;
  justify-content: space-between;
}

.box-bd ul li {
  width: 304px;
  height: 404px;
  background-color: #EEF9F4;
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
  width: 304px;
  height: 304px;
}

.box-bd ul li .title {
  margin: 18px 0 15px;
  font-size: 20px;
  padding: 0 25px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.box-bd ul li .price {
  font-size: 22px;
  color: #AA2113;
}

.box-bd ul li .price small {
  font-size: 18px;
}

.box-bd ul li .add-cart {
  display: none;
  width: 100%;
  padding: 10px 0;
  background-color: #5EB69C;
  color: #fff;
  border: none;
  font-size: 14px;
  cursor: pointer;
  margin-top: 10px;
}

.box-bd ul li:hover .add-cart {
  display: block;
}

.box-bd ul li .add-cart:hover {
  background-color: #4a9f89;
}
</style>
