# JellyFolio 前端开发交接文档（Human & AI Agent Guide）

> 本文档面向接手 `web/` 前端优化与迭代的开发者及 AI Coding Agent（Claude Code / Cursor / Codex / Antigravity / Windsurf 等）。
> **给 AI Agent 的建议**：在修改任何代码前，请先通读本文档，再按需阅读 `web/lib/queries.ts`、`web/lib/types.ts`、`web/app/globals.css`。

### 给朋友的 AI Agent 开场提示词（可直接复制）

```text
请先阅读 web/HANDOFF.md 了解 JellyFolio 前端架构、设计系统、数据契约和红线约束。
我们的修改范围严格限定在 web/ 目录内。每次完成功能改动后，请运行 `npm --prefix web run build` 验证 TypeScript 和生产构建通过。
```

---

## 1. 项目概览与架构

- **产品定位**：JellyFolio 是一个面向 Jellycat 收藏者的检索与二级市场估值平台（在线演示：https://jellyfolio.vercel.app ，目标域名见 `web/lib/site.ts`）。
- **架构模式**：**Next.js 前端 + Supabase（BaaS）直连**，没有独立自建的后端服务器。
  - 前端在服务端组件（SSR / ISR）与客户端组件中通过 `web/lib/supabase.ts` 和 `web/lib/queries.ts` 直接调用 Supabase 的只读表和 PostgreSQL RPC 函数。
  - 数据采集、清洗和估值快照刷新由项目负责人维护（离线脚本 + Supabase SQL），前端开发者**不需要碰爬虫或数据库运维**。
- **技术栈**：
  - Next.js `16.2.3`（App Router + Turbopack）
  - React `19.2.4` + TypeScript `5`
  - Tailwind CSS `v4`（`@tailwindcss/postcss`）
  - 图标：`lucide-react`
  - 图表：`recharts`
  - 数据源：`@supabase/supabase-js`

---

## 2. 本地 3 分钟启动

环境要求：**Node.js 20+**、`npm`

```bash
git clone https://github.com/HUIYULEO/Jellyfolio.git
cd Jellyfolio/web
npm install
cp .env.local.example .env.local
```

向项目负责人索取以下环境变量，填入 `web/.env.local`：

| 变量名 | 必填 | 说明 |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | 是 | Supabase 项目 URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 是 | Supabase 公开只读 `anon` / `publishable` Key |
| `NEXT_PUBLIC_SITE_URL` | 否 | 站点域名，默认 `https://jellyfolio.me` |
| `NEXT_PUBLIC_CONTACT_EMAIL` | 否 | 联系与 DMCA 邮箱，默认 `hello@jellyfolio.me` |
| `NEXT_PUBLIC_PHOTO_SUBMIT_URL` | 否 | 外部收集用户实拍图的表单链接（不填则自动回退为邮件弹窗） |

启动与常用命令（在 `web/` 目录下执行）：

```bash
npm run dev     # 本地开发：http://localhost:3000
npm run build   # 生产构建（含 TypeScript 校验与静态页面预渲染，提 PR 前必跑）
npm run start   # 本地运行生产产物
npm run lint    # ESLint 检查
```

---

## 3. 协作边界与硬性红线（Agent 必读）

1. **目录边界**：
   - 前端改动**只修改 `web/` 目录**。
   - 不要改动 `db/` 下的 SQL 文件或其他非 `web/` 目录。如果新功能需要新增数据库查询/筛选/排序能力，请列出期望的 RPC 名称、入参和返回字段，提给后端/数据负责人添加。
2. **严禁出现特定第三方交易平台名称**：
   - **任何面向用户的文案、标题、Meta 描述、免责声明、按钮、空状态提示中都不要出现 `eBay` 字样**。
   - 统一使用 `online marketplace`、`online market`、`secondary market`、`verified historical sales` 等中性表述。
3. **品牌名统一**：
   - 统一使用 **`JellyFolio`**（不要使用历史旧名 `Jellyworth`）。
   - 站点域名、联系邮箱和投稿链接统一从 `web/lib/site.ts` 读取，不要在组件里硬编码。
