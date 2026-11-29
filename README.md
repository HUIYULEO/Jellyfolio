# Jellyfolio

> Find the hidden value in your Jellycat collection.

在线访问：[https://jellyfolio.vercel.app](https://jellyfolio.vercel.app)

Jellyfolio 是一个面向 Jellycat 收藏者的检索与二级市场估值 Web 应用，基于历史成交记录提供单品市场估值、停产溢价追踪、价格分布可视化与多尺寸对比。

## 核心功能

- **智能检索与分类浏览**
  - 支持按名称、SKU 前缀、多关键词及 `pg_trgm` 模糊匹配快速检索。
  - 支持按热门系列分类（Bunnies、Jungle & Safari、Woodland Animals、Farmyard、Amuseables Food & Drink、Dragons & Dinosaurs）筛选，并提供按估值、涨幅、销量排序与分页加载。
- **市场估值与置信度评估**
  - 基于 90 天滚动成交窗口计算市场中位数、均价、价格区间及全新带吊牌（NWT）参考价。
  - 内置 IQR 离群值过滤逻辑，并按样本量自动标注高 / 中 / 低置信度等级。
- **单品详情与价格分析**
  - 展示市场估值概览、相对官方零售价的涨跌幅、停产（Retired）标识与完整规格参数。
  - 提供历史成交价格图表、最近成交明细以及同系列不同尺寸变体的价格横向对比。
- **市场动态与收录概览**
  - 首页实时汇总全站收录款数、已停产款式数与成交记录总数，展示热门高价、高涨幅与高活跃度榜单。
- **SEO 与渲染优化**
  - 基于 Next.js App Router 实现动态页面 Metadata、自动生成 `sitemap.xml` / `robots.txt` 以及页面级 ISR 缓存。

## 技术栈

| 层级 | 技术选型 |
| --- | --- |
| 框架 | Next.js 16 (App Router) / React 19 / TypeScript |
| 样式与图标 | Tailwind CSS v4 / Lucide React |
| 数据可视化 | Recharts |
| 数据库与接口 | Supabase (PostgreSQL, RPC, `pg_trgm`, RLS) |

## 目录结构

```text
Jellyfolio/
├── web/                        # Next.js 前端应用
│   ├── app/                    # 页面路由（首页、分类搜索页、单品详情页、SEO 路由）
│   │   ├── page.tsx            # 首页与市场热点榜单
│   │   ├── search/page.tsx     # 分类浏览与排序筛选页
│   │   ├── product/[sku]/      # 单品估值详情页
│   │   ├── sitemap.ts          # 动态站点地图
│   │   └── robots.ts           # 搜索引擎索引规则
│   ├── components/             # UI 与业务组件（搜索栏、估值卡片、价格图表、成交列表等）
│   └── lib/                    # Supabase 客户端、数据查询封装、类型定义与格式化工具
└── db/                         # Supabase PostgreSQL Schema 与 RPC 函数
    ├── schema.sql              # 核心数据表、索引、触发器与基础 RLS
    ├── 02_rpc.sql              # 搜索、估值、榜单与统计 RPC 函数
    ├── 03_waitlist.sql         # Waitlist 表与匿名提交策略
    ├── 03_optimizations.sql    # pg_trgm 索引、模糊搜索与分类分页优化
    └── 04_valuation_refresh.sql # 90 天 IQR 估值快照刷新函数
```

## 快速开始

### 环境要求

- Node.js 20+
- npm

### 1. 安装依赖

```bash
git clone https://github.com/HUIYULEO/Jellyfolio.git
cd Jellyfolio/web
npm install
```

### 2. 配置环境变量

复制环境变量模板并填写对应的 Supabase 配置：

```bash
cp .env.local.example .env.local
```

| 变量名 | 必填 | 说明 |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | 是 | Supabase 项目 URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 是 | Supabase 公开 `anon` Key |
| `NEXT_PUBLIC_SITE_URL` | 否 | 站点域名，用于生成 `sitemap.xml` 与 `robots.txt`（默认 `https://jellyfolio.app`） |

### 3. 启动开发服务器

```bash
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 预览应用。

### 常用命令

在 `web/` 目录下执行：

```bash
npm run dev     # 启动本地开发服务器
npm run build   # 构建生产版本
npm run start   # 运行生产构建产物
npm run lint    # 执行 ESLint 检查
```

## 数据库结构与核心 RPC

按以下顺序在 Supabase SQL Editor 中执行 `db/` 目录下的 SQL 文件：

1. `db/schema.sql` — 创建 `products`、`ebay_sales`、`price_snapshots`、`user_collections` 表及索引
2. `db/02_rpc.sql` — 创建前端调用的核心 PostgreSQL RPC 函数
3. `db/03_waitlist.sql` — 创建 `waitlist` 表与行级安全（RLS）策略
4. `db/03_optimizations.sql` — 启用 `pg_trgm` 扩展并优化模糊检索、NWT 估值窗口与分类分页查询
5. `db/04_valuation_refresh.sql` — 创建 `refresh_price_snapshots_90d()` 快照汇总函数（可结合 `pg_cron` 定时执行）

主要 RPC 接口：

- `search_products(q, lim)` — 关键词 / SKU / 模糊搜索
- `get_valuation(p_sku)` — 获取单品 90 天估值、NWT 估价、置信度与同系列尺寸变体
- `get_sales(p_sku, lim, off)` — 分页获取单品历史成交记录
- `get_trending(p_sort, lim)` — 获取按估值 / 涨幅 / 销量排序的榜单
- `get_products_by_category(p_category, p_sort, lim, off)` — 按分类分页检索并排序
- `get_stats()` — 获取首页全站统计数据

## 部署

推荐直接通过 Vercel 部署：

1. 导入本 GitHub 仓库，并将 **Root Directory** 设置为 `web`。
2. 在项目环境变量中配置 `NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_ANON_KEY`（以及可选的 `NEXT_PUBLIC_SITE_URL`）。
3. 使用默认 Next.js 构建配置部署即可。
