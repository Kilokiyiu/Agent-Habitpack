# Source Notes

这些笔记来自用户提供的截图、粘贴文本和对话整理。它们用于说明每篇文章对本项目的贡献，不是原文复刻。

社区文章只记录项目最初的启发和归属，不作为跨平台行为的权威依据。涉及加载顺序、Skill 格式、Memory、Rules、Hook 或 MCP 的当前事实时，应重新查询目标平台官方文档。

## 当前官方依据

- Agent Skills Specification：https://agentskills.io/specification
- OpenAI AGENTS.md：https://learn.chatgpt.com/docs/agent-configuration/agents-md
- OpenAI Harness Engineering：https://openai.com/index/harness-engineering/
- Anthropic Claude Code Memory：https://code.claude.com/docs/en/memory
- Gemini CLI GEMINI.md：https://geminicli.com/docs/cli/gemini-md/

发布引用社区文章前，请再次打开原链接，人工核对标题、作者、日期和是否需要补充致谢。

## 1. CLAUDE.md 维护与指令预算

- 标题：腾讯面试官问CLAUDE.md维护，我只说了两个词，他当场愣住了！！
- 作者：沉默王二
- 链接：https://juejin.cn/post/7645501139741327401

对本项目的贡献：

- 提供“指令不要写成百科全书”的核心主线。
- 强调常驻上下文要短，长期稳定规则才值得写进去。
- 支持把具体流程拆到 skills/rules/memory/hooks，而不是堆进全局 Agent。

适合沉淀到：

- `SKILL.md` 的核心原则；
- `article.md` 的主论点；
- “Agent 指令手术刀”这个比喻。

## 2. Codex 工程体系入门

- 标题：Codex 工程化实践指南：深入理解 AGENTS.md、SKILL.md 与 MCP
- 作者：Lei_official
- 链接：https://juejin.cn/post/7616666752521404416

对本项目的贡献：

- 给小白解释 `AGENTS.md`、`SKILL.md`、MCP 三件套。
- 适合作为“先认识地图，再谈怎么削薄”的前置章节。
- 帮助说明 `AGENTS.md` 是规则，`SKILL.md` 是可复用流程，MCP 是外部能力连接。

适合沉淀到：

- 小白解释；
- 术语附录；
- README 的适用人群说明。

## 3. Claude Code 五大能力与工具边界

- 标题：你大概率没用对 Claude Code 的五大能力
- 作者：Niubility
- 链接：https://juejin.cn/post/7637046499474276415

对本项目的贡献：

- 强调不要把所有问题都塞进 `CLAUDE.md` 或 `AGENTS.md`。
- 帮助区分 rules、skills、subagents、hooks、agent teams、MCP 各自解决什么。
- 给“工具分诊”提供依据：不同问题放不同层，不要一把刀切所有菜。

适合沉淀到：

- `SKILL.md` 的 buckets；
- `article.md` 的“放哪里”判断表；
- 后续更详细的 decision matrix。

## 4. 普通用户把 Codex 调顺手

- 标题：我最近把 Codex 用顺手了，分享一下我是怎么把它调成适合自己工作流的
- 作者：这里有个bug
- 链接：https://juejin.cn/post/7617781226364239906

对本项目的贡献：

- 非常贴近普通用户视角。
- 强调先写基础规则，再沉淀 Prompt，最后封装 Skill。
- 适合支撑“小白不要一上来就堆 Skill”的文章段落。

适合沉淀到：

- `article.md` 的小白路线；
- “先能用，再变专业”的表达；
- 个人工作流配置不是标准答案的提醒。

## 5. 跨工具 Rules 和 Skills 规范

- 标题：三大编程智能体的RULES和SKILLS规范！
- 作者：甲维斯
- 链接：https://juejin.cn/post/7599543345980555291

对本项目的贡献：

- 提供 Claude / Codex / Gemini 等工具的横向视角。
- 强调 rules 管常驻规则，skills 管可复用工作流。
- 支持我们把本项目写成跨平台方法论，而不是绑定某一个平台路径。

适合沉淀到：

- README 的跨平台说明；
- `SKILL.md` 的“不要写死平台细节”；
- `glossary.md` 的 Rules / Skills 解释。