4. **安全红线**：
   - `web/` 中**绝对禁止**引入或提交 `SUPABASE_SERVICE_ROLE_KEY` 或任何私人爬虫 Token。
   - 不要提交 `.env.local`（已被 `.gitignore` 忽略）。

---

## 4. 目录与代码地图（`web/`）

### 页面路由（`web/app/`）

| 路由 / 文件 | 渲染模式 | 职责说明 |
| --- | --- | --- |
| `app/layout.tsx` | Server | 根布局，加载 `Fraunces` + `Plus Jakarta Sans` 字体、挂载 `Navbar` 和 `Footer` |
| `app/globals.css` | CSS | Tailwind v4 `@theme` 设计 Token、天空蓝背景层、卡片阴影与动效 |
| `app/page.tsx` | Server (ISR `3600s`) | 首页：Hero 搜索、全站统计、三榜热点（`TrendingSpotlight`）、分类精选展示（`CollectionShowcase`）、iOS Waitlist CTA |
| `app/search/page.tsx` | Client (`<Suspense>`) | 分类探索与排序页：分类胶囊切换、按估值/涨幅/销量排序、分页 `Load more`、骨架屏 |
| `app/product/[sku]/page.tsx` | Dynamic Server (ISR `3600s`) | 单品详情页：动态 SEO Meta、头图与社区投稿按钮、估值主卡、三项指标卡、价格趋势图、规格表、同系列尺码对比、最近成交列表 |
| `app/methodology/page.tsx` | Static | 估值方法论说明页（90 天窗口、IQR 离群值过滤、置信度分级） |
| `app/privacy/page.tsx` | Static | 隐私政策页 |
| `app/terms/page.tsx` | Static | 服务条款与免责声明页 |
| `app/sitemap.ts` | Static (ISR `86400s`) | 动态站点地图（按 1,000 条/批分页拉取全部 4,300+ SKU，避免 PostgREST 截断） |
| `app/robots.ts` | Static | 搜索引擎索引规则 |

### 组件清单（`web/components/`）

- **布局与导航**：`Navbar.tsx`（吸顶导航）、`Footer.tsx`（多栏结构化页脚）
- **搜索与发现**：`SearchBar.tsx`（防抖实时检索 + 缩略图下拉 + 快捷推荐词）、`TrendingSpotlight.tsx`（Most Valuable / Top Gainers / Most Traded 榜单）、`CollectionShowcase.tsx`（首页分类精选画廊）、`ProductCard.tsx`（通用商品卡片）
- **单品详情**：`ProductImage.tsx`（统一图片组件，带 `unoptimized`、`no-referrer` 和 `onError` 占位）、`SharePhotoButton.tsx`（用户实拍图投稿按钮/弹窗）、`PriceHero.tsx`（公允估值主卡）、`StatsRow.tsx`（NWT 中位数 / 价格区间 / 官方零售价）、`PriceChart.tsx`（Recharts 折线面积图 / 稀疏散点图）、`ProductSpecs.tsx`（规格参数）、`SizeVariants.tsx`（同系列尺寸横向对比）、`RecentSales.tsx`（最近成交记录列表）、`ConfidenceBadge.tsx`（高/中/低置信度徽章）、`RetiredBadge.tsx`（停产徽章）
- **增长转化**：`WaitlistForm.tsx`（iOS App 候补邮箱表单，支持浅/深主题变体）

### 工具与数据层（`web/lib/`）

- `lib/supabase.ts` — Supabase 单例客户端（`persistSession: false`）
- `lib/queries.ts` — 所有读取型数据查询封装（**前端唯一的数据请求入口**）
- `lib/types.ts` — 所有 RPC 返回类型定义（与数据库 `db/02_rpc.sql` / `db/03_optimizations.sql` 对齐）
- `lib/format.ts` — 金额（`formatPrice`）与短日期（`formatShortDate`）统一格式化
- `lib/site.ts` — 站点 URL、联系邮箱、投稿与 DMCA `mailto:` 构造工具

---

