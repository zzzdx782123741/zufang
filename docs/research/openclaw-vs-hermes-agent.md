# OpenClaw 与 NousResearch Hermes Agent 选型分析

日期：2026-05-17  
适用项目：北京真实租赁撮合平台  
结论版本：v0.1

## 1. 结论摘要

如果只选一个作为本项目的长期运营自动化底座，推荐优先选择 `NousResearch/hermes-agent`。原因是 Hermes 更适合常驻任务、定时任务、跨渠道通知、运营台账、长期记忆、工具编排和可审计的工作流。它更像一个持续运行的运营中枢。

OpenClaw 更适合作为本机个人助理、浏览器辅助操作、临时网页核验、人工在旁监督的半自动任务工具。它的浏览器 profile 隔离、用户真实 Chrome 会话接入、多渠道个人助理能力更成熟，适合低频、需要人工确认的网页操作。

对本项目来说，最合理的组合是：

- Hermes：主系统，负责线索台账、定时任务、授权状态跟进、房源审核提醒、日报周报、运营 SOP。
- OpenClaw：辅助系统，负责人工监督下的网页查看、少量表单操作、页面截图、临时浏览器任务。

不推荐任何工具用于自动批量爬取小红书、豆瓣、闲鱼并搬运到本站，也不推荐自动批量私信。两者都应服务于“线索发现、人工复核、授权发布、材料审核”，不能服务于“绕过平台规则的抓取和引流”。

## 2. 项目介绍

### 2.1 OpenClaw

OpenClaw 是一个自托管个人 AI 助理，定位是运行在用户自己的设备上，通过 Gateway 连接多种消息渠道和工具。官方 README 描述其支持 WhatsApp、Telegram、Slack、Discord、Signal、iMessage、Teams、Matrix、飞书、LINE、微信、QQ 等渠道，并提供浏览器、Canvas、节点、cron、session、Discord/Slack action 等工具能力。

官方推荐通过 `openclaw onboard` 完成 Gateway、workspace、channels、skills 的初始化。它更强调“个人长期运行的本地 AI 助手”。

官方来源：

- GitHub：https://github.com/openclaw/openclaw
- 入门文档：https://docs.openclaw.ai/start/getting-started
- 浏览器文档：https://docs.openclaw.ai/tools/browser
- 定时任务文档：https://docs.openclaw.ai/automation/cron-jobs

### 2.2 Hermes Agent

Hermes Agent 是 Nous Research 开源的自改进 AI Agent。官方 README 强调它有内置学习闭环、长期记忆、skills、定时任务、跨 Telegram/Discord/Slack/WhatsApp/Signal/CLI 的 gateway、并行 subagent、终端后端、MCP 集成和可在 VPS、GPU 集群、serverless 环境运行。

Hermes 的定位比 OpenClaw 更偏“可持续运行的 agent runtime”。它不是只在本机临时操作，而是适合放到云服务器或 VPS 上持续跑运营任务。

官方来源：

- GitHub：https://github.com/NousResearch/hermes-agent
- 文档首页：https://hermes-agent.nousresearch.com/docs/
- 浏览器自动化：https://hermes-agent.nousresearch.com/docs/user-guide/features/browser
- 定时任务：https://hermes-agent.nousresearch.com/docs/user-guide/features/cron
- 安全文档：https://hermes-agent.nousresearch.com/docs/user-guide/security

## 3. 能力对比

| 维度 | OpenClaw | Hermes Agent | 对本项目的判断 |
| --- | --- | --- | --- |
| 核心定位 | 本地优先的个人 AI 助手 | 可长期运行的自改进 Agent runtime | Hermes 更适合做运营中枢 |
| 常驻运行 | Gateway daemon，支持多渠道 | Gateway + cron + 多终端后端 | 两者都可常驻，Hermes 更偏运营任务 |
| 浏览器自动化 | 独立 OpenClaw profile，支持真实用户 Chrome session | Browserbase、Browser Use、local Chrome CDP、local Chromium、Camofox 等后端 | OpenClaw 更适合人工监督下操作真实账号；Hermes 更适合任务流水线 |
| 定时任务 | Gateway 内置 cron，支持 at/every/cron、isolated session、channel delivery | cronjob 工具，支持自然语言/cron、技能绑定、多平台投递、no-agent mode | Hermes 更适合运营日报、定时巡检和状态跟进 |
| 多渠道 | 支持大量聊天平台 | Telegram、Discord、Slack、WhatsApp、Signal、CLI 等 | 租房运营早期 Telegram/Slack/CLI 足够，Hermes 覆盖够用 |
| 技能/扩展 | Skills、Plugins、ClawHub | Skills、Plugins、MCP、toolsets、memory providers | Hermes 扩展面更工程化；OpenClaw 生态更偏个人助理 |
| 长期记忆 | 有 memory / workspace / SOUL 等机制 | MEMORY、USER、FTS5 搜索、技能自改进、外部 memory provider | Hermes 更适合沉淀运营 SOP 和供给方偏好 |
| 安全边界 | 支持 pairing、allowlist、sandbox、hook token | 危险命令审批、硬阻止列表、超时默认拒绝、容器/远程后端隔离 | 两者都要严格配置，Hermes 审批模型更细 |
| 安装门槛 | Node 24 推荐，npm/pnpm/bun 或 install script | 一键脚本安装 Python/uv/Node 等依赖 | Hermes 一键装更省心；OpenClaw Node 生态更直接 |
| 迁移 | 无需迁移 | 支持从 OpenClaw 迁移设置、memory、skills、API key | 可先 OpenClaw 试验，再迁移 Hermes |

