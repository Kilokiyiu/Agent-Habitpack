import { useEffect, useMemo, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { openPath, openUrl } from "@tauri-apps/plugin-opener";
import { open as openDialog } from "@tauri-apps/plugin-dialog";
import {
  MEMORY_SKILL_ID,
  MOUNT_PRESETS,
  type MountPreset,
} from "./mountPresets";
import {
  ALL_CONSTRAINT_IDS,
  CONSTRAINT_PRESETS,
  type ConstraintPreset,
} from "./constraintPresets";
import {
  PRESET_I18N,
  detectDefaultLocale,
  persistLocale,
  t,
  type UiLocale,
} from "./i18n";
import "./App.css";

type HabitpackConstraintInfo = {
  id: string;
  number: number;
  title_en: string;
  title_zh: string;
};

const CONSTRAINT_STORAGE_KEY = "habitpack-enabled-constraints";

function loadStoredConstraintIds(): string[] {
  try {
    const raw = localStorage.getItem(CONSTRAINT_STORAGE_KEY);
    if (!raw) return [...ALL_CONSTRAINT_IDS];
    const parsed = JSON.parse(raw) as string[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [...ALL_CONSTRAINT_IDS];
    }
    const known = new Set<string>(ALL_CONSTRAINT_IDS);
    const filtered = parsed.filter((id) => known.has(id));
    return filtered.length > 0 ? filtered : [...ALL_CONSTRAINT_IDS];
  } catch {
    return [...ALL_CONSTRAINT_IDS];
  }
}

function persistConstraintIds(ids: string[]) {
  try {
    localStorage.setItem(CONSTRAINT_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    /* ignore */
  }
}

type CatalogAsset = {
  id: string;
  type: string;
  name: string;
  path: string;
  path_root?: string;
  license?: string;
  source_repo?: string;
  language?: string;
  target_agents?: string[];
  notes?: string;
  /** Guide fields (catalog schema_version ≥ 2) */
  summary?: string;
  when_to_use?: string;
  how_to_use?: string;
  tips?: string;
  docs_path?: string;
};

type Catalog = {
  schema_version: number;
  pack: string;
  assets: CatalogAsset[];
};

type RepoInfo = {
  root: string;
  catalog_path: string;
};

type ToolTarget = {
  tool: string;
  label: string;
  scope: string;
  rules_path: string;
  skills_dir: string;
  notes: string;
};

type ProviderInfo = {
  id: string;
  label: string;
  default_base_url: string;
  base_url_editable: boolean;
  claude_supported: boolean;
  codex_supported: boolean;
  codex_env_key: string;
  cursor_instructions: string;
  notes: string;
};

type ProviderStatus = {
  provider_id: string;
  claude_path: string;
  claude_configured: boolean;
  codex_config_path: string;
  codex_provider_present: boolean;
  codex_env_key: string;
  codex_env_set: boolean;
  cursor_instructions: string;
};

const PREVIEW_CANDIDATES: Record<string, string[]> = {
  skill: ["SKILL.md", "ORIGIN.md"],
  prompt: ["CLAUDE.md", "CLAUDE.en.md", "AGENTS.md", "ORIGIN.md", "README.md"],
  agent_profile: ["README.md", "optional-prefs.example.md"],
  constraint: [],
};

function joinInventoryPath(dir: string, file: string): string {
  const base = dir.replace(/\\/g, "/").replace(/\/$/, "");
  return `${base}/${file}`;
}

function looksLikeFilePath(p: string): boolean {
  return /\.[a-z0-9]+$/i.test(p.replace(/\\/g, "/"));
}

function defaultPromptTarget(source: string): string {
  if (source === "CLAUDE.en.md") return "CLAUDE.md";
  if (source === "AGENTS.en.md") return "AGENTS.md";
  return source;
}

function preferredDocsRel(asset: CatalogAsset): string {
  if (asset.docs_path?.trim()) return asset.docs_path.trim();
  if (looksLikeFilePath(asset.path)) return asset.path;
  if (asset.type === "skill") {
    return joinInventoryPath(asset.path, "SKILL.md");
  }
  if (asset.type === "agent_profile") {
    return joinInventoryPath(asset.path, "README.md");
  }
  return asset.path;
}

function AssetGuide({
  asset,
  tr,
}: {
  asset: CatalogAsset;
  tr: (key: string, vars?: Record<string, string | number>) => string;
}) {
  const [guideMsg, setGuideMsg] = useState("");
  const summary = asset.summary?.trim() ?? "";
  const whenToUse = asset.when_to_use?.trim() ?? "";
  const notes = asset.notes?.trim() ?? "";
  const leadParagraphs = [summary, whenToUse].filter(Boolean);
  if (leadParagraphs.length === 0) {
    leadParagraphs.push(notes || tr("guideFallbackWhat"));
  }
  const howBody = asset.how_to_use || tr("guideFallbackHow");
  const tipsBody = asset.tips || tr("guideFallbackTips");
  const docsRel = preferredDocsRel(asset);

  useEffect(() => {
    setGuideMsg("");
  }, [asset.id]);

  async function openUpstream() {
    const url = asset.source_repo?.trim();
    if (!url) {
      setGuideMsg(tr("errNoSourceRepo"));
      return;
    }
    try {
      await openUrl(url);
      setGuideMsg(tr("openedUrl", { url }));
    } catch (e) {
      setGuideMsg(String(e));
    }
  }

  async function openLocalDoc() {
    try {
      const abs = await invoke<string>("resolve_asset_path", {
        relativePath: docsRel,
        pathRoot: asset.path_root === "repo" ? "repo" : null,
      });
      await openPath(abs);
      setGuideMsg(tr("openedPath", { path: abs }));
    } catch (e) {
      setGuideMsg(String(e));
    }
  }

  return (
    <div className="asset-guide">
      <section className="guide-lead">
        {leadParagraphs.map((p, i) => (
          <p key={i} className={i === 0 ? "guide-lead-main" : "guide-lead-sub"}>
            {p}
          </p>
        ))}
      </section>

      <section className="guide-section">
        <h3 className="guide-heading">{tr("guideHow")}</h3>
        <p className="guide-copy">{howBody}</p>
      </section>

      <section className="guide-section">
        <h3 className="guide-heading">{tr("guideTips")}</h3>
        <p className="guide-copy">{tipsBody}</p>
      </section>

      <section className="guide-more">
        <h3 className="guide-heading">{tr("guideDeeper")}</h3>
        <p className="guide-copy quiet">{tr("guideDeeperHint")}</p>
        <div className="guide-actions">
          <button type="button" className="guide-link-btn" onClick={openLocalDoc}>
            {tr("openLocalDoc")}
          </button>
          <button
            type="button"
            className="guide-link-btn"
            onClick={openUpstream}
            disabled={!asset.source_repo}
          >
            {tr("openUpstream")}
          </button>
        </div>
        <p className="guide-meta">
          <span>{tr("guideDocsLabel")}</span> {docsRel}
        </p>
        {guideMsg && <p className="install-msg">{guideMsg}</p>}
      </section>
    </div>
  );
}

function PanelHint({ text }: { text: string }) {
  return <p className="panel-hint">{text}</p>;
}

function App() {
  const [uiLocale, setUiLocale] = useState<UiLocale>(() => detectDefaultLocale());
  const tr = (key: string, vars?: Record<string, string | number>) =>
    t(uiLocale, key, vars);

  useEffect(() => {
    persistLocale(uiLocale);
    document.documentElement.lang = uiLocale === "zh" ? "zh-CN" : "en";
  }, [uiLocale]);

  const [tab, setTab] = useState<"catalog" | "agents" | "keys">("catalog");
  const [repo, setRepo] = useState<RepoInfo | null>(null);
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<
    "all" | "constraint" | "skill" | "prompt" | "agent_profile"
  >("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [previewPath, setPreviewPath] = useState<string>("");
  const [destDir, setDestDir] = useState("");
  const [installMsg, setInstallMsg] = useState<string>("");
  const [skillOverwrite, setSkillOverwrite] = useState(false);
  const [promptProjectDir, setPromptProjectDir] = useState("");
  const [promptFiles, setPromptFiles] = useState<string[]>([]);
  const [promptSource, setPromptSource] = useState("");
  const [promptTarget, setPromptTarget] = useState("");
  const [promptOverwrite, setPromptOverwrite] = useState(false);
  const [constraintTool, setConstraintTool] = useState("claude-code");
  const [constraintProjectDir, setConstraintProjectDir] = useState("");
  const [constraintOverwrite, setConstraintOverwrite] = useState(false);
  const [constraintLang, setConstraintLang] = useState<"en" | "zh">("en");
  const [constraintDetectMsg, setConstraintDetectMsg] = useState("");
  const [habitpackConstraints, setHabitpackConstraints] = useState<
    HabitpackConstraintInfo[]
  >([]);
  const [enabledConstraintIds, setEnabledConstraintIds] = useState<string[]>(
    () => loadStoredConstraintIds(),
  );
  const [activeConstraintPresetId, setActiveConstraintPresetId] = useState<
    string | null
  >("all");

  useEffect(() => {
    persistConstraintIds(enabledConstraintIds);
  }, [enabledConstraintIds]);

  const [targets, setTargets] = useState<ToolTarget[]>([]);
  const [tool, setTool] = useState("claude-code");
  const [lang, setLang] = useState<"en" | "zh">("en");
  const [projectDir, setProjectDir] = useState("");
  const [overwrite, setOverwrite] = useState(false);
  const [installConstraints, setInstallConstraints] = useState(true);
  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>([]);
  const [skillFilter, setSkillFilter] = useState("");
  const [agentMsg, setAgentMsg] = useState("");
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [presetHostNote, setPresetHostNote] = useState<string | null>(null);

  const [profileTools, setProfileTools] = useState<string[]>([
    "claude-code",
    "codex",
  ]);
  const [profileLang, setProfileLang] = useState<"en" | "zh">("en");
  const [profileProjectDir, setProfileProjectDir] = useState("");
  const [profileOverwrite, setProfileOverwrite] = useState(false);
  const [profileIncludeMemory, setProfileIncludeMemory] = useState(true);
  const [profileCopyPrefs, setProfileCopyPrefs] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");

  const [providers, setProviders] = useState<ProviderInfo[]>([]);
  const [providerId, setProviderId] = useState("deepseek");
  const [apiKey, setApiKey] = useState("");
  const [baseUrl, setBaseUrl] = useState("");
  const [writeClaude, setWriteClaude] = useState(true);
  const [writeCodex, setWriteCodex] = useState(true);
  const [activateCodex, setActivateCodex] = useState(true);
  const [keyMsg, setKeyMsg] = useState("");
  const [providerStatus, setProviderStatus] = useState<ProviderStatus | null>(
    null,
  );

  useEffect(() => {
    (async () => {
      try {
        const info = await invoke<RepoInfo>("repo_info");
        setRepo(info);
        const raw = await invoke<string>("load_catalog");
        setCatalog(JSON.parse(raw) as Catalog);
        try {
          setDestDir(await invoke<string>("default_skill_dest"));
        } catch {
          setDestDir("");
        }
        try {
          setTargets(await invoke<ToolTarget[]>("tool_targets"));
        } catch {
          setTargets([]);
        }
        try {
          setHabitpackConstraints(
            await invoke<HabitpackConstraintInfo[]>("list_habitpack_constraints"),
          );
        } catch {
          setHabitpackConstraints([]);
        }
        try {
          const list = await invoke<ProviderInfo[]>("list_providers");
          setProviders(list);
          if (list.length > 0) {
            const first = list.find((p) => p.id === "deepseek") ?? list[0];
            setProviderId(first.id);
            setBaseUrl(first.default_base_url);
            setWriteClaude(first.claude_supported);
            setWriteCodex(first.codex_supported);
          }
        } catch {
          setProviders([]);
        }
        setError(null);
      } catch (e) {
        setError(String(e));
      }
    })();
  }, []);

  const assets = useMemo(() => {
    if (!catalog) return [];
    if (filter === "all") return catalog.assets;
    return catalog.assets.filter((a) => a.type === filter);
  }, [catalog, filter]);

  const selected = useMemo(
    () => catalog?.assets.find((a) => a.id === selectedId) ?? null,
    [catalog, selectedId],
  );

  const skillAssets = useMemo(
    () => (catalog?.assets.filter((a) => a.type === "skill") ?? []).slice(),
    [catalog],
  );

  const filteredSkills = useMemo(() => {
    const q = skillFilter.trim().toLowerCase();
    if (!q) return skillAssets;
    return skillAssets.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        (s.notes ?? "").toLowerCase().includes(q),
    );
  }, [skillAssets, skillFilter]);

  const activeTarget = useMemo(
    () => targets.find((t) => t.tool === tool) ?? null,
    [targets, tool],
  );

  const activeProvider = useMemo(
    () => providers.find((p) => p.id === providerId) ?? null,
    [providers, providerId],
  );

  useEffect(() => {
    if (!activeProvider) return;
    setBaseUrl(activeProvider.default_base_url);
    setWriteClaude(activeProvider.claude_supported);
    setWriteCodex(activeProvider.codex_supported);
    setApiKey("");
    setKeyMsg("");
    (async () => {
      try {
        const st = await invoke<ProviderStatus>("provider_status", {
          providerId: activeProvider.id,
        });
        setProviderStatus(st);
      } catch {
        setProviderStatus(null);
      }
    })();
  }, [activeProvider]);

  async function readAssetText(
    asset: CatalogAsset,
    relativePath: string,
  ): Promise<string> {
    if (asset.path_root === "repo") {
      return invoke<string>("read_repo_file", { relativePath });
    }
    return invoke<string>("read_inventory_file", { relativePath });
  }

  async function loadPreview(asset: CatalogAsset) {
    setSelectedId(asset.id);
    setInstallMsg("");
    setProfileMsg("");
    setConstraintDetectMsg("");
    setPromptFiles([]);
    setPromptSource("");
    setPromptTarget("");
    if (asset.type === "constraint") {
      setConstraintLang(habitpackLangFromAsset(asset));
    }

    if (asset.type === "prompt") {
      try {
        const files = await invoke<string[]>("list_prompt_files", {
          relativePromptDir: asset.path,
        });
        setPromptFiles(files);
        const preferred =
          files.find((f) => f === "CLAUDE.md") ??
          files.find((f) => f === "AGENTS.md") ??
          files[0] ??
          "";
        setPromptSource(preferred);
        setPromptTarget(preferred ? defaultPromptTarget(preferred) : "");
      } catch (e) {
        setPromptFiles([]);
        setInstallMsg(String(e));
      }
    }

    if (asset.path_root === "repo" && looksLikeFilePath(asset.path)) {
      try {
        const text = await invoke<string>("read_repo_file", {
          relativePath: asset.path,
        });
        setPreview(text);
        setPreviewPath(asset.path);
        return;
      } catch (e) {
        setPreview(`(Failed to read constraint)\n${String(e)}`);
        setPreviewPath(asset.path);
        return;
      }
    }

    const candidates = PREVIEW_CANDIDATES[asset.type] ?? ["README.md", "ORIGIN.md"];
    let lastErr = "";
    for (const file of candidates) {
      const rel = joinInventoryPath(asset.path, file);
      try {
        const text = await readAssetText(asset, rel);
        setPreview(text);
        setPreviewPath(rel);
        return;
      } catch (e) {
        lastErr = String(e);
      }
    }
    setPreview(`(No preview file found)\n${lastErr}`);
    setPreviewPath(asset.path);
  }

  async function installSelected() {
    if (!selected || selected.type !== "skill") {
      setInstallMsg(tr("errSkillOnly"));
      return;
    }
    try {
      const out = await invoke<string>("install_skill_folder", {
        relativeSkillDir: selected.path,
        destinationDir: destDir.trim(),
        overwrite: skillOverwrite,
      });
      setInstallMsg(tr("installedTo", { path: out }));
    } catch (e) {
      setInstallMsg(String(e));
    }
  }

  async function installSelectedPrompt() {
    if (!selected || selected.type !== "prompt") {
      setInstallMsg(tr("errPromptSelect"));
      return;
    }
    if (!promptSource.trim()) {
      setInstallMsg(tr("errPromptSource"));
      return;
    }
    try {
      const out = await invoke<string>("install_prompt_file", {
        relativePromptDir: selected.path,
        sourceFile: promptSource.trim(),
        projectDir: promptProjectDir.trim(),
        targetFile: promptTarget.trim() || null,
        overwrite: promptOverwrite,
      });
      setInstallMsg(out);
    } catch (e) {
      setInstallMsg(String(e));
    }
  }

  function habitpackLangFromAsset(asset: CatalogAsset): "en" | "zh" {
    if (asset.language === "zh" || asset.id.endsWith("-zh")) return "zh";
    return "en";
  }

  function toggleConstraint(id: string) {
    setActiveConstraintPresetId(null);
    setEnabledConstraintIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function applyConstraintPreset(preset: ConstraintPreset) {
    setEnabledConstraintIds([...preset.constraintIds]);
    setActiveConstraintPresetId(preset.id);
  }

  function constraintTitle(c: HabitpackConstraintInfo): string {
    return uiLocale === "zh" ? c.title_zh : c.title_en;
  }

  const constraintPicker = (
    <div className="constraint-picker">
      <div className="preset-block">
        <div className="preset-head">{tr("constraintPresets")}</div>
        <div className="preset-row">
          {CONSTRAINT_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={
                activeConstraintPresetId === p.id
                  ? "chip active"
                  : "chip preset-chip"
              }
              title={tr(p.descKey)}
              onClick={() => applyConstraintPreset(p)}
            >
              {tr(p.labelKey)}
            </button>
          ))}
        </div>
      </div>
      <div className="skill-picker-head">
        <span>
          {tr("constraintPicker")} —{" "}
          {tr("constraintsSelected", {
            n: enabledConstraintIds.length,
            total: habitpackConstraints.length || ALL_CONSTRAINT_IDS.length,
          })}
        </span>
        <div className="row-actions">
          <button
            type="button"
            className="secondary"
            onClick={() =>
              applyConstraintPreset(
                CONSTRAINT_PRESETS.find((p) => p.id === "all")!,
              )
            }
          >
            {tr("selectAllConstraints")}
          </button>
          <button
            type="button"
            className="secondary"
            onClick={() => {
              setActiveConstraintPresetId(null);
              setEnabledConstraintIds([]);
            }}
          >
            {tr("clearConstraints")}
          </button>
        </div>
      </div>
      <div className="skill-picker-list constraint-list">
        {(habitpackConstraints.length > 0
          ? habitpackConstraints
          : ALL_CONSTRAINT_IDS.map((id, i) => ({
              id,
              number: i + 1,
              title_en: id,
              title_zh: id,
            }))
        ).map((c) => (
          <label key={c.id} className="check skill-row">
            <input
              type="checkbox"
              checked={enabledConstraintIds.includes(c.id)}
              onChange={() => toggleConstraint(c.id)}
            />
            <span>
              <strong>
                {String(c.number).padStart(2, "0")} · {constraintTitle(c)}
              </strong>
              <span className="skill-id">{c.id}</span>
            </span>
          </label>
        ))}
      </div>
    </div>
  );

  async function installSelectedHabitpack() {
    if (!selected || selected.type !== "constraint") {
      setInstallMsg(tr("errConstraintSelect"));
      return;
    }
    if (enabledConstraintIds.length === 0) {
      setInstallMsg(tr("errNoConstraints"));
      return;
    }
    try {
      const out = await invoke<string>("install_habitpack_agent", {
        tool: constraintTool,
        lang: constraintLang,
        projectDir: constraintProjectDir.trim() || null,
        overwrite: constraintOverwrite,
        constraintIds: enabledConstraintIds,
      });
      setInstallMsg(out);
    } catch (e) {
      setInstallMsg(String(e));
    }
  }

  async function switchHabitpackOnProject(opts: {
    tool: string;
    lang: "en" | "zh";
    projectDir: string;
    setMsg: (s: string) => void;
  }) {
    const dir = opts.projectDir.trim();
    if (!dir) {
      opts.setMsg(tr("errProjectRequiredSwitch"));
      return;
    }
    if (enabledConstraintIds.length === 0) {
      opts.setMsg(tr("errNoConstraints"));
      return;
    }
    try {
      const out = await invoke<string>("switch_habitpack_language", {
        tool: opts.tool,
        lang: opts.lang,
        projectDir: dir,
        constraintIds: enabledConstraintIds,
      });
      opts.setMsg(out);
    } catch (e) {
      opts.setMsg(String(e));
    }
  }

  async function detectHabitpackOnProject(
    projectDir: string,
    setMsg: (s: string) => void,
    setLangValue?: (lang: "en" | "zh") => void,
  ) {
    const dir = projectDir.trim();
    if (!dir) {
      setMsg(tr("errProjectRequiredSwitch"));
      return;
    }
    try {
      const detected = await invoke<string>("detect_project_habitpack_lang", {
        projectDir: dir,
      });
      if (detected === "en" || detected === "zh") {
        setLangValue?.(detected);
        setMsg(
          tr("detectedLang", {
            lang: detected === "zh" ? tr("langPackZh") : tr("langPackEn"),
          }),
        );
      } else {
        setMsg(tr("detectedUnknown"));
      }
    } catch (e) {
      setMsg(String(e));
    }
  }

  function toggleSkill(id: string) {
    setSelectedSkillIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
    setActivePresetId(null);
  }

  function presetLabel(preset: MountPreset): string {
    const keys = PRESET_I18N[preset.id];
    return keys ? tr(keys.label) : preset.label;
  }

  function presetDescription(preset: MountPreset): string {
    const keys = PRESET_I18N[preset.id];
    return keys ? tr(keys.description) : preset.description;
  }

  function presetHostNoteText(preset: MountPreset): string | null {
    const keys = PRESET_I18N[preset.id];
    if (keys?.hostNote) return tr(keys.hostNote);
    return preset.hostNote ?? null;
  }

  function applyMountPreset(preset: MountPreset) {
    const available = new Set(skillAssets.map((s) => s.id));
    const ids = preset.skillIds.filter((id) => available.has(id));
    setInstallConstraints(preset.installConstraints);
    setSelectedSkillIds(ids);
    setActivePresetId(preset.id);
    setPresetHostNote(presetHostNoteText(preset));
    setSkillFilter("");
    const missing = preset.skillIds.length - ids.length;
    const label = presetLabel(preset);
    setAgentMsg(
      missing > 0
        ? tr("presetAppliedMissing", {
            label,
            n: ids.length,
            missing,
          })
        : tr("presetApplied", { label, n: ids.length }),
    );
  }

  function toggleProfileTool(id: string) {
    setProfileTools((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  async function applyAgentProfile() {
    setProfileMsg("");
    try {
      const out = await invoke<string>("mount_agent_profile", {
        tools: profileTools,
        lang: profileLang,
        projectDir: profileProjectDir.trim() || null,
        overwrite: profileOverwrite,
        includeMemorySkill: profileIncludeMemory,
        copyOptionalPrefs: profileCopyPrefs,
        constraintIds: enabledConstraintIds,
      });
      setProfileMsg(out);
    } catch (e) {
      setProfileMsg(String(e));
    }
  }

  function sendProfileToAgentsTab() {
    setTab("agents");
    const preset =
      MOUNT_PRESETS.find((p) => p.id === "cross-tool-memory") ?? null;
    if (preset) applyMountPreset(preset);
    if (profileProjectDir.trim()) setProjectDir(profileProjectDir.trim());
    setLang(profileLang);
    setOverwrite(profileOverwrite);
  }

  async function mountBundle() {
    setAgentMsg("");
    const paths = skillAssets
      .filter((s) => selectedSkillIds.includes(s.id))
      .map((s) => s.path);
    try {
      const out = await invoke<string>("mount_habitpack_bundle", {
        tool,
        lang,
        projectDir: projectDir.trim() || null,
        overwrite,
        installConstraints,
        relativeSkillDirs: paths,
        constraintIds: installConstraints ? enabledConstraintIds : null,
      });
      setAgentMsg(out);
    } catch (e) {
      setAgentMsg(String(e));
    }
  }

  async function saveProviderKey() {
    setKeyMsg("");
    try {
      const out = await invoke<string>("save_provider_key", {
        providerId,
        apiKey,
        baseUrl: baseUrl.trim() || null,
        writeClaude,
        writeCodex,
        activateCodex,
      });
      setKeyMsg(out);
      setApiKey("");
      const st = await invoke<ProviderStatus>("provider_status", { providerId });
      setProviderStatus(st);
    } catch (e) {
      setKeyMsg(String(e));
    }
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>Agent Habitpack</h1>
          <p className="sub">{tr("subtitle")}</p>
        </div>
        <div className="meta">
          <div className="lang-switch" role="group" aria-label="UI language">
            <button
              type="button"
              className={uiLocale === "en" ? "chip active" : "chip"}
              onClick={() => setUiLocale("en")}
            >
              {tr("langEn")}
            </button>
            <button
              type="button"
              className={uiLocale === "zh" ? "chip active" : "chip"}
              onClick={() => setUiLocale("zh")}
            >
              {tr("langZh")}
            </button>
          </div>
          {repo ? (
            <>
              <span title={repo.root}>{tr("repoOk")}</span>
              <span>
                {catalog
                  ? tr("assetsCount", { n: catalog.assets.length })
                  : "…"}
              </span>
            </>
          ) : (
            <span>{tr("resolvingRepo")}</span>
          )}
        </div>
      </header>

      {error && <div className="banner error">{error}</div>}

      <nav className="nav-tabs" aria-label="Main">
        <button
          type="button"
          className={tab === "catalog" ? "nav-tab active" : "nav-tab"}
          onClick={() => setTab("catalog")}
        >
          {tr("tabCatalog")}
        </button>
        <button
          type="button"
          className={tab === "agents" ? "nav-tab active" : "nav-tab"}
          onClick={() => setTab("agents")}
        >
          {tr("tabAgents")}
        </button>
        <button
          type="button"
          className={tab === "keys" ? "nav-tab active" : "nav-tab"}
          onClick={() => setTab("keys")}
        >
          {tr("tabKeys")}
        </button>
      </nav>

      {tab === "catalog" ? (
        <div className="layout">
          <aside className="list-pane">
            <div className="list-filters" role="group" aria-label={tr("filterLabel")}>
              <span className="list-filters-label">{tr("filterLabel")}</span>
              <div className="list-filters-row">
                {(
                  [
                    "all",
                    "constraint",
                    "skill",
                    "prompt",
                    "agent_profile",
                  ] as const
                ).map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={filter === f ? "filter-chip active" : "filter-chip"}
                    onClick={() => setFilter(f)}
                  >
                    {tr(
                      f === "all"
                        ? "filterAll"
                        : f === "constraint"
                          ? "filterConstraint"
                          : f === "skill"
                            ? "filterSkill"
                            : f === "prompt"
                              ? "filterPrompt"
                              : "filterAgentProfile",
                    )}
                  </button>
                ))}
              </div>
            </div>
            <div className="list">
              {assets.length === 0 ? (
                <p className="empty list-empty">{tr("emptyFilter")}</p>
              ) : (
                assets.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    className={selectedId === a.id ? "item active" : "item"}
                    onClick={() => loadPreview(a)}
                  >
                    <span className="type">{a.type}</span>
                    <span className="name">{a.name}</span>
                    <span className="lic">{a.license ?? ""}</span>
                  </button>
                ))
              )}
            </div>
          </aside>

          <section className="detail">
            <PanelHint text={tr("catalogHint")} />
            {selected ? (
              <>
                <h2>{selected.name}</h2>
                <p className="id">{selected.id}</p>
                <p className="path">{previewPath || selected.path}</p>
                {selected.license && (
                  <p className="src">
                    {tr("license")}: {selected.license}
                  </p>
                )}
                <AssetGuide asset={selected} tr={tr} />
                {selected.type === "constraint" && (
                  <div className="install">
                    <p className="src">{tr("constraintHelp")}</p>
                    <p className="src">{tr("switchHabitpackLangHelp")}</p>
                    {constraintPicker}
                    <label>
                      {tr("tool")}
                      <select
                        value={constraintTool}
                        onChange={(e) => setConstraintTool(e.target.value)}
                      >
                        {targets.map((tg) => (
                          <option key={tg.tool} value={tg.tool}>
                            {tg.label} ({tg.scope})
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      {tr("projectDirCursor")}
                      <input
                        value={constraintProjectDir}
                        onChange={(e) =>
                          setConstraintProjectDir(e.target.value)
                        }
                        placeholder={tr("projectDirPlaceholder")}
                      />
                    </label>
                    <label>
                      {tr("habitpackLanguage")}
                      <select
                        value={constraintLang}
                        onChange={(e) =>
                          setConstraintLang(e.target.value as "en" | "zh")
                        }
                      >
                        <option value="en">{tr("optionEn")}</option>
                        <option value="zh">{tr("optionZh")}</option>
                      </select>
                    </label>
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={constraintOverwrite}
                        onChange={(e) =>
                          setConstraintOverwrite(e.target.checked)
                        }
                      />
                      {tr("overwriteRules")}
                    </label>
                    <div className="row-actions">
                      <button type="button" onClick={installSelectedHabitpack}>
                        {tr("installHabitpack")}
                      </button>
                      <button
                        type="button"
                        className="secondary"
                        onClick={() =>
                          switchHabitpackOnProject({
                            tool: constraintTool,
                            lang: constraintLang,
                            projectDir: constraintProjectDir,
                            setMsg: setInstallMsg,
                          })
                        }
                      >
                        {tr("switchHabitpackLang")}
                      </button>
                      <button
                        type="button"
                        className="secondary"
                        onClick={() =>
                          detectHabitpackOnProject(
                            constraintProjectDir,
                            setConstraintDetectMsg,
                            setConstraintLang,
                          )
                        }
                      >
                        {tr("detectLang")}
                      </button>
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => {
                          setTab("agents");
                          setLang(constraintLang);
                          if (constraintProjectDir.trim()) {
                            setProjectDir(constraintProjectDir.trim());
                          }
                          setTool(constraintTool);
                          setOverwrite(constraintOverwrite);
                          setInstallConstraints(true);
                          const preset =
                            MOUNT_PRESETS.find((p) => p.id === "daily-dev") ??
                            null;
                          if (preset) applyMountPreset(preset);
                        }}
                      >
                        {tr("continueInAgents")}
                      </button>
                    </div>
                    {constraintDetectMsg && (
                      <p className="install-msg">{constraintDetectMsg}</p>
                    )}
                    {installMsg && (
                      <p className="install-msg">{installMsg}</p>
                    )}
                  </div>
                )}
                {selected.type === "agent_profile" && (
                  <div className="install">
                    <p className="src">
                      {tr("profileHelp")} ({MEMORY_SKILL_ID.split(".").pop()})
                    </p>
                    <div className="check-row">
                      {(
                        [
                          ["claude-code", "Claude Code"],
                          ["codex", "Codex"],
                          ["cursor", "Cursor"],
                        ] as const
                      ).map(([id, label]) => (
                        <label key={id} className="check">
                          <input
                            type="checkbox"
                            checked={profileTools.includes(id)}
                            onChange={() => toggleProfileTool(id)}
                          />
                          {label}
                        </label>
                      ))}
                    </div>
                    <label>
                      {tr("habitpackLanguage")}
                      <select
                        value={profileLang}
                        onChange={(e) =>
                          setProfileLang(e.target.value as "en" | "zh")
                        }
                      >
                        <option value="en">{tr("optionEn")}</option>
                        <option value="zh">{tr("optionZh")}</option>
                      </select>
                    </label>
                    <label>
                      {tr("projectDirProfile")}
                      <input
                        value={profileProjectDir}
                        onChange={(e) => setProfileProjectDir(e.target.value)}
                        placeholder={tr("projectDirPlaceholder")}
                      />
                    </label>
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={profileIncludeMemory}
                        onChange={(e) =>
                          setProfileIncludeMemory(e.target.checked)
                        }
                      />
                      {tr("includeMemory")}
                    </label>
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={profileCopyPrefs}
                        onChange={(e) => setProfileCopyPrefs(e.target.checked)}
                      />
                      {tr("copyOptionalPrefs")}
                    </label>
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={profileOverwrite}
                        onChange={(e) => setProfileOverwrite(e.target.checked)}
                      />
                      {tr("overwriteProfile")}
                    </label>
                    <div className="row-actions">
                      <button type="button" onClick={applyAgentProfile}>
                        {tr("applyProfile")}
                      </button>
                      <button
                        type="button"
                        className="secondary"
                        onClick={sendProfileToAgentsTab}
                      >
                        {tr("fineTuneAgents")}
                      </button>
                    </div>
                    {profileMsg && (
                      <p className="install-msg">{profileMsg}</p>
                    )}
                  </div>
                )}
                {selected.type === "prompt" && (
                  <div className="install">
                    <p className="src">{tr("promptHelp")}</p>
                    <label>
                      {tr("projectDirectory")}
                      <input
                        value={promptProjectDir}
                        onChange={(e) => setPromptProjectDir(e.target.value)}
                        placeholder={tr("projectDirPlaceholder")}
                      />
                    </label>
                    <label>
                      {tr("sourceTemplate")}
                      <select
                        value={promptSource}
                        onChange={(e) => {
                          const next = e.target.value;
                          setPromptSource(next);
                          setPromptTarget(defaultPromptTarget(next));
                        }}
                        disabled={promptFiles.length === 0}
                      >
                        {promptFiles.length === 0 ? (
                          <option value="">{tr("noTemplates")}</option>
                        ) : (
                          promptFiles.map((f) => (
                            <option key={f} value={f}>
                              {f}
                            </option>
                          ))
                        )}
                      </select>
                    </label>
                    <label>
                      {tr("targetFilename")}
                      <input
                        value={promptTarget}
                        onChange={(e) => setPromptTarget(e.target.value)}
                        placeholder={tr("targetPlaceholder")}
                      />
                    </label>
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={promptOverwrite}
                        onChange={(e) => setPromptOverwrite(e.target.checked)}
                      />
                      {tr("overwriteTarget")}
                    </label>
                    <button type="button" onClick={installSelectedPrompt}>
                      {tr("installPrompt")}
                    </button>
                    {installMsg && <p className="install-msg">{installMsg}</p>}
                  </div>
                )}
                {selected.type === "skill" && (
                  <div className="install">
                    <div className="path-field">
                      <span className="path-field-label">{tr("installDest")}</span>
                      <div className="path-field-row">
                        <input
                          value={destDir}
                          readOnly
                          placeholder={tr("pickFolderPlaceholder")}
                          title={destDir}
                        />
                        <button
                          type="button"
                          className="secondary"
                          onClick={async () => {
                            try {
                              const picked = await openDialog({
                                directory: true,
                                multiple: false,
                                title: tr("pickFolderTitle"),
                                defaultPath: destDir.trim() || undefined,
                              });
                              if (typeof picked === "string" && picked) {
                                setDestDir(picked);
                              }
                            } catch (e) {
                              setInstallMsg(String(e));
                            }
                          }}
                        >
                          {tr("browseFolder")}
                        </button>
                      </div>
                    </div>
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={skillOverwrite}
                        onChange={(e) => setSkillOverwrite(e.target.checked)}
                      />
                      {tr("overwriteSkill")}
                    </label>
                    <button type="button" onClick={installSelected}>
                      {tr("installSkill")}
                    </button>
                    {installMsg && <p className="install-msg">{installMsg}</p>}
                  </div>
                )}
                <pre className="preview">
                  {preview || tr("previewPlaceholder")}
                </pre>
              </>
            ) : (
              <p className="empty">{tr("emptySelect")}</p>
            )}
          </section>
        </div>
      ) : tab === "agents" ? (
        <section className="detail agents-panel">
          <h2>{tr("agentsTitle")}</h2>
          <PanelHint text={tr("agentsHint")} />

          <div className="install">
            <div className="preset-block">
              <div className="preset-head">{tr("mountPresets")}</div>
              <div className="preset-row">
                {MOUNT_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={
                      activePresetId === p.id
                        ? "chip active"
                        : "chip preset-chip"
                    }
                    title={presetDescription(p)}
                    onClick={() => applyMountPreset(p)}
                  >
                    {presetLabel(p)}
                  </button>
                ))}
              </div>
              {presetHostNote && (
                <p className="src preset-note">
                  {tr("hostNote")} {presetHostNote}
                </p>
              )}
            </div>

            <label>
              {tr("tool")}
              <select value={tool} onChange={(e) => setTool(e.target.value)}>
                {targets.map((tg) => (
                  <option key={tg.tool} value={tg.tool}>
                    {tg.label} ({tg.scope})
                  </option>
                ))}
              </select>
            </label>

            <label>
              {tr("habitpackLanguageLabel")}
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as "en" | "zh")}
              >
                <option value="en">{tr("optionEn")}</option>
                <option value="zh">{tr("optionZh")}</option>
              </select>
            </label>

            <label>
              {tr("projectDirCursor")}
              <input
                value={projectDir}
                onChange={(e) => setProjectDir(e.target.value)}
                placeholder={tr("projectDirPlaceholder")}
              />
            </label>

            <label className="check">
              <input
                type="checkbox"
                checked={installConstraints}
                onChange={(e) => setInstallConstraints(e.target.checked)}
              />
              {tr("installConstraints")}
            </label>

            {installConstraints && constraintPicker}

            <p className="src">{tr("switchHabitpackLangHelp")}</p>
            <div className="row-actions">
              <button
                type="button"
                className="secondary"
                onClick={() =>
                  switchHabitpackOnProject({
                    tool,
                    lang,
                    projectDir,
                    setMsg: setAgentMsg,
                  })
                }
              >
                {tr("switchHabitpackLang")}
              </button>
              <button
                type="button"
                className="secondary"
                onClick={() =>
                  detectHabitpackOnProject(projectDir, setAgentMsg, setLang)
                }
              >
                {tr("detectLang")}
              </button>
            </div>

            <label className="check">
              <input
                type="checkbox"
                checked={overwrite}
                onChange={(e) => setOverwrite(e.target.checked)}
              />
              {tr("overwriteRulesSkills")}
            </label>

            {activeTarget && (
              <p className="src">
                {tr("defaultRulesPath")} {activeTarget.rules_path}
                <br />
                {tr("skillsInstallDir")} {activeTarget.skills_dir}
                <br />
                {activeTarget.notes}
              </p>
            )}

            <div className="skill-picker">
              <div className="skill-picker-head">
                <span>
                  {tr("inventorySkills", { n: selectedSkillIds.length })}
                </span>
                <input
                  value={skillFilter}
                  onChange={(e) => setSkillFilter(e.target.value)}
                  placeholder={tr("filterSkills")}
                />
              </div>
              <div className="skill-picker-list">
                {filteredSkills.map((s) => (
                  <label key={s.id} className="check skill-row">
                    <input
                      type="checkbox"
                      checked={selectedSkillIds.includes(s.id)}
                      onChange={() => toggleSkill(s.id)}
                    />
                    <span>
                      <strong>{s.name}</strong>
                      <span className="skill-id">{s.id}</span>
                    </span>
                  </label>
                ))}
              </div>
              <div className="row-actions">
                <button
                  type="button"
                  className="secondary"
                  onClick={() =>
                    setSelectedSkillIds(filteredSkills.map((s) => s.id))
                  }
                >
                  {tr("selectFiltered")}
                </button>
                <button
                  type="button"
                  className="secondary"
                  onClick={() => setSelectedSkillIds([])}
                >
                  {tr("clearSkills")}
                </button>
              </div>
            </div>

            <div className="row-actions">
              <button type="button" onClick={mountBundle}>
                {tr("mountSelected")}
              </button>
            </div>
            {agentMsg && <p className="install-msg">{agentMsg}</p>}
          </div>
        </section>
      ) : (
        <section className="detail agents-panel">
          <h2>{tr("keysTitle")}</h2>
          <PanelHint text={tr("keysHint")} />

          <div className="install">
            <label>
              {tr("provider")}
              <select
                value={providerId}
                onChange={(e) => setProviderId(e.target.value)}
              >
                {providers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              {tr("apiKey")}
              <input
                type="password"
                autoComplete="off"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={tr("apiKeyPlaceholder")}
              />
            </label>

            <label>
              {tr("baseUrl")}
              <input
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                disabled={!activeProvider?.base_url_editable}
                placeholder="https://…"
              />
            </label>

            <label className="check">
              <input
                type="checkbox"
                checked={writeClaude}
                disabled={!activeProvider?.claude_supported}
                onChange={(e) => setWriteClaude(e.target.checked)}
              />
              {tr("writeClaude")}
            </label>

            <label className="check">
              <input
                type="checkbox"
                checked={writeCodex}
                disabled={!activeProvider?.codex_supported}
                onChange={(e) => setWriteCodex(e.target.checked)}
              />
              {tr("writeCodex")}
            </label>

            <label className="check">
              <input
                type="checkbox"
                checked={activateCodex}
                disabled={!writeCodex || !activeProvider?.codex_supported}
                onChange={(e) => setActivateCodex(e.target.checked)}
              />
              {tr("activateCodex")}
            </label>

            {activeProvider && (
              <p className="src">
                {activeProvider.notes}
                <br />
                Cursor: {activeProvider.cursor_instructions}
              </p>
            )}

            {providerStatus && (
              <p className="src status-block">
                {tr("statusHeading")}
                <br />
                Claude ({providerStatus.claude_path}):{" "}
                {providerStatus.claude_configured
                  ? tr("envPresent")
                  : tr("notSet")}
                <br />
                Codex provider in {providerStatus.codex_config_path}:{" "}
                {providerStatus.codex_provider_present
                  ? tr("present")
                  : tr("missing")}
                <br />
                User env {providerStatus.codex_env_key || "(n/a)"}:{" "}
                {providerStatus.codex_env_set ? tr("envPresent") : tr("notSet")}
              </p>
            )}

            <div className="row-actions">
              <button type="button" onClick={saveProviderKey}>
                {tr("saveLocally")}
              </button>
            </div>
            {keyMsg && <p className="install-msg">{keyMsg}</p>}
          </div>
        </section>
      )}
    </div>
  );
}

export default App;
