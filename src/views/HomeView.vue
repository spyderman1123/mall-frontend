<template>
  <div class="home">
    <Header />
    <BackTop />
    <Entry />
    <FreshGoods title="新鲜好物" subtitle="新鲜出炉 品质靠谱" link="查看全部" />
    <HotRecommend />
    <Category
      v-for="section in sections"
      :key="section.id"
      :title="section.name"
      :category-id="section.id"
      :products="section.products"
    />
    <Footer />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import Header from '../components/Header.vue'
import Footer from '../components/Footer.vue'
import BackTop from '../components/BackTop.vue'
import Entry from '../components/Entry.vue'
import FreshGoods from '../components/FreshGoods.vue'
import HotRecommend from '../components/HotRecommend.vue'
import Category from '../components/Category.vue'
import { api } from '../api'
import { buildCategoryIndex, toViewProducts } from '../data/adapter'

// 首页分类板块全部来自后端：分类树 + 每个顶级分类下的商品
const sections = ref([])

const loadSections = async () => {
  try {
    const [tree, list] = await Promise.all([
      api.categories.list(),
      api.products.list({ page: 1, limit: 100 }).then((res) => res.products || [])
    ])

    const index = buildCategoryIndex(tree || [])
    const products = toViewProducts(list, index)

    sections.value = index.tops
      .map((top) => ({
        id: top.id,
        name: top.name,
        // 顶级分类下的商品 = 直接挂在该分类 + 挂在其子分类
        products: products.filter(
          (p) => p.categoryId === top.id || index.byId[p.categoryId]?.parentId === top.id
        )
      }))
      .filter((section) => section.products.length > 0)
  } catch (e) {
    console.warn('首页分类板块加载失败', e)
    sections.value = []
  }
}

onMounted(loadSections)
</script>

<style scoped>
.home {
  background-color: #f5f5f5;
  padding-top: 184px;
}
</style>
