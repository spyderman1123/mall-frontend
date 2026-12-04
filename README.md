# 小兔鲜电商项目 - 前端

## 项目简介

基于 Vue 3 + Vite 的电商前端，实现商品浏览、商品详情、购物车、登录注册、订单管理等核心流程，与后端 [mall-api](https://github.com/spyderman1123/mall-api) 配套使用。

## 技术栈

| 层 | 选型 |
| --- | --- |
| 框架 | Vue 3（组合式 API + `<script setup>`） |
| 构建 | Vite 5 |
| 状态管理 | Pinia（`cart` / `user` / `order` / `address` 四个 store） |
| 路由 | Vue Router 4 |
| 请求 | 原生 `fetch`，封装在 `src/api/index.js` |
| 样式 | 组件内 `<style scoped>` + `assets/css/iconfont.css` |

> 没有用 axios，也没有引入 UI 组件库——请求和样式都是手写的。

## 启动

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # 产物在 dist/
```

## 与后端联调

开发环境不需要改任何配置。`vite.config.js` 里已经把 `/api` 代理到 `http://localhost:3000`：

```js
proxy: { '/api': { target: 'http://localhost:3000', changeOrigin: true } }
```

所以本地联调只要把后端跑起来：

```bash
# 在 mall-api 目录
npm run db:init && npm start
```

生产/预览环境用环境变量指定后端地址（见 `.env.example`）：

```bash
VITE_API_BASE_URL=https://your-api.example.com/api
```

`src/api/index.js` 的取值顺序是：`VITE_API_BASE_URL` → 开发环境用 `/api` 走代理 → 兜底旧 Railway 地址。

## 目录结构

```
src/
├── api/index.js         # 所有接口封装，统一处理 token 与 401 跳转
├── components/          # Header / Footer / Category / 各类推荐位
├── views/               # 首页、列表、详情、购物车、登录、订单
├── stores/              # Pinia：cart / user / order / address
├── router/index.js
├── data/products.js     # 早期写死的静态数据（已由接口替代，保留作参考）
└── assets/uploads/      # 商品与 banner 图片
```

## 已知问题

- Vercel 上的在线演示依赖旧的 Railway 后端，该服务可能已失效；重新部署请在 Vercel 配 `VITE_API_BASE_URL`。
- `sql/` 目录下的建表脚本是早期手写的 MySQL 结构，与当前 `mall-api` 使用的 PostgreSQL 模型不完全一致，以 Sequelize 模型为准。
- `src/data/products.js` 仍留有一份静态商品数据，页面已改为走接口，未清理。
