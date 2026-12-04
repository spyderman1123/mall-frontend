<template>
  <div class="entry">
    <div class="w">
      <div class="category" @mouseleave="leaveCategory">
        <ul>
          <li
            v-for="(item, index) in tops"
            :key="item.id"
            @mouseenter="enterCategory(index)"
            :class="{ active: currentIndex === index }"
          >
            <p>
              <router-link :to="`/list?category=${item.id}`">{{ item.name }}</router-link>
              <router-link
                v-for="child in item.children"
                :key="child.id"
                :to="`/list?category=${child.id}`"
              >{{ child.name }}</router-link>
            </p>
            <span class="iconfont icon-arrow-right-bold"></span>
          </li>
        </ul>
      </div>
      <div class="banner">
        <ul class="banner-list">
          <li v-for="(banner, index) in banners" :key="index" v-show="currentBanner === index">
            <router-link to="/list">
              <img :src="banner" alt="">
            </router-link>
          </li>
        </ul>
        <ul class="circle" v-if="banners.length > 1">
          <li
            v-for="(_, index) in banners"
            :key="index"
            :class="{ active: currentBanner === index }"
            @click="currentBanner = index"
          ></li>
        </ul>
        <a href="#" class="prev" v-if="banners.length > 1" @click.prevent="prevBanner">
          <span class="iconfont icon-arrow-left-bold"></span>
        </a>
        <a href="#" class="next" v-if="banners.length > 1" @click.prevent="nextBanner">
          <span class="iconfont icon-arrow-right-bold"></span>
        </a>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { api } from '../api'
import { bannerImage } from '../assets/images'

// 顶部巨型分类菜单改为读取后端分类树
const tops = ref([])

const loadCategories = async () => {
  try {
    const tree = await api.categories.list()
    tops.value = (tree || []).map((top) => ({
      id: top.id,
      name: top.name,
      children: (top.children || []).slice(0, 2)
    }))
  } catch (e) {
    console.warn('分类加载失败', e)
    tops.value = []
  }
}

const currentIndex = ref(-1)
const currentBanner = ref(0)
const banners = ref([bannerImage])

let timer = null

const enterCategory = (index) => {
  currentIndex.value = index
}

const leaveCategory = () => {
  currentIndex.value = -1
}

const prevBanner = () => {
  currentBanner.value = currentBanner.value === 0 ? banners.value.length - 1 : currentBanner.value - 1
}

const nextBanner = () => {
  currentBanner.value = (currentBanner.value + 1) % banners.value.length
}

const startAutoPlay = () => {
  if (banners.value.length < 2) return
  timer = setInterval(() => {
    nextBanner()
  }, 3000)
}

onMounted(() => {
  loadCategories()
  startAutoPlay()
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<style scoped>
.entry {
  height: 684px;
  background-color: #f5f5f5;
  margin-top: -184px;
  padding-top: 184px;
}

.entry .w {
  position: relative;
  height: 100%;
}

.category {
  position: absolute;
  top: 184px;
  left: 0;
  z-index: 99;
  width: 250px;
  height: 500px;
  background: rgba(0, 0, 0, 0.42);
}

.category ul li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 50px;
  padding: 0 12px 0 29px;
  color: #fff;
  cursor: pointer;
  transition: background-color 0.3s;
}

.category ul li:hover,
.category ul li.active {
  background-color: #00BE9A;
}

.category ul li a {
  color: #fff;
  font-size: 14px;
}

.category ul li a:first-child {
  font-size: 16px;
  margin-right: 10px;
}

.banner {
  position: relative;
  margin-left: 250px;
  height: 100%;
}

.banner-list {
  height: 100%;
}

.banner-list li {
  position: absolute;
  top: 184px;
  left: 0;
  width: 100%;
  height: 500px;
}

.banner-list li img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.circle {
  display: flex;
  position: absolute;
  bottom: 20px;
  right: 20px;
}

.circle li {
  width: 14px;
  height: 14px;
  background-color: rgba(255, 255, 255, 0.5);
  border-radius: 50%;
  margin: 0 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.circle li:hover,
.circle li.active {
  box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.5);
  background-color: #fff;
}

.next,
.prev {
  position: absolute;
  top: calc(184px + 50%);
  width: 40px;
  height: 60px;
  background-color: rgba(0, 0, 0, 0.5);
  margin-top: -30px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.prev {
  left: 0;
}

.next {
  right: 0;
}

.next span,
.prev span {
  color: #fff;
  font-size: 35px;
}
</style>
