# 广告商 Self-Onboarding MVP 设计规格

日期：2026-06-03

## 目标

构建一个可点击、可演示、具备真实商业化闭环的广告商自助入驻 MVP。系统面向房地产开发决策 App / Web，帮助本地服务商创建广告订单，并由平台 Admin 审核后投放。

本测试题的重点不是“做几个表单”，而是展示完整广告业务系统的骨架：

- 广告商账号与资料。
- 广告订单。
- 支付状态。
- Admin 审核。
- 投放状态。
- 数据统计。
- 后续智能广告匹配扩展。

## 技术方案

采用轻量全栈方案：

- Next.js App Router：广告商端和 Admin 端页面。
- Supabase Auth：邮箱密码登录。
- Supabase Postgres：业务数据。
- Supabase RLS：广告商与 Admin 权限隔离。
- Mock Payment：模拟支付，但真实写入数据库。
- 数据库 RPC：保证支付和审核状态变化原子化。

Stripe、邮件通知、文件上传、AI 审核等功能放到下一阶段。

## 用户角色

### 广告商

广告商代表服务提供商，例如：

- 建筑设计公司
- Builder / GC
- Mortgage Broker
- Private Lender
- 工程服务商
- 材料供应商
- 法律 / 产权过户
- 保险服务商

广告商可以：

- 登录系统。
- 编辑公司资料。
- 创建广告订单。
- 完成 Mock Payment。
- 查看订单状态、支付状态和基础统计。
- 复制历史订单生成草稿。
- 将草稿提交到支付。
- 取消未支付订单。

广告商不能：

- 查看其他广告商的数据。
- 自己批准广告。
- 直接修改审核状态、投放开始时间、投放结束时间。
- 直接伪造支付成功。

### Admin

Admin 代表平台方。

Admin 可以：

- 查看所有广告商。
- 查看所有订单。
- 审核广告内容。
- 批准订单。
- 拒绝订单并填写原因。
- 暂停广告。
- 结束广告。
- 查看审核审计记录。

## Demo 主流程

```text
广告商登录
-> 查看 Dashboard
-> 编辑公司资料
-> 创建广告订单
-> 完成 Mock Payment
-> 订单进入 pending_review
-> Admin 登录
-> 审核队列打开订单
-> 批准订单
-> 订单进入 active
-> 广告商 Dashboard 显示 active 订单和统计数据
```

## 页面结构

公开页面：

- `/`：Demo 入口。
- `/login`：登录页。
- `/register`：广告商注册页。

广告商页面：

- `/dashboard`：公司摘要、订单、预算、曝光、询盘。
- `/profile`：公司资料编辑。
- `/orders`：订单列表。
- `/orders/new`：创建订单。
- `/orders/[id]`：订单详情、广告预览、状态和统计。
- `/orders/[id]/payment`：Mock Payment。

Admin 页面：

- `/admin`：审核概览和待审核队列。
- `/admin/advertisers`：广告商列表。
- `/admin/orders`：订单列表和状态过滤。
- `/admin/orders/[id]`：订单审核详情。

## 广告商资料字段

- 公司名称
- 联系人姓名
- 邮箱
- 电话
- 国家
- 城市
- 服务类型
- 公司介绍
- 官网
- LinkedIn
- 社交媒体链接
- Logo URL
- 资质或营业执照 URL
- 审核状态

## 广告订单字段

- 投放国家
- 投放城市
- 服务类型
- 内容场景
- 项目类型
- 广告标题
- 广告描述
- CTA 文案
- 目标链接
- 广告素材 URL
- 投放周期
- 预算
- 币种
- 发票名称
- 发票邮箱
- 发票地址
- 订单状态
- 拒绝原因
- 投放开始时间
- 投放结束时间

## 内容场景

- Construction Cost
- Loan
- Architectural Design
- Land Development Analysis
- Project Feasibility

## 服务类型

- Architectural Design
- Construction Build
- Mortgage Service
- Private Lending
- Engineering Service
- Material Supply
- Legal / Conveyancing
- Insurance
- Other

## 状态设计

订单状态：

```text
draft
unpaid
payment_processing
pending_review
active
paused
rejected
ended
cancelled
payment_failed
refunded
```

支付状态：

```text
unpaid
processing
paid
failed
refunded
```

广告商审核状态：

```text
pending
approved
rejected
```

## 状态流

广告商侧：

```text
新建订单 -> unpaid
复制订单 -> draft
draft -> unpaid
unpaid -> cancelled
unpaid/payment_processing -> pending_review
```

支付成功后订单自动进入 `pending_review`，不能直接投放。

Admin 侧：

```text
pending_review -> active
pending_review -> rejected
active -> paused
active/paused -> ended
```

批准订单时必须满足：

- 当前订单是 `pending_review`。
- 订单已有 `paid` payment。
- 广告商是 `approved`。

## 数据表

- `profiles`
- `advertisers`
- `ad_orders`
- `payments`
- `ad_metrics`
- `admin_reviews`

详细字段见 [数据表结构说明](../../database-structure.md) 和 `supabase/schema.sql`。

## 权限设计

广告商：

- 只能读取和更新自己的资料。
- 只能读取自己的订单。
- 只能创建自己的订单。
- 只能取消自己的未支付订单。
- 只能提交自己的草稿订单。
- 只能查看自己订单的支付和统计。

Admin：

- 可以读取所有广告商。
- 可以读取所有订单。
- 可以审核订单。
- 可以写入审核记录。
- 可以暂停或结束订单。

关键保护：

- 非 Admin 不能修改用户角色。
- 非 Admin 不能修改广告商审核状态。
- 广告商不能直接把订单改成 `active`。
- 广告商不能直接伪造 `paid` payment。

## RPC 设计

### `complete_mock_payment`

用于模拟支付成功：

1. 校验订单属于当前广告商。
2. 校验订单处于可支付状态。
3. 写入 `paid` payment。
4. 把订单改成 `pending_review`。

### `admin_review_order`

用于 Admin 审核：

1. 校验当前用户是 Admin。
2. 锁定订单。
3. 校验状态流。
4. 批准时校验已支付。
5. 拒绝时校验拒绝原因。
6. 更新订单。
7. 写入 `admin_reviews`。

## 智能匹配逻辑

广告匹配采用“过滤 + 打分”的模型。

第一步：过滤不可投放广告：

- 订单必须是 `active`。
- 支付必须是 `paid`。
- 广告商必须是 `approved`。
- 当前时间必须在投放周期内。

第二步：匹配上下文：

- 国家
- 城市
- 服务类型
- 内容场景
- 项目类型

第三步：计算分数：

- 国家匹配加分。
- 城市精确匹配加分。
- 服务类型匹配加分。
- 内容场景匹配加分。
- 项目类型匹配加分。
- 高预算或套餐优先级加分。
- CTR 和询盘转化率加分。
- 过度曝光扣分。

第四步：排序与轮播：

- 按分数排序。
- 对相近分数广告做轮播。
- 支持频控和预算 pacing。
- 城市无广告时可降级到国家级广告。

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

## 交付清单

- 可访问 Demo 链接。
- 广告商测试账号。
- Admin 测试账号。
- 产品说明文档。
- 数据表结构说明。
- 用户流程或页面结构说明。
- 下一阶段功能建议。

## 下一阶段范围

- Stripe Checkout。
- Stripe webhook。
- 发票 PDF。
- 邮件通知。
- 广告素材上传。
- AI 文案生成。
- AI 合规审核。
- 广告套餐和预算 pacing。
- 多城市投放。
- 真实广告位 API。
