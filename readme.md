# SmartCommit

> AI 多 Agent 协作代码变更分析工具 — 自动分析 Git Diff，生成结构化 Commit Message 与 PR 描述

## 项目解决的核心痛点

开发者在日常工作中频繁面临两个低效场景：

1. **Commit Message 撰写低效** — 面对大量变更文件，手动编写规范的 commit message 耗时且质量参差不齐
2. **PR 描述缺乏结构** — PR 描述往往只有简单的一句话，缺少变更范围、影响分析、风险评估等关键信息

SmartCommit 通过 **多 Agent 协作架构** 自动完成这些工作：扫描代码变更 → 分析变更意图 → 生成结构化输出。

## 核心架构：多 Agent 协作流水线

```
┌─────────────────┐      ┌──────────────────┐      ┌─────────────────┐
│  DiffScanner    │ ──→  │  ChangeAnalyzer  │ ──→  │  MessageWriter  │
│  (扫描 Agent)    │      │  (分析 Agent)     │      │  (输出 Agent)    │
│                 │      │                  │      │                 │
│ • Git Diff 解析  │      │ • 变更类别判定     │      │ • Commit Message│
│ • 文件状态识别    │      │ • 影响范围评估     │      │ • PR 描述生成    │
│ • 语言分布统计    │      │ • 风险评级         │      │ • 推理过程记录   │
│ • 模块分组       │      │ • 长链推理         │      │ • Checklist     │
└─────────────────┘      └──────────────────┘      └─────────────────┘
                              │
                    Orchestrator 编排
```

### Agent 职责

| Agent | 职责 | 输入 | 输出 |
|-------|------|------|------|
| **DiffScanner** | 扫描 Git 工作目录 | 仓库路径 | 文件列表 + Diff 内容 + 统计 |
| **ChangeAnalyzer** | 长链推理分析变更意图 | 扫描结果 | 类别 + 风险 + 推理过程 |
| **MessageWriter** | 生成结构化输出 | 分析结果 | Commit Message + PR 描述 |

### 推理链（Chain-of-Thought）

ChangeAnalyzer 执行三步推理：

1. **范围评估** — 多少文件？哪些模块？新增/修改/删除比例？
2. **类别判定** — 通过模式匹配投票确定主类别（feature / bugfix / refactor / docs / style / chore）
3. **影响分析** — 识别高风险变更（涉及删除、API、安全、数据库等）

## 快速开始

```bash
# 克隆仓库
git clone https://github.com/your-username/smartcommit.git
cd smartcommit

# 完整分析（在任意 Git 仓库中运行）
node /path/to/smartcommit/src/cli.js

# 只生成 Commit Message
node src/cli.js --commit

# 只生成 PR 描述
node src/cli.js --pr

# 只分析暂存区
node src/cli.js --staged

# JSON 格式输出（适合管道使用）
node src/cli.js --json
```

## 使用示例

```bash
# 在你的项目目录中运行
cd my-project

# 完整模式 — 输出分析报告 + Commit Message + PR 描述
node ~/smartcommit/src/cli.js

# 快速模式 — 只要 Commit Message
node ~/smartcommit/src/cli.js --commit

# 暂存区模式 — 只分析 git add 后的内容
git add .
node ~/smartcommit/src/cli.js --staged --pr
```

## 输出示例

### Commit Message

```
feat(router, auth): 新增 2 个文件的功能实现

✨ 新增 2 个文件的功能实现

变更范围：3 个文件，2 个模块
代码变动：+127 / -3（净 124 行）

主要变更：
  🆕 src/router/index.ts
  🆕 src/auth/middleware.ts
  📝 src/app.ts
```

### PR 描述

```markdown
# ✨ PR: 新功能 (3 文件变更)

## 📋 变更摘要

| 指标 | 数值 |
|------|------|
| 变更文件数 | 3 |
| 新增行数 | +127 |
| 删除行数 | -3 |
| 净变动 | +124 行 |
| 影响模块 | src/router, src/auth |

## 🔍 变更详情
...
```

## 为什么选择多 Agent 架构？

| 方面 | 单体 LLM | 多 Agent 协作 |
|------|----------|--------------|
| 专注性 | 一个 Prompt 做所有事 | 每个 Agent 专注一个任务 |
| 可维护性 | 修改一处影响整体 | 单独修改任意 Agent |
| 可扩展性 | 难以扩展新能力 | 新增 Agent 即扩展能力 |
| 推理深度 | 浅层理解 | 长链推理 + 多步分析 |

## 技术栈

- **Runtime:** Node.js (ESM)
- **版本控制:** Git CLI
- **架构模式:** Multi-Agent Pipeline + Chain-of-Thought
- **输出格式:** Markdown + JSON

## License

MIT