## 4. 扩展性分析

### 4.1 OpenClaw 扩展性

OpenClaw 的扩展核心是 Gateway、channels、skills、plugins 和 browser 工具。

适合扩展的方向：

- 接入个人消息渠道，做个人助理式运营入口。
- 给不同任务配置 workspace skills。
- 使用独立浏览器 profile 做网页核验、截图、页面巡检。
- 通过 cron 定期触发任务。
- 通过 webhook 接入外部事件。

局限：

- 更偏个人助理和本机常驻，不是天然的运营后台。
- 对租房业务里的线索库、授权状态、审核状态、BD 台账，需要自己设计外部数据结构。
- 如果接真实账号浏览器，账号风控、验证码、登录弹窗仍然需要人工处理。

### 4.2 Hermes Agent 扩展性

Hermes 的扩展核心是 tools/toolsets、skills、plugins、MCP、cron、gateway、memory 和 terminal backend。

适合扩展的方向：

- 用 cron 每天生成房源线索日报、待授权清单、超时未更新房源提醒。
- 用 memory 记录供给方偏好、区域经验、审核 SOP。
- 用 MCP 接入自建数据库、表格、CRM、工单系统、审核后台。
- 用 plugins/hooks 增加合规拦截，例如禁止自动批量私信、禁止抓取联系方式、禁止保存未授权图片。
- 用 subagent 做并行研究、资料整理和候选房源分类。
- 用 Docker/VPS/remote backend 做长期运行。

局限：

- 能力强，也意味着误操作半径大，需要先配置工具权限。
- 浏览器后端较多，配置复杂度高于“单纯本机浏览器助手”。
- 如果启用 Camofox、Browserbase、Browser Use 等浏览器后端，容易诱导团队做“反检测抓取”。这对本项目是风险，不是优势。

## 5. 适用场景

### 5.1 OpenClaw 适合

- 创始人个人使用的 AI 助手。
- 本机打开网页、截图、核验页面、填写少量表单。
- 需要人工在旁边监督的浏览器操作。
- 使用真实登录态但需要谨慎控制的网页任务。
- 临时处理一个渠道、一个帖子、一个房源的确认动作。

在本项目中的具体用法：

- 打开某条豆瓣/小红书/闲鱼原帖，由人确认是否值得触达。
- 对候选房源页面做截图留档。
- 辅助人工复制“原帖链接”和公开摘要到线索表。
- 在我们自己的后台或表单里帮运营录入信息。

### 5.2 Hermes Agent 适合

- 每天固定时间整理运营日报。
- 维护房源线索 CRM。
- 跟踪每条线索的授权状态。
- 提醒运营复核未授权、材料缺失、超过 24 小时未更新的房源。
- 生成私信草稿，但不自动发送。
- 通过 MCP 接入数据库、表格、审核后台。
- 将运营 SOP 写成 skill 并长期复用。

在本项目中的具体用法：

- 每天 10:00 生成“昨日新增线索、待联系、待授权、待审核、可上架”日报。
- 每 6 小时检查已上架房源是否超过更新时间阈值。
- 对房源材料做完整性检查，给出 L0/L1/L2/L3 验真建议。
- 每周汇总不同渠道的线索转化率，淘汰低质量渠道。
- 生成给转租人的授权邀请话术。

## 6. 安装方式

### 6.1 OpenClaw 安装

官方推荐 Node 24，Node 22.14+ 也支持。最简安装：

```bash
curl -fsSL https://openclaw.ai/install.sh | bash
openclaw onboard --install-daemon
openclaw gateway status
openclaw dashboard
```

也可以使用 npm：

```bash
npm install -g openclaw@latest
openclaw onboard --install-daemon
```

Docker 方式适合需要隔离 Gateway 或服务器部署的场景：

```bash
git clone https://github.com/openclaw/openclaw.git
cd openclaw
./scripts/docker/setup.sh
```

Docker 文档说明：Docker 是可选项，本机快速开发优先普通安装；如果要隔离环境或在没有本地安装的主机上跑 Gateway，再选择 Docker。

### 6.2 Hermes Agent 安装

Linux、macOS、WSL2、Termux：

```bash
curl -fsSL https://raw.githubusercontent.com/NousResearch/hermes-agent/main/scripts/install.sh | bash
source ~/.zshrc
hermes
```

Windows PowerShell 早期 beta：

```powershell
irm https://raw.githubusercontent.com/NousResearch/hermes-agent/main/scripts/install.ps1 | iex
```

