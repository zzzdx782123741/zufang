# 表单布局与返回导航规格

## ADDED Requirements

### Requirement: 发布表单必须使用响应式紧凑布局

平台 SHALL 在公开发布表单中使用响应式网格布局，以降低桌面端表单长度。

#### Scenario: 桌面端查看发布表单

- WHEN 发布方在桌面端打开任一发布表单
- THEN 平台 MUST 将短字段以 2 到 3 列排列
- AND 联系人、联系方式、区域、月租、押金等短字段 MUST NOT 全部独占整行
- AND 长字段 SHOULD 跨更多列以保证可读性

#### Scenario: 移动端查看发布表单

- WHEN 发布方在移动端打开任一发布表单
- THEN 平台 MUST 使用单列布局
- AND 页面 MUST NOT 出现横向溢出

#### Scenario: 发布方提交优化后的表单

- WHEN 发布方提交任一发布表单
- THEN 平台 MUST 保持原有字段名和 Server Action
- AND 平台 MUST 创建 `pending_review` 房源记录

### Requirement: 公开站点必须提供明确返回入口

平台 SHALL 在公开二级页面提供稳定的返回入口。

#### Scenario: 从首页进入公开二级页

- WHEN 用户从首页进入找房、发布房源、求租登记或授权说明页面
- THEN 页面 MUST 展示返回首页入口

#### Scenario: 从发布类型页进入发布子页

- WHEN 用户打开个人转租、过渡月租或城中村/公寓发布页
- THEN 页面 MUST 展示返回发布类型入口

#### Scenario: 从找房页进入房源详情

- WHEN 用户打开房源详情页
- THEN 页面 MUST 展示返回找房入口

#### Scenario: 用户提交成功

- WHEN 用户进入提交成功页
- THEN 页面 MUST 提供返回首页入口
