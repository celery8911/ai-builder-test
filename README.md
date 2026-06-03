# AI Builder 广告商自助入驻 MVP

这是一个面向房地产开发决策 App / Web 的广告商 Self-Onboarding MVP。广告商可以注册登录、维护公司资料、创建广告订单、完成模拟支付，并等待平台 Admin 审核后投放。

## 交付文档

- [产品说明](docs/product-overview.md)
- [数据表结构说明](docs/database-structure.md)
- [用户流程与页面结构](docs/user-flows.md)
- [下一阶段功能建议](docs/next-stage.md)
- [设计规格说明](docs/superpowers/specs/2026-06-03-advertiser-self-onboarding-design.md)
- [实施计划](docs/superpowers/plans/2026-06-03-advertiser-self-onboarding-implementation.md)

## 本地运行

1. 安装依赖：

```bash
npm install
```

2. 创建 `.env.local`：

```env
NEXT_PUBLIC_SUPABASE_URL=你的 Supabase Project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的 Supabase publishable/anon key
```

3. 启动开发服务：

```bash
npm run dev
```

本地 Demo 地址：

```text
http://localhost:3000
```

## Supabase 初始化

1. 创建 Supabase 项目。
2. 在 Supabase SQL Editor 中运行：

```text
supabase/schema.sql
```

3. 在 Supabase Authentication 中创建两个测试用户：

```text
advertiser@example.com / password123
admin@example.com / password123
```

4. 复制两个 Auth 用户的 UUID，替换 `supabase/seed.sql` 中的占位符：

```text
ADVERTISER_AUTH_USER_ID
ADMIN_AUTH_USER_ID
```

5. 取消 `supabase/seed.sql` 中 SQL 语句前的注释，并在 SQL Editor 中运行。

说明：

- `auth.users` trigger 会自动创建 `profiles` 行，默认角色为 `advertiser`。
- seed SQL 会把 Admin 用户更新为 `role = 'admin'`。
- seed SQL 会创建已审核通过的 Demo 广告商 `North Shore Builders`。

## 测试账号

广告商账号：

```text
advertiser@example.com
password123
```

Admin 账号：

```text
admin@example.com
password123
```

## Demo 流程

1. 使用广告商账号登录。
2. 查看 Dashboard。
3. 编辑公司资料。
4. 创建 Vancouver 建造服务广告订单。
5. 完成 Mock Payment。
6. 确认订单变为 `pending_review`。
7. 使用 Admin 账号登录。
8. 在审核队列中打开订单。
9. 批准订单。
10. 回到广告商 Dashboard，确认订单变为 `active`。

指标卡读取 `ad_metrics` 表。新 seed 默认没有统计数据，因此曝光、点击、询盘可能为 0。需要演示非零数据时，可以为 Demo 订单插入一行 `ad_metrics`。

## 验证命令

```bash
npm test
npm run lint
npx tsc --noEmit
npm run build
```

## 关键实现

- Next.js App Router 前端。
- Supabase Auth 登录注册。
- Supabase Postgres 数据表与 RLS 权限。
- `complete_mock_payment` RPC：模拟支付成功，并把订单推进到待审核。
- `admin_review_order` RPC：Admin 审核、批准、拒绝、暂停、结束订单，并写入审计记录。
- 广告匹配评分辅助函数：按国家、城市、服务类型、内容场景、项目类型、预算优先级、CTR/转化率和曝光惩罚排序。