## 5. 数据契约（API / Supabase RPC）

前端所有查询都在 `web/lib/queries.ts` 中定义，返回类型见 `web/lib/types.ts`：

| 方法（`queries.ts`） | 对应 Supabase RPC / 表 | 用途与说明 |
| --- | --- | --- |
| `searchProducts(q, lim = 8)` | `rpc("search_products")` | 关键词 / SKU 前缀 / 多词乱序 / `pg_trgm` 模糊搜索；有估值的商品自动靠前 |
| `getProduct(sku)` | `from("products").select(...)` | 获取单品基础规格、分类、描述、图片与零售价 |
| `getValuation(sku)` | `rpc("get_valuation")` | 返回 90 天估值（`median_price` / `avg` / `min` / `max` / `sale_count`）、`nwt_median`、`confidence`、`retail_change_pct` 及同 `base_name` 下的 `variants[]` |
| `getSales(sku, lim = 20, off = 0)` | `rpc("get_sales")` | 按成交时间倒序分页获取历史成交记录（含 `sold_price`、`condition`、`ended_at`、`title`、`url`） |
| `getTrending(sort, lim = 6)` | `rpc("get_trending")` | 获取 `sale_count >= 5` 的热门榜单；`sort` 支持 `"price"` \| `"sales"` \| `"appreciation"` |
| `getProductsByCategory(cat, sort, lim = 30, off = 0)` | `rpc("get_products_by_category")` | 按分类分页查询并排序，有估值商品排前面（含 `PGRST202` 降级兜底） |
| `getStats()` | `rpc("get_stats")` | 获取全站商品总数、停产数、追踪成交总数、高置信度估值数及最后更新时间 |

**写入接口（唯一）**：
- `WaitlistForm.tsx` 直接对 `waitlist` 表执行 `supabase.from("waitlist").insert({ email, source, referrer })`（依赖数据库 RLS：允许匿名 `INSERT`，禁止匿名 `SELECT`；错误码 `23505` 重复邮箱按成功处理）。

**数据现状提醒**：
- 目前数据库共有 **4,300+ 个 SKU**，其中约 **220+ 个高置信度估值（`sale_count >= 5`）**、**450+ 个有近期成交记录**。
- 因此绝大多数长尾商品页会返回 `median_price: null` 或空 `sales`，**任何新设计的卡片/列表/详情模块都必须优雅处理 `null` 与空数据状态**（金额统一走 `formatPrice()`，为 `null` 时返回 `"—"`）。

---

## 6. 设计系统规范（务必注意 Token 命名）

设计系统定义在 `web/app/globals.css`，主题为 **Bright Jellycat London Sky & Gallery White**：

> **重要提醒**：Tailwind CSS Token 沿用了 `--color-warm-*` 命名（方便整体换肤），但**实际视觉色板是明亮的画廊白 + Jellycat 标志性天空蓝 + 港湾海军蓝**，请不要被 `warm` 名字误导去硬编码棕色/橙色！

- **表面与文字色**：
  - `bg-warm-50`（`#fbfdfe` 画廊白主底色）、`bg-warm-100`（`#f0f6f8` 雾蓝浅底）、`border-warm-200`（`#dce8ec`）
  - `text-warm-900`（`#142936` 主标题深海军蓝）、`text-warm-700`（`#46606e` 正文次级文字）
  - `warm-500` / `warm-600`（`#0e839c` / `#0a687d` Jellycat 天空蓝强调色）
- **语义色**：
  - 涨幅 / NWT / 高置信度：`text-moss`（`#12805c`）+ `bg-moss-soft`（`#e6f7f1`）
  - 停产（Retired）/ 下跌：`text-coral`（`#d13d58`）+ `bg-coral-soft`（`#fdedf0`）
- **特色背景与阴影工具类**（定义在 `globals.css`）：
  - `.bg-sky-stage`（首页/顶部天空蓝柔光舞台）
  - `.bg-ocean-cta`（深海蓝高对比 CTA 卡片）
  - `.card-elevated` / `.card-elevated-hover` / `.reveal-up`
