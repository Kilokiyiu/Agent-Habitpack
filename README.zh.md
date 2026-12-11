<div align="center">

<img src="assets/logo.png" width="140" height="140" alt="Agent Habitpack" />

# Agent Habitpack

*本机 Agent 管理工具 · 让 Agent 按你的习惯工作*

[English](README.md) | **简体中文**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Tauri](https://img.shields.io/badge/Tauri-2-FFC131)](https://tauri.app/)
[![React](https://img.shields.io/badge/React-19-61DAFB)](https://react.dev/)
[![Rust](https://img.shields.io/badge/Rust-stable-DEA584)](https://www.rust-lang.org/)

</div>

**Agent Habitpack Desktop** 是跑在你电脑上的 Agent 管理工具，面向 Cursor、Claude Code、Codex 等 AI 工具。用来管理行为规则、skill、项目提示词和本机模型配置。默认带 Habitpack 当行为底线；也可按任务挑选仓库自带扩展，或导入外部内容到本机库后写入各工具配置。

---

## 核心功能

| 模块 | 说明 |
|------|------|
| **资源** | 应用内目录：Habitpack 行为规则、仓库自带 skill（`SKILL.md` 流程）、项目提示词模板、agent 配置。可按类型、开发阶段、功能筛选。点开可读简介、用法、技巧和全文，并可安装，或打开本地文档、上游仓库。 |
| **批量配置** | 面向单个编码工具的写入面板：选工具与项目文件夹，用预设或勾选 skill，把 Habitpack 规则和技能目录写到约定路径。常与「资源」搭配——那边挑内容，这里写入配置。 |
| **AI 配置** | 本机保存 Claude Code、Codex 的供应商 API Key 与 Base URL，可选设为当前提供商；不进本 git 仓库。 |
| **本地库** | 导入仓库外的 skill 或规则：含 `SKILL.md` 的文件夹、规则类 markdown，或 git 地址（浅克隆）。带「本地」标记，重启保留，可删除；默认不改 `inventory/catalog.json`。 |
| **Habitpack 种子** | 内置十三条行为规则（范围控制、诚实性、破坏性操作确认等），正文在 `rules/` 和 `docs/AGENTS.md`，作为 Agent 默认底线。可在「资源」阅读，经「批量配置」或复制提示词包装进项目。 |
| **仓库扩展** | 随仓库发布、由 `catalog.json` 索引的额外内容（skill、提示词模板、agent 配置），出现在「资源」和「批量配置」。详见 [`inventory/`](inventory/README.md)。 |

不用图形界面时，仍可复制 [`docs/AGENTS.md`](docs/AGENTS.md) 进项目，或经 [Agensi](https://www.agensi.io/skills/thirteen-constraints-for-a-coding-agent) 加载技能包。细则见下方「不用桌面时」。

底层是 Tauri（React + Rust），技术栈与命令表见 [`desktop/README.md`](desktop/README.md)。

---

## 快速开始

### 前置要求

- [Node.js](https://nodejs.org/)（含 npm）
- [Rust stable](https://rustup.rs/)（`rustc`、`cargo`）
- Windows：安装带 C++ 工作负载的 [Visual Studio Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/)（MSVC）
- 从 git 地址导入时：本机 PATH 上有 `git`

国内若 Rust 组件下载过慢，可尝试镜像，例如把 `RUSTUP_DIST_SERVER` 和 `RUSTUP_UPDATE_ROOT` 指到 `https://rsproxy.cn`。

### 本地运行

```bash
cd desktop
npm install
npm run tauri dev
```

应用会从当前目录向上查找 `inventory/catalog.json`，因此在独立安装包就绪前，请始终从本仓库启动。

### 建议操作顺序

1. 打开「资源」，按任务用类型、阶段、功能筛选，读简介与预览后安装。
2. 要一次写入多件：打开「批量配置」，选工具和项目文件夹。
3. 第三方模型：在「AI 配置」保存本机密钥。
4. 外部 skill：资源页用「添加文件夹」或「添加 URL」进本地库。

---

## 不用桌面时

| 做法 | 适用场景 |
|------|----------|
| 复制 [`docs/AGENTS.md`](docs/AGENTS.md) 代码块到 `AGENTS.md`、`CLAUDE.md` 或 `.cursor/rules/` | 要全量约束（含中文去 AI 味）进项目 |
| 单次对话粘贴 P0（规则 01–03） | 小任务；更多条目见 [`rules/README.md`](rules/README.md) |
| [Agensi · Agent Habitpack](https://www.agensi.io/skills/thirteen-constraints-for-a-coding-agent) | 经 Agensi MCP 一键加载技能包 |
| [`inventory/INSTALL.md`](inventory/INSTALL.md) | 不用图形界面时手动安装仓库扩展 |

---

## 安全说明

- API 密钥只写在本机工具配置或环境变量里，不要提交进本仓库。
- 「AI 配置」页不会把密钥写入 git。
- 从 URL 导入会在本机执行 `git clone`；请只导入你信任的来源。
- 用户库默认不写进 `inventory/catalog.json`；要合进仓库发布内容时，按 [`inventory/SCHEMA.md`](inventory/SCHEMA.md) 的 absorb 标准主动处理。

---

## 文档导航

| 文档 | 说明 |
|------|------|
| [desktop/README.md](desktop/README.md) | 桌面端运行、标签页、用户库、Rust 命令与目录说明 |
| [docs/README.md](docs/README.md) | 按角色排序的文档总表 |
| [rules/README.md](rules/README.md) | Habitpack 规则总入口（简体中文） |
| [inventory/README.md](inventory/README.md) | 仓库扩展概览；资产种类与 catalog 字段 |
| [inventory/SCHEMA.md](inventory/SCHEMA.md) | 目录字段与用户库边界 |
| [skills/agent-habitpack/](skills/agent-habitpack/) | Cursor Skill 和 Agensi 包 |
| [English README](README.md) | 英文版说明 |

---

## 贡献与许可

欢迎提交产品缺陷、安装失败复现，以及 Habitpack 违例原句（便于改进规则页的「典型违例信号」）。

本项目采用 [MIT License](LICENSE) 开源。仓库扩展内各上游资产的许可以 [`inventory/ATTRIBUTION.md`](inventory/ATTRIBUTION.md) 为准。

---

Built for people who want agents that follow habits — not vibes.
