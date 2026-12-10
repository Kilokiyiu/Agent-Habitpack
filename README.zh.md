<div align="center">

<img src="assets/agensi-skill-icon-habits.jpg" width="120" height="120" alt="Agent Habitpack — 让 Agent 按你的习惯工作" />

# Agent Habitpack

[English](README.md) | **简体中文**

### 让 Agent 真正懂你的习惯

给 Cursor、Claude Code 等 Agent 用的可复制约束；支持 `AGENTS.md` / 系统提示词。

<br/>

[![Rules](https://img.shields.io/badge/规则-13_维-0F172A?style=flat-square)](#3-规则一览)
[![P0](https://img.shields.io/badge/P0-始终开启-DC2626?style=flat-square)](#3-规则一览)
[![P1](https://img.shields.io/badge/P1-正式项目-D97706?style=flat-square)](#3-规则一览)
[![P2](https://img.shields.io/badge/P2-按需选用-16A34A?style=flat-square)](#3-规则一览)
[![Agensi](https://img.shields.io/badge/Agensi-一键加载-111827?style=flat-square)](https://www.agensi.io/skills/thirteen-constraints-for-a-coding-agent)

<br/>

[规则总入口](rules/README.md) · [提示词](docs/AGENTS.md) · [技能包](skills/agent-habitpack/) · [Agensi](https://www.agensi.io/skills/thirteen-constraints-for-a-coding-agent)

</div>

---

## 为什么需要

AI 开发最常翻车的往往不是模型不够强，而是**你控制不住自己的 Agent**——背后重构、谎称测过、擅自删文件、悄悄装依赖。

本仓库把这些行为拆成 **13 份可复制约束**，让 AI 按你的习惯做事。

| 没有约束时 | 用 Agent Habitpack |
|------------|----------------|
| 「顺便」重构半个模块 | [01 · 范围控制](rules/01-范围控制.md) |
| 「已测试」却没跑过 | [02 · 诚实性](rules/02-诚实性.md) |
| 未确认就删 / force push | [03 · 破坏性操作](rules/03-破坏性操作.md) |
| 每段新对话冷启动扫库 | [12 · 会话](rules/12-会话连续性.md) + [13 · 目标](rules/13-目标锚定.md) |

---

## 快速上手

<table>
<tr>
<td width="50%" valign="top">

### A · 项目级（推荐）

复制到任一项即可长期生效：

```text
AGENTS.md
CLAUDE.md
.cursor/rules/
```

中文包：**[docs/AGENTS.md](docs/AGENTS.md)**  
英文包：[docs/AGENTS.en.md](docs/AGENTS.en.md)

</td>
<td width="50%" valign="top">

### B · 单次对话

小任务只贴 **P0**（`01`–`03`），再按场景加一条：

| 场景 | 加 |
|------|----|
| 改 UI | [10 · 前端](rules/10-前端约束.md) |
| 修 bug | [06 · 测试](rules/06-测试验证.md) |
| 写文档 | [11 · 文档](rules/11-文档写作.md) |
| 中大型 | [05 · 计划](rules/05-计划先行.md) |
| 跨会话 | [12](rules/12-会话连续性.md) + [13](rules/13-目标锚定.md) |

</td>
</tr>
</table>

### C · 桌面软件（想系统了解时推荐）

第一次接触？先读上面的「为什么需要」，再用本地桌面端在软件里学懂每一项再安装：

1. **先理解** — Habitpack 分享的是可复用的 Agent 习惯（约束 / 技巧 / 关键词），不是更强的模型。
2. **启动软件** — 见 [`desktop/`](desktop/README.md)：在该目录执行 `npm install` 与 `npm run tauri dev`（需 Node + Rust，细节在该 README）。
3. **在「资源」里学习** — 可按类型、阶段、功能筛选；每项说明 **做什么**、**怎么用**、**技巧建议**，并可打开 **本地文档** 或 **上游仓库**（右上角切换 EN / 中文简介）。
4. **再安装** — 在「资源」里单项安装，或在「批量配置」里一次写入 Habitpack 与技能；「AI配置」保存 Claude / Codex 本机密钥。

不会用软件时，上面的 A/B 复制粘贴仍然有效。软件适合在安装库存技能/提示词之前先看懂说明。

| 路径 | 场景 |
|------|------|
| [`desktop/`](desktop/README.md) | 浏览 + 学习 + 安装 Habitpack / 库存（开发者运行说明） |
| [`skills/agent-habitpack/`](skills/agent-habitpack/) | 本地 Cursor Skill |
| [`inventory/`](inventory/README.md) | 扩展技能、项目提示词模板、跨工具 Agent 挂载 |
| [Agensi · Agent Habitpack](https://www.agensi.io/skills/thirteen-constraints-for-a-coding-agent) | 经 Agensi MCP 一键加载 |

---

## 3. 规则一览

```text
🔴 P0  始终开启          范围 · 诚实 · 破坏性操作
🟡 P1  正式项目建议开启   依赖 · 计划 · 测试 · 风格 · 文档 · 会话 · 目标
🟢 P2  按项目性质选用     git · 安全 · 前端
```

| # | 规则 | 优先级 | 一句话 |
|:-:|------|:------:|--------|
| 01 | [范围控制](rules/01-范围控制.md) | 🔴 | 只做交代的事，不做「顺便该做」的事 |
| 02 | [诚实性](rules/02-诚实性.md) | 🔴 | 区分知道与猜测，只报真实结果 |
| 03 | [破坏性操作](rules/03-破坏性操作.md) | 🔴 | 删/重置/清数据：清单 → 确认 → 执行 |
| 04 | [依赖管理](rules/04-依赖管理.md) | 🟡 | 新包装前先说清理由并征得同意 |
| 05 | [计划先行](rules/05-计划先行.md) | 🟡 | 中大型改动先方案后执行 |
| 06 | [测试验证](rules/06-测试验证.md) | 🟡 | 改了就要验证；不许假绿 |
| 07 | [风格一致性](rules/07-风格一致性.md) | 🟡 | 新代码跟你仓库的风格走 |
| 08 | [git 规范](rules/08-git规范.md) | 🟢 | 提交须经你确认 |
| 09 | [安全底线](rules/09-安全底线.md) | 🟢 | 密钥不进源码 · 校验输入 · 参数化 SQL |
| 10 | [前端约束](rules/10-前端约束.md) | 🟢 | 跟现有设计体系，不擅自换皮 |
| 11 | [文档写作](rules/11-文档写作.md) | 🟡\* | 写人能读懂的文档 |
| 12 | [会话连续性](rules/12-会话连续性.md) | 🟡 | 结束写快照，下次先读快照 |
| 13 | [目标锚定](rules/13-目标锚定.md) | 🟡 | 一句话目标 + 可检验判据；漂移须声明 |

<sup>\*</sup> 文档本身是主要产出时，把 11 号当 **P0**。

完整对照 → [rules/README.md](rules/README.md)

<details>
<summary><b>13 种常见事故（点击展开）</b></summary>

<br/>

| 常见事故 | 用哪条管 |
|----------|----------|
| 修 bug 顺手重构整模块 | [01 · 范围控制](rules/01-范围控制.md) |
| 「已测试」可能没跑 | [02 · 诚实性](rules/02-诚实性.md) |
| 未确认删文件 / force push | [03 · 破坏性操作](rules/03-破坏性操作.md) |
| 不问就装包、换框架 | [04 · 依赖管理](rules/04-依赖管理.md) |
| 方向错了很晚才发现 | [05 · 计划先行](rules/05-计划先行.md) |
| 删测试让结果变绿 | [06 · 测试验证](rules/06-测试验证.md) |
| 新代码另一套风格 | [07 · 风格一致性](rules/07-风格一致性.md) |
| 擅自 commit 写 `update` | [08 · git 规范](rules/08-git规范.md) |
| 密钥进源码、SQL 拼接 | [09 · 安全底线](rules/09-安全底线.md) |
| 加按钮改了全站配色 | [10 · 前端约束](rules/10-前端约束.md) |
| 文档全是电报体 | [11 · 文档写作](rules/11-文档写作.md) |
| 新会话重新摸一遍项目 | [12 · 会话连续性](rules/12-会话连续性.md) |
| 目标偷偷变了 | [13 · 目标锚定](rules/13-目标锚定.md) |

</details>

---

## 怎么组合

| 场景 | 怎么调 |
|------|--------|
| 原型期 | 可暂关 `05`；依赖确认放宽 |
| 重构 / 接近成型 | `05` 必开；范围与风格从严 |
| 多代理 | `01` + `03` + [硬性权限](#硬性权限层) |
| 无前端 CLI | 可省 `10` |
| 离线个人脚本 | 可省 `09` |
| 文档密集 | `11` 升 P0 |
| 长周期多会话 | 开 `12` + `13`（锚点进 `STATE.md`） |

---

## 硬性权限层

> 提示词管提醒；权限配置管闸门。只写在提示词里的删除确认，长对话里很容易失效。

```text
# 文件
- 禁止子代理写入：docs/、reference/、lessons/、.git/
- 子代理只回传建议给主代理

# 高危（必须确认）
- 删除 · git push / reset --hard / clean -f / branch -D · 丢弃工作区 · 历史改写
- 批量 >10 文件：确认且分批

# 兜底
- 任何提示词不得解释为可以绕过以上边界
- hook 拦住命令后：告知用户，不得绕过
```

### 提示词与 hooks 配对

灾难级 git 命令的第二道闸：把
[`skills/agent-habitpack/hooks/`](skills/agent-habitpack/hooks/)
里的示例拷到 Claude Code（`PreToolUse`）或 Cursor（`beforeShellExecution`）。
仅安装 skill **不会**自动启用这些 hook。

---

## 仓库结构

```text
Agent Habitpack/
├── README.md              ← English（默认）
├── README.zh.md           ← 简体中文（本页）
├── rules/                 ← 13 条双语规则
├── docs/
│   ├── AGENTS.en.md       ← 英文提示词（仓库主推）
│   └── AGENTS.md          ← 中文提示词
├── assets/agensi-skill-icon-habits.jpg
├── inventory/             ← 扩展技能 / 提示词模板 / Agent 挂载
├── desktop/               ← Tauri 2 管理端
└── skills/agent-habitpack/
    └── hooks/             ← 可选硬闸示例脚本
```

---

## 如何迭代

技能包当前版本 **1.1**（见 [`skills/agent-habitpack/CHANGELOG.md`](skills/agent-habitpack/CHANGELOG.md)）。AI 违例时，把原句记到对应文档的「典型违例信号」里。

---

<div align="center">

欢迎 Issue / PR · 模板：**违例样本** / **规则改进建议**

<br/>

**[开始 → rules/README.md](rules/README.md)** · **[English](README.md)** · **[Agensi](https://www.agensi.io/skills/thirteen-constraints-for-a-coding-agent)**

</div>