- **双字体体系**：
  - 标题：`font-serif`（**Fraunces**）
  - 正文与 UI：`font-sans`（**Plus Jakarta Sans**）
  - 所有价格、数量、百分比、SKU 请加 `tabular-nums` 保持数字对齐。

---

## 7. 已知技术约束与避坑指南

1. **商品图片一律使用 `<ProductImage>`，保持 `unoptimized: true`**：
   - `web/next.config.ts` 中已设置 `images: { unoptimized: true }`。原因：
     1. 绕开 Next.js 16 `/_next/image` 在本地代理 Fake-IP 下的私有 IP 拦截报错；
     2. 避免上线 Vercel 免费版超出每月 1,000 张源图优化额度（商品数已超过 4,300）；
     3. 源图本身已是压缩过的 `*_sm.webp`。
   - `<ProductImage>` 内置了 `referrerPolicy="no-referrer"` 和 `onError` 优雅占位，不要退回原生 `<img>` 或裸 `next/image`。
2. **`useSearchParams()` 必须包裹在 `<Suspense>` 中**：
   - 在 Next.js 16 中，Client Component 页面若直接调用 `useSearchParams()` 而没有 `<Suspense>` 边界，`npm run build` 会直接报错。参考 `web/app/search/page.tsx` 的拆分模式。
3. **Recharts 图表不要用 `<ResponsiveContainer>`**：
   - Next.js SSR 下 `ResponsiveContainer` 容易报宽高为 0 的警告/错位，继续沿用 `PriceChart.tsx` 中的 `ResizeObserver`（`useContainerWidth`）模式。
4. **不要在 `page.tsx` 去掉 Supabase 请求的 `.catch()` 兜底**：
   - `app/page.tsx` 会在构建期预渲染静态 HTML，保留 `.catch()` 可确保网络偶发抖动时构建不会中断。

---

## 8. 推荐的前端迭代方向（Backlog）

按产品价值从高到低，以下功能全部可以**纯前端独立完成**（无需改动后端数据库）：

1. **免登录版「我的收藏总身价计算器（My Collection / Portfolio）」**（高传播、高留存）
   - 基于 `localStorage` 存储用户收藏的 SKU 列表（支持选数量、成色 NWT/Used、入手价）；
   - 自动汇总总当前市值、较零售价总盈亏、最贵单品、停产占比；
   - 增加「生成分享卡片图」（HTML Canvas / `html-to-image`），方便用户晒图到小红书 / Instagram / Reddit。
2. **搜索与筛选体验升级**
   - 在 `/search` 支持关键词结果页（如 `/search?q=bunny`，回车即可查看完整搜索结果列表，而不仅限于下拉 8 条）；
   - 增加「仅看已停产（Retired only）」「仅看已有估值」等前端筛选开关；
   - `SearchBar` 增加键盘上下方向键 + Enter 快捷选择。
3. **单品详情页体验与传播优化**
   - 增加动态 OpenGraph 分享卡片（`web/app/product/[sku]/opengraph-image.tsx`），让链接发到社交平台时自带商品名 + 当前估值 + 停产标签；
   - `RecentSales` 支持点击展开更多成交记录（后端 `getSales` 已经支持 `limit` / `offset` 分页）；
   - 对比功能（选 2～3 只 Jellycat 横向对比估值、涨幅与尺寸）。
4. **移动端与细节打磨**
   - 移动端导航抽屉 / 底部快捷搜索入口；
   - 详情页加载态（`web/app/product/[sku]/loading.tsx`）和优雅 404 页面（`web/app/not-found.tsx`）；
   - 无障碍（focus ring、ARIA 标签）与 Core Web Vitals 细节优化。

---

## 9. 提交流程建议

1. 从 `main` 切出功能分支（如 `feat/portfolio-calculator` 或 `ui/search-filters`）；
2. 开发完成后在 `web/` 下运行 `npm run lint` 与 `npm run build` 确保零错误；
3. 提交 PR 到 `main`（合入 `main` 后 Vercel 会自动触发生产构建与部署）。