安装后常用初始化命令：

```bash
hermes setup
hermes model
hermes tools
hermes doctor
hermes status
```

开发者从源码安装：

```bash
git clone https://github.com/NousResearch/hermes-agent.git
cd hermes-agent
./setup-hermes.sh
./hermes
```

## 7. 使用教程

### 7.1 OpenClaw 基础使用

启动和检查：

```bash
openclaw gateway status
openclaw dashboard
openclaw doctor
```

发送一条 agent 消息：

```bash
openclaw agent --message "整理今天的租房运营待办，输出三类：待联系、待审核、待上架。"
```

浏览器自动化：

```bash
openclaw browser --browser-profile openclaw status
openclaw browser --browser-profile openclaw start
openclaw browser --browser-profile openclaw open https://example.com
openclaw browser --browser-profile openclaw snapshot
```

定时任务：

```bash
openclaw cron add \
  --name "Morning rental ops brief" \
  --cron "0 10 * * *" \
  --tz "Asia/Shanghai" \
  --session isolated \
  --message "整理租房平台运营日报：新增线索、待授权、待审核、超过24小时未更新房源。" \
  --announce

openclaw cron list
openclaw cron runs --id <job-id>
```

### 7.2 Hermes Agent 基础使用

启动聊天：

```bash
hermes
```

配置模型和工具：

```bash
hermes model
hermes tools
hermes status
```

启动消息网关：

```bash
hermes gateway setup
hermes gateway start
```

创建定时任务：

```bash
hermes cron create "every day at 10am Asia/Shanghai" \
  "生成租房运营日报：新增线索、待授权、待审核、待上架、超过24小时未更新房源。"
```

在聊天里也可以直接说：

```text
每天上午 10 点生成租房运营日报，并发到 Telegram。
```

配置浏览器自动化：

```bash
hermes tools
```

在交互界面里选择 Browser Automation，再按实际需求选择 Browserbase、Browser Use、local Chrome/CDP、local Chromium 或 Camofox。

## 8. 本项目推荐架构

### 8.1 合规运营自动化架构

推荐链路：

1. 线索发现：只记录原帖链接、平台、发布时间、区域、价格、房源类型、公开摘要，不复制图片全文、不抓联系方式。
2. 人工复核：运营判断是否值得触达。
3. 授权触达：Hermes 生成私信草稿，由人工发送。
4. 自主提交：发帖人到本站表单提交房源资料，并勾选授权。
5. 材料审核：Hermes 检查材料完整性，给出验真等级建议。
6. 人工上架：运营确认后发布到平台。
7. 定时复核：Hermes 检查房源状态更新时间和授权有效期。

### 8.2 数据结构建议

至少维护以下表：

- `leads`：线索表，记录原帖链接、平台、区域、价格、房源类型、发现时间、复核状态。
- `outreach`：触达表，记录触达时间、触达账号、话术版本、对方回复、是否拒绝。
- `authorizations`：授权表，记录授权人、授权范围、授权期限、撤回状态。
- `listings`：房源表，记录平台内房源信息、验真等级、费用清单、状态更新时间。
- `audit_logs`：操作日志，记录 agent 建议、人工操作、上架/下架原因。

### 8.3 工具分工

Hermes 负责：

- 定时任务。
- 数据表巡检。
- 授权状态提醒。
- 审核材料完整性检查。
- 日报周报。
- 运营话术草稿。
- SOP skill 沉淀。

OpenClaw 负责：

- 本机网页查看。
- 少量页面截图。
- 人工监督下复制公开链接。
- 我们自有后台的辅助录入。
- 单条房源人工核验辅助。

## 9. 合规边界

禁止自动化执行：

- 批量抓取小红书、豆瓣、闲鱼原帖全文、图片、联系方式并发布到本站。
- 绕过登录、验证码、反爬、访问频控。
- 批量私信陌生用户引流。
- 自动创建大量账号。
- 未取得授权即公开展示对方帖子内容。
- 将未验证房源标记为真实房源。

允许自动化辅助：

- 保存原帖链接和最小必要摘要，供内部复核。
- 生成私信草稿。
- 记录授权状态。
- 提醒人工复核。
- 检查本站提交材料是否完整。
- 汇总公开渠道趋势，但不复制可识别个人信息。

## 10. 最终建议

第一阶段不要同时深度部署两个系统。建议：

1. 先用 Hermes 作为主运营中枢，搭建线索台账、授权流程、审核提醒和日报。
2. 只在需要本机浏览器辅助时使用 OpenClaw。
3. 所有外部平台动作都采用“人确认、人发送、人授权”的半自动模式。
4. 等 30 天 MVP 跑出真实线索转化率后，再决定是否写自定义 Hermes skill 或 MCP 工具接入数据库。

严厉一点说：本项目的胜负不取决于哪个 agent 更会操作浏览器，而取决于你能否建立“可审计的授权房源供应链”。Hermes 更适合做这条供应链的大脑，OpenClaw 更适合做人的浏览器副手。
