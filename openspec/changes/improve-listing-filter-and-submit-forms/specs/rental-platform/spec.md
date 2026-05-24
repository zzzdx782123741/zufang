# 找房筛选与发布表单体验规格

## ADDED Requirements

### Requirement: 找房页筛选条件必须可用

平台 SHALL 在找房页提供可操作筛选条件，并根据筛选条件更新展示结果。

#### Scenario: 求租者按区域筛选

- WHEN 求租者在找房页选择区域并提交筛选
- THEN 平台 MUST 只展示该区域的已授权上架房源
- AND 页面 MUST 保留当前筛选条件

#### Scenario: 求租者按预算和类型筛选

- WHEN 求租者设置预算上限和房源类型
- THEN 平台 MUST 只展示月租小于等于预算上限且类型匹配的房源
- AND 平台 MUST 展示筛选后的结果数量

#### Scenario: 求租者清空筛选

- WHEN 求租者点击清空筛选
- THEN 平台 MUST 返回无筛选的找房页
- AND 页面 MUST 展示全部已授权上架房源

### Requirement: 发布表单必须降低首屏提交负担

平台 SHALL 将三类发布表单拆成快速提交和补充信息，减少默认展开字段。

#### Scenario: 发布方打开个人转租表单

- WHEN 发布方进入个人转租提交页
- THEN 平台 MUST 默认展示快速提交字段和授权确认
- AND 平台 SHOULD 将费用细项和风险说明放入可展开补充信息

#### Scenario: 发布方打开过渡月租表单

- WHEN 发布方进入过渡月租提交页
- THEN 平台 MUST 默认展示主体、联系方式、房源核心信息和授权确认
- AND 平台 MUST 仍保留 30 天最短租期限制

#### Scenario: 发布方打开城中村或公寓表单

- WHEN 发布方进入城中村或公寓提交页
- THEN 平台 MUST 默认展示主体、联系方式、房源核心信息和授权确认
- AND 平台 SHOULD 将费用细项和安全说明放入可展开补充信息

### Requirement: 表单优化不得破坏提交入库

平台 SHALL 在表单结构优化后继续保存房源提交记录。

#### Scenario: 发布方提交优化后的表单

- WHEN 发布方提交任一房源类型表单
- THEN 平台 MUST 创建房源记录
- AND 房源状态 MUST 为 `pending_review`
- AND 平台 MUST 记录创建操作日志
