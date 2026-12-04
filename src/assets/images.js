// 图片必须用 import 引入，Vite 才会在构建时改写成带 hash 的产物路径。
// 直接写 '/src/assets/...' 字符串只在开发服务器下有效，构建后会 404。
import banner1 from './uploads/banner1.png'
import freshLeft from './uploads/fresh_left.png'
import kitchenLeft from './uploads/kitchen_left.png'
import homeLeft from './uploads/home_left.png'
import clothesLeft from './uploads/colthes_left.png'

export const bannerImage = banner1

// 顶级分类 id -> 左侧大图
export const categoryLeftById = {
  1: clothesLeft,
  2: kitchenLeft,
  3: homeLeft,
  4: freshLeft
}

export const defaultCategoryLeft = freshLeft
