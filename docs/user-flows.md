# 用户流程与页面结构

## 页面结构

公开页面：

- `/`：Demo 入口页。
- `/login`：登录页。
- `/register`：广告商注册页。

广告商页面：

- `/dashboard`：广告商 Dashboard，展示公司摘要、订单数量、预算、曝光和询盘。
- `/profile`：公司资料编辑页。
- `/orders`：订单列表。
- `/orders/new`：新建广告订单。
- `/orders/[id]`：订单详情、广告预览、状态、支付和统计。
- `/orders/[id]/payment`：Mock Payment 页面。

Admin 页面：

- `/admin`：审核概览与待审核队列。
- `/admin/advertisers`：广告商列表。
- `/admin/orders`：订单列表与状态过滤。
- `/admin/orders/[id]`：订单审核详情页。

## 广告商主流程

```text
登录
-> Dashboard
-> 完善公司资料
-> 创建广告订单
-> Mock Payment
-> 订单进入 pending_review
-> 等待 Admin 审核
-> 查看 active 订单和数据统计
```

广告商可以创建的广告订单字段包括：

- 投放国家
- 投放城市
- 服务类型
- 内容场景
- 项目类型
- 广告标题
- 广告描述
- CTA 文案
- 目标链接
- 素材 URL
- 投放周期
- 预算
- 发票信息

## 订单管理流程

广告商可以：

- 查看全部订单。
- 查看订单详情。
- 取消未支付订单。
- 复制历史订单。
- 将复制生成的草稿订单提交到支付。
- 查看支付状态。
- 查看基础数据统计。

当前 MVP 不包含完整的草稿编辑页。复制订单会生成 `draft`，广告商可以把草稿提交到支付流程。

## 支付流程

```text
unpaid 订单
-> 进入 /orders/[id]/payment
-> 点击 Complete mock payment
-> 数据库 RPC 写入 paid payment
-> 订单变为 pending_review
```

支付成功后，广告商不能直接让广告投放，必须等待 Admin 审核。

## Admin 审核流程

```text
Admin 登录
-> /admin 审核队列
-> 打开 pending_review 订单
-> 查看广告内容、广告商资料、支付状态
-> 批准或拒绝
```

Admin 可以：

- 批准订单：`pending_review -> active`。
- 拒绝订单：`pending_review -> rejected`，必须填写拒绝原因。
- 暂停订单：`active -> paused`。
- 结束订单：`active/paused -> ended`。
- 查看审核历史。

## 广告匹配流程

未来广告位 API 可以按以下流程工作：

```text
页面请求广告
-> 过滤可投放订单
-> 匹配国家、城市、服务类型、内容场景、项目类型
-> 根据预算、CTR、转化率和曝光惩罚打分
-> 排序和轮播
-> 返回广告位素材
```

匹配时必须排除：

- 未支付订单。
- 未审核订单。
- 被拒绝订单。
- 已暂停订单。
- 已结束订单。
- 超出投放周期的订单。
