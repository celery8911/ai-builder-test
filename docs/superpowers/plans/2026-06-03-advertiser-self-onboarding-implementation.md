# 广告商 Self-Onboarding MVP 实施计划

> 给后续开发者：本计划记录 MVP 的实现拆分、文件职责、验证方式和完成状态。当前项目已经按此计划实现。

## 目标

构建一个基于 Supabase 的 Next.js MVP，让广告商可以登录、维护公司资料、创建广告订单、完成 Mock Payment，并由 Admin 审核后投放。

## 架构

- Next.js App Router 负责页面和 Server Actions。
- Supabase Auth 负责邮箱密码账号。
- Supabase Postgres 负责业务数据。
- Supabase RLS 负责权限隔离。
- 数据库 RPC 负责支付和审核状态的安全迁移。
- Vitest 覆盖状态机和广告匹配打分逻辑。

## 技术栈

- Next.js
- React
- TypeScript
- Tailwind CSS
- Supabase Auth
- Supabase Postgres
- Supabase RLS
- Vitest

## 文件职责

### 应用入口

- `src/app/layout.tsx`：根布局并引入全局样式。
- `src/app/globals.css`：Tailwind 与基础样式。
- `src/app/page.tsx`：Demo 入口页。

### 认证

- `src/lib/supabase/browser.ts`：浏览器端 Supabase client。
- `src/lib/supabase/server.ts`：服务端 Supabase client。
- `src/lib/auth.ts`：当前用户、强制登录、强制 Admin。
- `src/app/actions/auth.ts`：登录、注册、退出。
- `src/app/login/page.tsx`：登录页。
- `src/app/register/page.tsx`：注册页。

### 领域逻辑

- `src/lib/types.ts`：角色、订单、支付、广告商类型。
- `src/lib/constants.ts`：服务类型、内容场景、城市、周期等常量。
- `src/lib/status.ts`：订单和支付状态辅助函数。
- `src/lib/matching.ts`：广告匹配打分函数。

### 共享组件

- `src/components/app-shell.tsx`：登录后页面壳和导航。
- `src/components/status-badge.tsx`：状态徽章。
- `src/components/ad-preview.tsx`：广告预览。
- `src/components/metric-card.tsx`：指标卡片。

### 广告商资料

- `src/lib/data/advertisers.ts`：广告商资料读取和保存。
- `src/app/actions/advertisers.ts`：保存公司资料。
- `src/app/profile/page.tsx`：公司资料页面。

### 广告订单与支付

- `src/lib/data/orders.ts`：订单列表、详情、创建、复制、取消、草稿提交、指标聚合。
- `src/lib/data/payments.ts`：支付读取和 Mock Payment RPC 调用。
- `src/app/actions/orders.ts`：订单相关 Server Actions。
- `src/app/actions/payments.ts`：支付相关 Server Actions。
- `src/app/dashboard/page.tsx`：广告商 Dashboard。
- `src/app/orders/page.tsx`：订单列表。
- `src/app/orders/new/page.tsx`：新建订单。
- `src/app/orders/[id]/page.tsx`：订单详情。
- `src/app/orders/[id]/payment/page.tsx`：Mock Payment 页面。

### Admin

- `src/lib/data/admin.ts`：Admin 查询和审核 RPC 调用。
- `src/app/actions/admin.ts`：批准、拒绝、暂停、结束订单。
- `src/app/admin/page.tsx`：Admin 概览和审核队列。
- `src/app/admin/advertisers/page.tsx`：广告商列表。
- `src/app/admin/orders/page.tsx`：订单列表和状态过滤。
- `src/app/admin/orders/[id]/page.tsx`：订单审核详情。

### Supabase

- `supabase/schema.sql`：数据表、trigger、RLS、RPC。
- `supabase/seed.sql`：测试账号和 Demo 广告商 seed 说明。

### 文档

- `README.md`：本地运行、Supabase 初始化、测试账号和 Demo 流程。
- `docs/product-overview.md`：产品说明。
- `docs/database-structure.md`：数据结构说明。
- `docs/user-flows.md`：用户流程和页面结构。
- `docs/next-stage.md`：下一阶段功能建议。

## 实施任务

### 任务 1：项目脚手架

完成内容：

- 创建 Next.js 项目配置。
- 配置 TypeScript。
- 配置 Tailwind CSS。
- 创建首页。
- 增加 `.gitignore`。
- 配置 ESLint。

验证：

```bash
npm run lint
npm run build
```

