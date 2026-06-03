# 数据表结构说明

数据库定义位于 `supabase/schema.sql`。系统使用 Supabase Postgres、RLS、trigger 和 RPC 来保证广告商只能访问自己的数据，而 Admin 可以管理审核队列。

## 数据表

| 表名 | 用途 | 主要权限 |
| --- | --- | --- |
| `profiles` | 用户资料，关联 Supabase Auth 用户，保存 `advertiser` 或 `admin` 角色。 | 用户可读写自己的资料；Admin 可读写所有资料；非 Admin 不能修改角色。 |
| `advertisers` | 广告商公司资料，包括公司名、联系人、城市、服务类型、介绍、网站、Logo、资质和审核状态。 | 广告商可维护自己的公司资料；Admin 可查看和管理所有广告商；非 Admin 不能修改 `verification_status`。 |
| `ad_orders` | 广告订单，包含投放位置、服务类型、内容场景、项目类型、广告文案、目标链接、周期、预算、发票、订单状态和投放窗口。 | 广告商只能创建和管理自己的草稿/未支付订单；Admin 管理审核、拒绝原因和投放状态。 |
| `payments` | 支付记录，包含金额、币种、状态、支付 provider，以及预留的 Stripe 字段。 | 广告商可查看自己的支付记录；Mock Payment 成功由 RPC 控制；Admin 可查看和更新支付记录。 |
| `ad_metrics` | 广告数据统计，包括曝光、点击、询盘和花费。 | 广告商只能查看自己订单的数据；Admin 可写入和查看所有数据。 |
| `admin_reviews` | Admin 审核审计记录，保存审核动作、状态变化、原因和审核人。 | Admin 写入；广告商可查看自己订单相关的审核历史。 |

## Trigger 与辅助函数

- `handle_new_auth_user()`：创建 Supabase Auth 用户时，自动插入 `profiles` 行，默认角色为 `advertiser`。
- `touch_updated_at()`：自动维护 `updated_at`。
- `is_admin()`：判断当前用户是否为 Admin。
- `prevent_profile_role_escalation()`：阻止非 Admin 修改用户角色。
- `prevent_advertiser_verification_escalation()`：阻止非 Admin 修改广告商审核状态。
- `enforce_advertiser_order_update_limits()`：限制广告商只能编辑草稿、把草稿提交为未支付、取消未支付订单，不能修改审核字段和投放窗口。

## 状态枚举

广告商审核状态：

- `pending`
- `approved`
- `rejected`

支付状态：

- `unpaid`
- `processing`
- `paid`
- `failed`
- `refunded`

订单状态：

- `draft`
- `unpaid`
- `payment_processing`
- `pending_review`
- `active`
- `paused`
- `rejected`
- `ended`
- `cancelled`
- `payment_failed`
- `refunded`

## 订单状态流

广告商侧：

```text
draft -> unpaid
unpaid -> cancelled
unpaid/payment_processing -> pending_review
```

说明：

- 新订单创建后进入 `unpaid`。
- 复制历史订单会生成 `draft`。
- 草稿可提交为 `unpaid`，再进入支付页。
- Mock Payment 成功后，订单进入 `pending_review`。

Admin 侧：

```text
pending_review -> active
pending_review -> rejected
active -> paused
active/paused -> ended
```

投放资格需要同时满足：

- 订单状态为 `active`。
- 支付状态为 `paid`。
- 广告商状态为 `approved`。
- 当前时间在 `starts_at` 和 `ends_at` 之间。

## RPC

### `complete_mock_payment(p_order_id uuid)`

作用：

- 校验当前用户拥有该订单。
- 校验订单处于 `unpaid` 或 `payment_processing`。
- 插入一条 `paid` 的 mock payment。
- 把订单更新为 `pending_review`。

这样支付记录和订单状态变化在数据库层保持一致。

### `admin_review_order(p_order_id uuid, p_to_status text, p_action text, p_reason text default null)`

作用：

- 校验当前用户是 Admin。
- 锁定订单并校验状态流。
- 批准时要求订单已有 `paid` payment。
- 批准时设置 `starts_at` 和 `ends_at`。
- 拒绝时要求填写原因。
- 更新订单并写入 `admin_reviews` 审计记录。

这个 RPC 用于避免“订单状态已改但审计记录没写入”的不一致问题。
