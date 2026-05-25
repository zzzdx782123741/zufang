# 设计说明：表单布局与返回导航优化

## 表单布局

新增轻量表单布局组件，统一公开发布表单的结构：

- `FormGrid`：渲染响应式网格容器。
- `Field`：渲染文本输入、下拉或 textarea。
- `NumberField`：渲染数字输入。

字段通过 `span` 控制宽度：

- `default`：桌面端占一列。
- `wide`：桌面端占两列，适合位置范围、标题等中长字段。
- `full`：跨整行，适合风险说明、授权确认。

CSS 使用 `.formGrid` 和 `.fieldFull/.fieldWide` 控制布局：

- 大屏：3 列。
- 900px 以下：2 列。
- 760px 以下：1 列。

这种方案保留服务端组件和 Server Actions，不引入客户端状态。

## 返回导航

新增 `BackLink` 组件，接收 `href` 和 `children`，渲染在页面标题区之前。它是稳定页面路径，不依赖浏览器历史。

返回路径规则：

- `/listings`、`/submit`、`/tenant-intent`、`/authorization`：返回首页。
- `/submit/sublet`、`/submit/monthly-transition`、`/submit/village-apartment`：返回发布类型。
- `/listings/[id]`：返回找房。
- `/submit/success`：补充返回首页。

## 测试策略

- E2E 使用元素 bounding box 验证桌面端两个短字段在同一行。
- E2E 使用移动端 viewport 验证表单不横向溢出。
- E2E 验证返回链接文本和目标。
- 保留既有提交入库链路测试，确认字段 `name` 未被破坏。

## 风险

- 网格布局会改变表单视觉排列，但不改变字段语义。
- 桌面端紧凑布局需要避免长 placeholder 撑破列宽，因此输入框必须设置 `min-width: 0` 和 `width: 100%`。
