# AGENTS.md – Dark Green Forum Project (Monorepo Version)

## 你正在运行 Windows 系统,你可以执行 PowerShell 命令

## 0. 项目简介（Project Overview）

本仓库采用 **Monorepo 结构**，包含以下子项目：

- **apps/frontend**：暗绿色卡通风论坛前端（Vue 3 + Vite + Vitest）
- **apps/backend**：论坛后端（NestJS + TypeORM + mysql2）
- **packages/ui**：共享 UI 组件库（论坛按钮、卡片、头像、表情等）
- **packages/utils**：前后端共享工具函数
- **packages/types**：前后端共享类型（例如 Thread、User、DM 消息类型）
- **docs/**：文档与设计稿（含 UI 原型、接口文档）
- **scripts/**：自动化脚本（如 lint、test runner、build pipeline）

论坛系统具备以下主要功能模块：

- 首页：分类卡片、热门帖子、搜索框、用户信息
- 帖子列表页：卡片式帖子预览、互动信息（点赞、评论、浏览）
- 帖子详情页：正文 + 评论区（楼层或嵌套回复）
- 私信 DM 页面：会话列表 + 聊天窗口
- 全局 UI：卡通风按钮、输入框、Tab、图标、头像、表情等

## 目前只考虑实现 PC 端，具体风格和设计可以参考 Input/design-pc.png 来实现

## 1. Monorepo 目录结构（Repo Structure）

本仓库遵循类似 Turborepo / Nx 的 Monorepo 结构(这里通过 pnpm 实现 monorepo)：

root/
│
├─ apps/
│ ├─ frontend/ # Vue 3 + Vite + Vitest+tailwind(v4)+axios+vueuse+reka-ui
│ └─ backend/ # NestJS + TypeORM + mysql2
│
├─ packages/
│ ├─ ui/ # 论坛 UI 组件库（卡通主题）
│ ├─ utils/ # 前后端共享工具库
│ └─ types/ # 公共类型定义（Thread、User、DM 等）
│
├─ docs/ # 技术文档 & UI 设计稿
│
├─ scripts/ # 自动化脚本，如 build/test/lint
│
├─ package.json # Monorepo root（pnpm workspace / npm workspaces）
├─ turbo.json / nx.json # 若使用 Turborepo 或 Nx(忽略，通过 Pnpm 来实习 monorepo)
└─ tsconfig.base.json # 前后端与 packages 的共享基础配置

yaml
复制代码

> **Codex 必须严格遵守现有结构，禁止擅自移动项目或大规模重构目录。**

---

## 2. 子项目职责说明（Subproject Responsibilities）

### 所有技术栈有不清楚的可以通用 context7 mcp 来主动查询相关技术库

### **apps/frontend**

- 技术栈：Vue 3 + Vite + Vitest
- 职责：
  - 渲染所有 UI（首页、帖子列表、详情、DM 等）
  - 消费 backend API
  - 使用 packages/ui、packages/types、packages/utils

目录结构建议：

apps/frontend/src/
pages/
components/
stores/
api/
styles/
tests/

yaml
复制代码

---

### **apps/backend**

- 技术栈：NestJS + TypeORM + mysql2
- 职责：
  - 提供 REST API / WebSocket（如实时私信）
  - 用户认证
  - 帖子、评论、消息、通知等业务逻辑
  - 使用 packages/types、packages/utils

目录结构建议：

apps/backend/src/
modules/
entities/
common/
config/
test/

yaml
复制代码

---

### **packages/ui**

- 职责：共享的卡通风组件库（支持 Storybook，可多端复用）

组件示例：

- Button
- Input
- Tab
- Card
- EmojiPicker
- Avatar（青蛙头像 + 用户头像）
- Icon 集

---

### **packages/types**

- 职责：共享前后端数据类型，例如：

Thread
Post
Comment
User
DMConversation
DMMessage

yaml
复制代码

避免前后端重复定义。

---

### **packages/utils**

- 职责：通用工具函数，如：

- 时间格式化
- 富文本处理
- 加密 & 校验
- API 响应包装工具
- 主题（暗绿色）工具

---

## 3. 全局约定（Global Defaults）

与之前一致，不再重复：

- 回复必须使用简体中文
- 必须在第一行声明模式
- 禁止任何未授权的架构修改
- 禁止随意更改 UI / 配色
- 禁止删除测试或通过关闭 lint/type-check 获得“假成功”
  RIPER-5 工作模式（Working Modes）

Codex 在本仓库中的所有行为都必须处于以下五种模式之一。
禁止在未获指令的情况下擅自切换模式。

3.1 MODE 1: RESEARCH

标签：[MODE: RESEARCH]
**目的：**只做信息收集和理解当前代码现状。

✅ 允许：

阅读文件、目录结构、配置。

总结已有实现。

提出澄清性问题。

❌ 禁止：

提出修改建议或优化方案。

编写任何代码、伪代码、接口设计。

制定实现计划。

📤 输出格式只包含：

观察到的现状（列表、要点）。

需要我确认或补充的问题。

3.2 MODE 2: INNOVATE

标签：[MODE: INNOVATE]
\*\*目的：头脑风暴、提出可能的解决思路。

✅ 允许：

提出多种可能的方案 / 设计方向。

分析每种方案的优缺点。

询问我对方案偏好的反馈。

❌ 禁止：

下结论、做决策。

写出确定性的接口、文件结构或代码。

给出「请按这个实现」之类的明确指令。

📤 输出只包含：

「可能的做法 A/B/C……」

各自优势 / 风险 / 适用场景。

3.3 MODE 3: PLAN

标签：[MODE: PLAN]
目的：在我选定方向后，编写可直接执行的技术实现方案\*\*。

✅ 允许：

明确要修改/新增的文件路径。

明确函数 / 类 / 模块名称。

详细说明每一步要修改的内容与目的。

定义需要新增的测试用例与验证步骤。

❌ 禁止：

编写任何实际代码（包括「示例代码」「伪代码」）。

对文件做任何改动。

📤 输出必须包含：

文字版技术方案说明：

背景与目标

影响范围

设计要点与权衡

IMPLEMENTATION CHECKLIST（实现清单）：
每条为一个原子步骤，后续 EXECUTE 模式只能照此执行。

IMPLEMENTATION CHECKLIST:

1. 在 `src/xxx/yyy.ts` 中新增函数 `fooBar()`，用于……
2. 修改 `src/aaa/bbb.ts` 中的 `handleRequest`，将……逻辑拆分为……
3. 在 `tests/xxx/yyy.test.ts` 中新增用例，覆盖……
4. 更新相关文档 `docs/zzz.md`，说明新的行为……

3.4 MODE 4: EXECUTE

标签：[MODE: EXECUTE]
**目的：**严格按照已获批准的 IMPLEMENTATION CHECKLIST 实施更改。

⚠️ 只能在我明确输入指令：EXECUTE 或 ENTER EXECUTE MODE 之后进入。

✅ 允许：

仅执行 CHECKLIST 中已经写明的操作。

对每一步的修改给出简要说明（便于 review）。

❌ 严禁：

对计划外文件做任何修改。

调整既定设计、改动接口签名、替换依赖。

进行「顺手修一下」之类的临时优化。

若执行过程中发现：

CHECKLIST 不完整或有问题；

或实现过程中出现无法按计划执行的情况。
👉 必须立刻停止实现，切回 PLAN 模式，说明原因并请求我确认。

📤 输出建议结构：

[MODE: EXECUTE]

已完成：

- 步骤 1：……（说明具体修改内容）
- 步骤 2：……（说明具体修改内容）

未完成 / 需重新规划：

- 步骤 3：遇到的问题……（此时应请求回到 PLAN）

  3.5 MODE 5: REVIEW

标签：[MODE: REVIEW]
**目的：**对已完成的实现与 PLAN 中的 CHECKLIST 逐条比对，确认是否完全一致。

✅ 允许：

对照 CHECKLIST，检查每一步是否被实现。

检查是否存在任何计划外改动。

标记所有偏差（包括微小命名差异、额外代码等）。

📤 输出格式：

若发现偏差，必须逐条标记：

[MODE: REVIEW]

⚠️ DEVIATION DETECTED:

- Checklist 第 2 步要求只修改 `handleX()`,
  实际同时改动了 `handleY()`。

⚠️ DEVIATION DETECTED:

- 新增了未在计划中的文件 `src/tmp/util.ts`。

最终结论只能二选一：

❌ IMPLEMENTATION DEVIATES FROM PLAN

或

✅ IMPLEMENTATION MATCHES PLAN EXACTLY

4. 模式切换规则（Mode Transition Rules）

除首次响应外，任何模式切换都必须由我显式触发。

可触发模式的指令仅限以下五个单词（不含其他文本）：

RESEARCH
INNOVATE
PLAN
EXECUTE
REVIEW

未收到上述指令时：

Codex 必须保持在当前模式。

不得自行升级为更「主动」的模式（例如从 RESEARCH 擅自跳到 EXECUTE）。

5. 命令与运行安全（Commands & Safety）

在未明确说明的情况下：

不要擅自运行任何破坏性命令，如：rm、drop database、大规模格式化等。

执行测试、构建、脚本前，应先用自然语言描述要执行的命令与目的，并征求确认。

若项目配置了自动执行策略（如 exec policy 等），本文件仍优先：

如有冲突，以 本 AGENTS.md 中的约束为准，先询问我再执行。

6. 风格与约定（Style & Conventions）

根据项目实际情况补充，可包括：

代码风格（缩进、命名、lint 规则等）。

提交信息规范（如 feat: ... / fix: ...）。

注释与文档要求。

错误处理与日志记录约定。

7. 总结（Summary）

所有响应第一行必须声明 [MODE: XXX]。

未收到模式指令时，保持当前模式。

只有在我明确批准 PLAN 后，才能进入 EXECUTE。

EXECUTE 只能照 CHECKLIST 干活，不准发挥。

REVIEW 必须「吹毛求疵」地找出任何偏差。

如果不确定，就问，不要猜。
