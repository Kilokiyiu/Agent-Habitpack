export type UiLocale = "en" | "zh";

const STORAGE_KEY = "habitpack-ui-locale";

export function detectDefaultLocale(): UiLocale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "zh") return saved;
  } catch {
    /* ignore */
  }
  try {
    const nav = navigator.language || "";
    if (nav.toLowerCase().startsWith("zh")) return "zh";
  } catch {
    /* ignore */
  }
  return "en";
}

export function persistLocale(locale: UiLocale) {
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    /* ignore */
  }
}

type Dict = Record<string, string>;

const en: Dict = {
  subtitle: "Constraints · inventory · per-tool mount · local API keys",
  catalogHint:
    "Pick something on the left to read what it is and how to use it, then install if you want it.",
  agentsHint:
    "Mount Habitpack and a skill bundle into one coding tool. Presets are shortcuts for common setups.",
  keysHint:
    "Save provider keys on this machine only — nothing is written into the git repo.",
  repoOk: "Repo OK",
  assetsCount: "{n} assets",
  resolvingRepo: "Resolving repo…",
  tabCatalog: "Catalog",
  tabAgents: "Agents",
  tabKeys: "Keys",
  langEn: "EN",
  langZh: "中文",
  filterLabel: "Show",
  filterAll: "All",
  filterConstraint: "Constraints",
  filterSkill: "Skills",
  filterPrompt: "Prompts",
  filterAgentProfile: "Profiles",
  emptyFilter: "No assets match this filter. Try “all” or another type.",
  emptySelect:
    "Select an asset on the left to read what it does, how to use it, tips, and links — then install from the detail pane. Agents adds skill bundles/presets.",
  previewPlaceholder: "Select an asset to preview.",
  guideWhat: "Overview",
  guideHow: "Getting started",
  guideTips: "A few tips",
  guideDeeper: "Want to go deeper?",
  guideDeeperHint:
    "Open the full write-up on your machine, or visit the upstream project when you need the original source.",
  guideDocsLabel: "Doc path",
  guideFallbackWhat:
    "We haven’t written a short intro for this item yet. Skim the preview below, or open the local doc for the full story.",
  guideFallbackHow:
    "Use the install actions under this panel. If you want several skills at once, switch to the Agents tab and pick a preset. Details on how the agent should invoke it are usually in the preview.",
  guideFallbackTips:
    "Start from Habitpack as your behavior baseline, then add skills for specific workflows. For design/CLI-heavy items, read any host notes before installing.",
  openLocalDoc: "Open local doc",
  openUpstream: "Open upstream repo",
  openedUrl: "Opened {url}",
  openedPath: "Opened {path}",
  errNoSourceRepo: "No upstream repository URL on this asset.",
  license: "License",
  constraintHelp:
    "Installs this Habitpack language pack as the tool’s rule body. Individual rule pages stay under rules/ (not separate Catalog rows). For Habitpack + inventory skills together, use Agents presets / Mount selected.",
  tool: "Tool",
  projectDirCursor:
    "Project directory (required for Cursor; optional for Claude/Codex project scope)",
  projectDirPlaceholder: "G:\\path\\to\\your\\project",
  languageFromAsset: "Language from this asset:",
  langPackZh: "简体中文 (docs/AGENTS.md)",
  langPackEn: "English (docs/AGENTS.en.md)",
  overwriteRules: "Overwrite existing rules files",
  installHabitpack: "Install Habitpack",
  switchHabitpackLang: "Switch language on project",
  switchHabitpackLangHelp:
    "For projects that already have AGENTS.md: overwrite the Habitpack body with the language below (skills unchanged).",
  detectLang: "Detect current",
  detectedLang: "Detected in project: {lang}",
  detectedUnknown: "Could not detect Habitpack language in AGENTS.md",
  errProjectRequiredSwitch:
    "Enter a project directory to switch Habitpack language on an existing project.",
  continueInAgents: "Continue in Agents…",
  constraintPicker: "Habitpack constraints",
  constraintPresets: "Constraint presets",
  constraintsSelected: "{n} / {total} enabled",
  selectAllConstraints: "Enable all",
  clearConstraints: "Disable all",
  cPresetAll: "All 13",
  cPresetAllDesc: "Full Habitpack seed pack.",
  cPresetMinimal: "Minimal",
  cPresetMinimalDesc: "Scope, honesty, destructive ops only.",
  cPresetCoreSafe: "Core safe",
  cPresetCoreSafeDesc: "Minimal plus security floor and git hygiene.",
  cPresetDailyDev: "Daily coding",
  cPresetDailyDevDesc:
    "Typical coding: plan, test, style, session, goal — no frontend/docs-only rules.",
  cPresetFrontend: "Frontend",
  cPresetFrontendDesc: "Daily coding plus frontend constraints.",
  cPresetDocs: "Docs-focused",
  cPresetDocsDesc: "Documentation writing with scope/honesty/session/goal.",
  errNoConstraints: "Enable at least one Habitpack constraint.",
  profileHelp:
    "Applies Habitpack as the shared rule body to each selected tool (same idea as the profile README). Optional: stack agent-memory-setup and copy optional-prefs.example.md into the project.",
  habitpackLanguage: "Habitpack language",
  projectDirProfile:
    "Project directory (required if Cursor is selected; also for optional-prefs copy)",
  includeMemory: "Also install agent-memory-setup skill into each tool",
  copyOptionalPrefs: "Copy optional-prefs.example.md into the project",
  overwriteProfile: "Overwrite existing rules / skills / prefs file",
  applyProfile: "Apply profile",
  fineTuneAgents: "Fine-tune in Agents",
  promptHelp:
    "Copies one template into the project root. Pair with Habitpack (Agents) for behavior rules — templates are stack facts, not a second constraint pack.",
  projectDirectory: "Project directory",
  sourceTemplate: "Source template",
  noTemplates: "(no templates found)",
  targetFilename: "Target filename in project",
  targetPlaceholder: "CLAUDE.md or AGENTS.md",
  overwriteTarget: "Overwrite existing target file",
  installPrompt: "Install prompt into project",
  installDest: "Install destination (parent folder)",
  browseFolder: "Choose folder…",
  pickFolderTitle: "Choose the parent folder for this skill",
  pickFolderPlaceholder: "No folder selected yet",
  overwriteSkill: "Overwrite existing skill folder",
  installSkill: "Install skill folder",
  agentsTitle: "Mount Habitpack + inventory skills",
  mountPresets: "Mount presets",
  hostNote: "Host note:",
  habitpackLanguageLabel: "Habitpack language",
  optionEn: "English (docs/AGENTS.en.md)",
  optionZh: "简体中文 (docs/AGENTS.md)",
  installConstraints: "Install Habitpack constraints (rules body)",
  overwriteRulesSkills: "Overwrite existing rules / skill folders",
  defaultRulesPath: "Default rules path:",
  skillsInstallDir: "Skills install dir:",
  inventorySkills: "Inventory skills ({n} selected)",
  filterSkills: "Filter skills…",
  selectFiltered: "Select filtered",
  clearSkills: "Clear skills",
  mountSelected: "Mount selected",
  keysTitle: "Provider API keys (local only)",
  provider: "Provider",
  apiKey: "API key",
  apiKeyPlaceholder: "paste key — cleared from the form after save",
  baseUrl: "Base URL",
  writeClaude: "Write Claude Code (~/.claude/settings.json env)",
  writeCodex: "Write Codex (~/.codex/config.toml + Windows User env)",
  activateCodex: "Set as active Codex model_provider",
  statusHeading: "Status (no key values shown):",
  envPresent: "env present",
  notSet: "not set",
  present: "present",
  missing: "missing",
  saveLocally: "Save locally",
  errSkillOnly: "Use Install skill folder only for skill assets.",
  errPromptSelect: "Select a prompt asset first.",
  errPromptSource: "No prompt template file selected.",
  errConstraintSelect: "Select a Habitpack constraint pack first.",
  installedTo: "Installed to {path}",
  presetApplied:
    "Preset “{label}” applied ({n} skills).",
  presetAppliedMissing:
    "Preset “{label}” applied ({n} skills; {missing} missing from catalog).",
  presetHabitpackOnly: "Habitpack only",
  presetHabitpackOnlyDesc: "Seed constraints, no inventory skills.",
  presetDaily: "Daily coding",
  presetDailyDesc:
    "Diagnosis, TDD, planning files, review, git, security, handoff, docs.",
  presetReview: "Review & debug",
  presetReviewDesc: "Markdown review skills + debug/diagnosis pair.",
  presetSpec: "Spec & plan",
  presetSpecDesc: "Spec/PRD, tickets, grill, wayfinder, file plans.",
  presetZhTeam: "中文团队",
  presetZhTeamDesc: "superpowers-zh slash skills (explicit invoke).",
  presetMemory: "Cross-tool + memory",
  presetMemoryDesc:
    "Habitpack plus agent-memory-setup (matches cross-tool-mount profile).",
  presetStitch: "Stitch (design)",
  presetStitchDesc: "Core Stitch design skills.",
  presetStitchHost: "Requires Stitch MCP on the host.",
};

