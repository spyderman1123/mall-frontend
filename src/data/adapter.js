// 把后端 /api/products 返回的商品结构，转换成页面组件原本使用的结构，
// 这样视图层只认一份数据形状，换后端字段时只需要改这里。
import fallbackImage from '../assets/uploads/goods1.png'

/**
 * 后端分类树 -> 索引
 * byId[categoryId] = { id, name, parentId, parentName, groupIds }
 * tops = [{ id, name }] 顶级分类
 */
export const buildCategoryIndex = (tree = []) => {
  const byId = {}
  const tops = []

  tree.forEach((top) => {
    const children = top.children || []
    const groupIds = [top.id, ...children.map((c) => c.id)]
    tops.push({ id: top.id, name: top.name })
    byId[top.id] = {
      id: top.id,
      name: top.name,
      parentId: null,
      parentName: top.name,
      groupIds
    }
    children.forEach((child) => {
      byId[child.id] = {
        id: child.id,
        name: child.name,
        parentId: top.id,
        parentName: top.name,
        groupIds: [child.id]
      }
    })
  })

  return { byId, tops }
}

/** 单个商品：后端字段 -> 视图字段 */
export const toViewProduct = (p, categoryIndex = { byId: {} }) => {
  if (!p) return null

  const cat = categoryIndex.byId ? categoryIndex.byId[p.categoryId] : null
  const rawImages = Array.isArray(p.images) && p.images.length ? p.images : [p.mainImage]
  const images = rawImages.filter(Boolean)
  const finalImages = images.length ? images : [fallbackImage]

  return {
    id: p.id,
    name: p.name,
    subtitle: p.subtitle || '',
    price: Number(p.price),
    originalPrice: p.originalPrice === null || p.originalPrice === undefined ? null : Number(p.originalPrice),
    stock: p.stock === null || p.stock === undefined ? 0 : p.stock,
    sold: p.soldCount || 0,
    sales: p.soldCount || 0,
    rating: p.rating === null || p.rating === undefined ? 0 : Number(p.rating),
    categoryId: p.categoryId,
    category: cat ? cat.parentName : '',
    subcategory: cat ? cat.name : '',
    groupIds: cat ? cat.groupIds : [p.categoryId],
    image: p.mainImage || finalImages[0],
    images: finalImages,
    description: p.description || '',
    isHot: !!p.isHot,
    isNew: !!p.isNew,
    features: [
      p.subtitle,
      p.isHot ? '热销推荐' : '',
      p.isNew ? '新品上架' : ''
    ].filter(Boolean)
  }
}

export const toViewProducts = (list = [], categoryIndex) =>
  list.map((p) => toViewProduct(p, categoryIndex)).filter(Boolean)

/** 单条评价：后端字段 -> 视图字段 */
export const toViewReview = (r) => ({
  id: r.id,
  user: r.isAnonymous ? '匿名用户' : `用户 ${r.userId}`,
  rating: r.rating,
  content: r.content || '该用户没有填写评价内容',
  date: (r.createdAt || '').slice(0, 10)
})
