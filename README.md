# Jellyfolio

Jellycat 收藏品检索与市场估值 Web 应用，提供单品检索、市场价估算、价格趋势与历史成交参考。

## 技术栈

- **前端**：Next.js 16, React 19, TypeScript, Tailwind CSS v4, Recharts
- **后端 / 数据库**：Supabase (PostgreSQL)

## 目录结构

```text
Jellyfolio/
├── web/            # Next.js 前端应用
└── db/             # Supabase PostgreSQL 表结构与 RPC 函数
```

## 快速开始

### 环境要求

- Node.js 20+
- npm

### 本地运行

```bash
git clone https://github.com/HUIYULEO/Jellyfolio.git
cd Jellyfolio/web
npm install
cp .env.local.example .env.local
```

在 `web/.env.local` 中配置 Supabase 环境变量：

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

启动开发服务器：

```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000)。

### 常用命令

在 `web/` 目录下执行：

```bash
npm run dev     # 本地开发
npm run build   # 生产构建
npm run lint    # 代码检查
```

## 数据库初始化

按顺序在 Supabase SQL Editor 中执行 `db/` 下的迁移文件：

1. `db/schema.sql`
2. `db/02_rpc.sql`
3. `db/03_waitlist.sql`
4. `db/03_p0_optimizations.sql`
5. `db/04_valuation_refresh.sql`