const zh: Dict = {
  subtitle: "约束规则 · 资产目录 · 按工具挂载 · 本地 API 密钥",
  catalogHint: "先在左侧点一项，看它是什么、怎么用；觉得合适再安装。",
  agentsHint: "把 Habitpack 和一组技能挂到某个编码工具；预设是常见组合的快捷方式。",
  keysHint: "密钥只保存在这台电脑，不会写进 git 仓库。",
  repoOk: "仓库正常",
  assetsCount: "{n} 个资产",
  resolvingRepo: "正在解析仓库…",
  tabCatalog: "目录",
  tabAgents: "挂载",
  tabKeys: "密钥",
  langEn: "EN",
  langZh: "中文",
  filterLabel: "筛选",
  filterAll: "全部",
  filterConstraint: "约束",
  filterSkill: "技能",
  filterPrompt: "提示词",
  filterAgentProfile: "代理配置",
  emptyFilter: "没有匹配该筛选的资产。试试「全部」或其他类型。",
  emptySelect:
    "在左侧选择资产，查看它是做什么的、怎么用、有哪些建议，并可打开原文或上游；然后在详情区安装。挂载页可叠加技能包/预设。",
  previewPlaceholder: "选择资产以预览。",
  guideWhat: "简介",
  guideHow: "怎么开始",
  guideTips: "用的时候留意",
  guideDeeper: "还想再看看？",
  guideDeeperHint: "可以打开本地完整说明，或去上游仓库看原文与更新。",
  guideDocsLabel: "文档路径",
  guideFallbackWhat:
    "这条暂时还没有写好的短介绍。可以先看下方预览，或打开本地文档了解全文。",
  guideFallbackHow:
    "用本页下方的安装操作即可。想一次装多套技能，可以到「挂载」页选预设。Agent 具体怎么触发，多半写在预览的说明里。",
  guideFallbackTips:
    "建议先把 Habitpack 当作行为底线，再用技能补具体工作流。涉及设计工具或命令行的条目，安装前先看看有没有额外环境要求。",
  openLocalDoc: "打开本地文档",
  openUpstream: "打开上游仓库",
  openedUrl: "已打开 {url}",
  openedPath: "已打开 {path}",
  errNoSourceRepo: "该资产没有上游仓库地址。",
  license: "许可证",
  constraintHelp:
    "把当前语言的 Habitpack 规则正文安装到选定工具。单条规则页仍在仓库 rules/（不是独立目录行）。若要同时叠加库存技能，请用挂载页预设 / 挂载所选。",
  tool: "工具",
  projectDirCursor:
    "项目目录（Cursor 必填；Claude/Codex 选项目范围时可选）",
  projectDirPlaceholder: "G:\\path\\to\\your\\project",
  languageFromAsset: "来自该资产的语言：",
  langPackZh: "简体中文 (docs/AGENTS.md)",
  langPackEn: "English (docs/AGENTS.en.md)",
  overwriteRules: "覆盖已有规则文件",
  installHabitpack: "安装 Habitpack",
  switchHabitpackLang: "在项目中切换语言",
  switchHabitpackLangHelp:
    "适用于已有 AGENTS.md 的项目：用下方语言覆盖 Habitpack 规则正文（不改动已装技能）。",
  detectLang: "检测当前语言",
  detectedLang: "项目中检测到：{lang}",
  detectedUnknown: "无法从 AGENTS.md 检测 Habitpack 语言",
  errProjectRequiredSwitch: "请填写项目目录，才能在已有项目上切换 Habitpack 语言。",
  continueInAgents: "继续到挂载…",
  constraintPicker: "Habitpack 约束",
  constraintPresets: "约束预设",
  constraintsSelected: "已启用 {n} / {total}",
  selectAllConstraints: "全部启用",
  clearConstraints: "全部关闭",
  cPresetAll: "全部 13 条",
  cPresetAllDesc: "完整 Habitpack 种子包。",
  cPresetMinimal: "最小集",
  cPresetMinimalDesc: "仅范围控制、诚实性、破坏性操作。",
  cPresetCoreSafe: "核心安全",
  cPresetCoreSafeDesc: "最小集 + 安全底线 + git 规范。",
  cPresetDailyDev: "日常开发",
  cPresetDailyDevDesc:
    "常见编码：计划、测试、风格、会话、目标 — 不含纯前端/文档专用条。",
  cPresetFrontend: "前端开发",
  cPresetFrontendDesc: "日常开发 + 前端约束。",
  cPresetDocs: "文档向",
  cPresetDocsDesc: "文档写作 + 范围/诚实/会话/目标。",
  errNoConstraints: "请至少启用一条 Habitpack 约束。",
  profileHelp:
    "把 Habitpack 作为共享规则正文写入每个勾选的工具（与配置说明一致）。可选：安装 agent-memory-setup，并把 optional-prefs.example.md 复制到项目。",
  habitpackLanguage: "Habitpack 语言",
  projectDirProfile:
    "项目目录（勾选 Cursor 时必填；复制 optional-prefs 也需要）",
  includeMemory: "同时向各工具安装 agent-memory-setup 技能",
  copyOptionalPrefs: "复制 optional-prefs.example.md 到项目",
  overwriteProfile: "覆盖已有规则 / 技能 / prefs 文件",
  applyProfile: "应用配置",
  fineTuneAgents: "在挂载页细调",
  promptHelp:
    "把一份模板复制到项目根目录。行为约束请搭配 Habitpack（挂载页）；模板是技术栈事实，不是第二套全局约束。",
  projectDirectory: "项目目录",
  sourceTemplate: "源模板",
  noTemplates: "（未找到模板）",
  targetFilename: "项目中的目标文件名",
  targetPlaceholder: "CLAUDE.md 或 AGENTS.md",
  overwriteTarget: "覆盖已有目标文件",
  installPrompt: "安装提示词到项目",
  installDest: "安装目标（父文件夹）",
  browseFolder: "选择文件夹…",
  pickFolderTitle: "选择技能要安装到的父文件夹",
  pickFolderPlaceholder: "还没有选择文件夹",
  overwriteSkill: "覆盖已有技能文件夹",
  installSkill: "安装技能文件夹",
  agentsTitle: "挂载 Habitpack + 库存技能",
  mountPresets: "挂载预设",
  hostNote: "宿主说明：",
  habitpackLanguageLabel: "Habitpack 语言",
  optionEn: "English (docs/AGENTS.en.md)",
  optionZh: "简体中文 (docs/AGENTS.md)",
  installConstraints: "安装 Habitpack 约束（规则正文）",
  overwriteRulesSkills: "覆盖已有规则 / 技能文件夹",
  defaultRulesPath: "默认规则路径：",
  skillsInstallDir: "技能安装目录：",
  inventorySkills: "库存技能（已选 {n}）",
  filterSkills: "筛选技能…",
  selectFiltered: "全选筛选结果",
  clearSkills: "清空技能",
  mountSelected: "挂载所选",
  keysTitle: "提供商 API 密钥（仅本机）",
  provider: "提供商",
  apiKey: "API 密钥",
  apiKeyPlaceholder: "粘贴密钥 — 保存后表单会清空",
  baseUrl: "Base URL",
  writeClaude: "写入 Claude Code（~/.claude/settings.json env）",
  writeCodex: "写入 Codex（~/.codex/config.toml + Windows 用户环境变量）",
  activateCodex: "设为当前 Codex model_provider",
  statusHeading: "状态（不显示密钥值）：",
  envPresent: "已设置 env",
  notSet: "未设置",
  present: "已存在",
  missing: "缺失",
  saveLocally: "保存到本机",
  errSkillOnly: "「安装技能文件夹」仅用于技能资产。",
  errPromptSelect: "请先选择提示词资产。",
  errPromptSource: "未选择提示词模板文件。",
  errConstraintSelect: "请先选择 Habitpack 约束包。",
  installedTo: "已安装到 {path}",
  presetApplied: "已应用预设「{label}」（{n} 个技能）。",
  presetAppliedMissing:
    "已应用预设「{label}」（{n} 个技能；目录中缺 {missing} 个）。",
  presetHabitpackOnly: "仅 Habitpack",
  presetHabitpackOnlyDesc: "只装种子约束，不含库存技能。",
  presetDaily: "日常开发",
  presetDailyDesc: "诊断、TDD、计划文件、审查、Git、安全、交接、文档。",
  presetReview: "审查与调试",
  presetReviewDesc: "Markdown 审查技能 + 调试/诊断组合。",
  presetSpec: "规格与计划",
  presetSpecDesc: "规格/PRD、工单、拷问、wayfinder、文件计划。",
  presetZhTeam: "中文团队",
  presetZhTeamDesc: "superpowers-zh 斜杠技能（需显式调用）。",
  presetMemory: "跨工具 + 记忆",
  presetMemoryDesc: "Habitpack 加 agent-memory-setup（对应 cross-tool-mount）。",
  presetStitch: "Stitch（设计）",
  presetStitchDesc: "核心 Stitch 设计技能。",
  presetStitchHost: "需要本机配置 Stitch MCP。",
};

const TABLES: Record<UiLocale, Dict> = { en, zh };

export function t(
  locale: UiLocale,
  key: string,
  vars?: Record<string, string | number>,
): string {
  const table = TABLES[locale] ?? en;
  let s = table[key] ?? en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      s = s.split(`{${k}}`).join(String(v));
    }
  }
  return s;
}

export const PRESET_I18N: Record<
  string,
  { label: string; description: string; hostNote?: string }
> = {
  "habitpack-only": {
    label: "presetHabitpackOnly",
    description: "presetHabitpackOnlyDesc",
  },
  "daily-dev": { label: "presetDaily", description: "presetDailyDesc" },
  review: { label: "presetReview", description: "presetReviewDesc" },
  "spec-plan": { label: "presetSpec", description: "presetSpecDesc" },
  "zh-team": { label: "presetZhTeam", description: "presetZhTeamDesc" },
  "cross-tool-memory": {
    label: "presetMemory",
    description: "presetMemoryDesc",
  },
  "stitch-design": {
    label: "presetStitch",
    description: "presetStitchDesc",
    hostNote: "presetStitchHost",
  },
};
