# MVP 数据持久化与后台运营流规格

## ADDED Requirements

### Requirement: MVP 必须持久化核心运营数据

平台 SHALL 使用本地持久化数据层保存房源、发布方、求租线索、授权、投诉和操作日志。

#### Scenario: 本地环境首次启动

- WHEN 平台首次读取数据
- THEN 平台 MUST 初始化所需数据表
- AND 平台 SHOULD 写入演示 seed 数据
- AND 平台 MUST NOT 要求人工手动创建数据库结构

#### Scenario: 页面读取运营数据

- WHEN 公开页面或后台页面加载
- THEN 平台 MUST 从持久化数据层读取房源、线索、授权、投诉和操作日志
- AND 平台 MUST NOT 只依赖静态 fixture 作为运营事实来源

### Requirement: 房源提交必须进入审核流程

平台 SHALL 将三类房源提交写入数据层，并默认进入待审核状态。

#### Scenario: 发布方提交个人转租房源

- WHEN 发布方提交个人转租表单
- THEN 平台 MUST 创建发布方记录或复用发布方记录
- AND 平台 MUST 创建房源记录
- AND 房源状态 MUST 为 `pending_review`
- AND 平台 MUST 记录创建操作日志

#### Scenario: 发布方提交过渡月租房源

- WHEN 发布方提交空置期过渡月租表单
- THEN 平台 MUST 校验最短租期不得低于 30 天
- AND 平台 MUST 创建状态为 `pending_review` 的房源记录
- AND 平台 MUST 记录创建操作日志

#### Scenario: 发布方提交城中村或公寓房源

- WHEN 发布方提交城中村或公寓表单
- THEN 平台 MUST 保存附加费用和居住条件说明
- AND 平台 MUST 创建状态为 `pending_review` 的房源记录
- AND 平台 MUST 记录创建操作日志

### Requirement: 求租意向必须生成可跟进线索

平台 SHALL 将求租者提交的意向保存为后台可跟进线索。

#### Scenario: 求租者提交意向

- WHEN 求租者提交求租意向
- THEN 平台 MUST 创建线索记录
- AND 线索状态 MUST 为 `new`
- AND 若表单包含房源 ID，线索 MUST 关联该房源
- AND 平台 MUST 记录创建操作日志

### Requirement: 后台关键状态变更必须记录操作日志

平台 SHALL 在后台状态更新时记录不可覆盖的操作日志。

#### Scenario: 运营人员修改房源状态

- WHEN 运营人员修改房源状态、材料状态、授权状态或验真等级
- THEN 平台 MUST 更新对应房源记录
- AND 平台 MUST 写入操作日志
- AND 操作日志 MUST 包含操作者、目标对象、动作、修改前内容、修改后内容、原因和时间

#### Scenario: 运营人员修改线索状态

- WHEN 运营人员修改求租线索状态
- THEN 平台 MUST 更新线索状态、备注和更新时间
- AND 平台 MUST 写入操作日志

#### Scenario: 运营人员修改授权或投诉状态

- WHEN 运营人员修改授权状态或投诉状态
- THEN 平台 MUST 更新对应记录
- AND 平台 MUST 写入操作日志
- AND 投诉结案 MUST 由人工操作完成

### Requirement: 后台台账必须展示真实运营数据

平台 SHALL 在后台台账中展示持久化数据层中的运营记录。

#### Scenario: 运营人员查看房源台账

- WHEN 运营人员打开房源台账
- THEN 平台 MUST 展示数据库中的房源列表、状态、验真等级、授权状态和更新时间

#### Scenario: 运营人员查看线索台账

- WHEN 运营人员打开求租线索台账
- THEN 平台 MUST 展示数据库中的线索列表、关联房源、线索状态和最近跟进时间

#### Scenario: 运营人员查看审核记录

- WHEN 运营人员打开审核或报表页面
- THEN 平台 MUST 展示数据库中的操作日志
- AND 平台 MUST 能够按最新操作时间排序