### 任务 2：领域类型、状态机和匹配逻辑

完成内容：

- 定义用户角色、广告商、订单、支付类型。
- 定义服务类型、内容场景、城市、周期常量。
- 实现订单投放资格判断。
- 实现广告匹配打分。
- 增加 Vitest 测试。

验证：

```bash
npm test
```

测试覆盖：

- 支付成功后订单进入 `pending_review`。
- 只有符合条件的 `active` 订单可投放。
- 非投放状态被排除。
- CTR、转化率和曝光惩罚参与打分。

### 任务 3：Supabase Schema、RLS 和 Seed

完成内容：

- 创建 `profiles`、`advertisers`、`ad_orders`、`payments`、`ad_metrics`、`admin_reviews`。
- 增加 RLS。
- 增加角色保护 trigger。
- 增加广告商审核状态保护 trigger。
- 增加订单更新限制 trigger。
- 增加 `complete_mock_payment` RPC。
- 增加 `admin_review_order` RPC。
- 编写 seed 说明。

关键安全点：

- 广告商不能自提 Admin。
- 广告商不能自审通过。
- 广告商不能伪造 paid payment。
- 广告商不能直接把订单改成 active。
- Admin 审核必须写审计记录。

### 任务 4：认证流程

完成内容：

- Supabase browser/server client。
- 登录、注册、退出 Server Actions。
- 登录后按角色跳转。
- `auth.users` trigger 自动创建 profile。
- 兼容 Supabase email confirmation。

验证：

- 广告商可登录到 `/dashboard`。
- Admin 可登录到 `/admin`。
- 未登录用户访问受保护页面会跳到 `/login`。

### 任务 5：共享 UI 组件

完成内容：

- 登录后导航壳。
- 状态徽章。
- 广告预览。
- 指标卡。

质量要求：

- 广告链接只允许 `http` 或 `https`。
- 图片 alt 文案有默认值。
- 导航不使用临时 typed route 强制断言。

### 任务 6：广告商资料

完成内容：

- 读取当前广告商资料。
- 保存公司资料。
- 表单服务端校验。
- URL 字段标准化。
- 保留已有审核状态，不因编辑资料重置 `verification_status`。

验证：

- Demo 广告商资料可展示。
- Profile 保存后显示成功信息。

### 任务 7：订单、支付和广告商 Dashboard

完成内容：

- 订单创建。
- 订单列表。
- 订单详情。
- 复制历史订单为草稿。
- 草稿提交支付。
- 取消未支付订单。
- Mock Payment。
- Dashboard 聚合订单、预算和统计。

状态流：

```text
unpaid -> pending_review
draft -> unpaid -> pending_review
```

验证：

- 创建订单后进入支付页。
- Mock Payment 后订单进入 `pending_review`。
- 复制订单生成 `draft`。
- 草稿可提交到支付。

### 任务 8：Admin 审核后台

完成内容：

- Admin 概览。
- 待审核队列。
- 广告商列表。
- 订单列表和状态过滤。
- 订单审核详情。
- 批准、拒绝、暂停、结束。
- 审核历史。

关键规则：

- 只有 `pending_review` 且已支付订单可批准。
- 拒绝必须填写原因。
- 手动状态只允许安全运营状态，例如暂停和结束。
- 审核状态更新和审计记录通过 RPC 原子完成。

### 任务 9：交付文档

完成内容：

- 产品说明。
- 数据表结构。
- 用户流程。
- 下一阶段建议。
- README。
- 设计规格。
- 实施计划。

### 任务 10：验证和 Demo 准备

验证命令：

```bash
npm test
npm run lint
npx tsc --noEmit
npm run build
```

浏览器验证：

- 首页正常显示。
- 登录页正常显示。
- 广告商登录成功。
- Profile 保存成功。
- 创建订单成功。
- Mock Payment 成功。
- Admin 审核成功。
- 广告商 Dashboard 显示 active 订单。

## 当前完成状态

全部任务已完成。

已验证：

- `npm test` 通过。
- `npm run lint` 通过。
- `npx tsc --noEmit` 通过。
- `npm run build` 通过。
- 本地 Supabase 初始化成功。
- 测试账号可登录。
- 广告商下单、支付、Admin 审核、订单 active 流程已跑通。

## 后续部署

部署到 Vercel 前，需要配置环境变量：

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

数据库初始化仍通过 Supabase SQL Editor 或数据库连接执行 `supabase/schema.sql`。
