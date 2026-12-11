import { useEffect, useMemo, useState, type ReactNode } from "react";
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
  /** Taxonomy (catalog schema_version ≥ 3) */
  stages?: string[];
  functions?: string[];
  /** Present on user-library entries (`path_root: "user"`). */
  origin?: string;
  imported_from?: string;
};

type UserLibrary = {
  schema_version: number;
  assets: CatalogAsset[];
};

type OriginFilter = "all" | "shipped" | "user";

const STAGE_FILTERS = [
  "all",
  "bootstrap",
  "plan",
  "build",
  "review",
  "ship",
  "extend",
] as const;

const FUNCTION_FILTERS = [
  "all",
  "rules",
  "planning",
  "coding",
  "review",
  "debug",
  "docs",
  "git",
  "design",
  "research",
  "memory",
  "host",
] as const;

type StageFilter = (typeof STAGE_FILTERS)[number];
type FunctionFilter = (typeof FUNCTION_FILTERS)[number];

/** Locale-specific Habitpack seed packs — show only the one matching UI language. */
const HABITPACK_CORE_BY_LOCALE: Record<UiLocale, string> = {
  zh: "constraint.habitpack.core-zh",
  en: "constraint.habitpack.core-en",
};
const HABITPACK_CORE_IDS = new Set(Object.values(HABITPACK_CORE_BY_LOCALE));

function isAssetVisibleForLocale(asset: CatalogAsset, locale: UiLocale): boolean {
  if (!HABITPACK_CORE_IDS.has(asset.id)) return true;
  return asset.id === HABITPACK_CORE_BY_LOCALE[locale];
}

function isUserAsset(asset: CatalogAsset | null | undefined): boolean {
  return asset?.origin === "user" || asset?.path_root === "user";
}

function displayAssetName(asset: CatalogAsset): string {
  if (HABITPACK_CORE_IDS.has(asset.id)) return "Habitpack core";
  return asset.name;
}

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

function hasHan(text: string): boolean {
  return /[\u4e00-\u9fff]/.test(text);
}

/**
 * Pick one blurb for the active UI locale.
 * Catalog pattern: summary/when_to_use usually ZH; notes usually EN.
 */
function guideBlurb(asset: CatalogAsset, locale: UiLocale): string {
  const summary = asset.summary?.trim() ?? "";
  const whenToUse = asset.when_to_use?.trim() ?? "";
  const notes = asset.notes?.trim() ?? "";
  const zhParts = [summary, whenToUse, notes].filter(
    (s) => s.length > 0 && hasHan(s),
  );
  const enParts = [notes, summary, whenToUse].filter(
    (s) => s.length > 0 && !hasHan(s),
  );
  if (locale === "zh") {
    return zhParts[0] || enParts[0] || "";
  }
  return enParts[0] || zhParts[0] || "";
}

function guideWhenLine(asset: CatalogAsset, locale: UiLocale, main: string): string {
  const whenToUse = asset.when_to_use?.trim() ?? "";
  if (!whenToUse || whenToUse === main) return "";
  if (locale === "zh") {
    return hasHan(whenToUse) ? whenToUse : "";
  }
  return !hasHan(whenToUse) ? whenToUse : "";
}

/** Return field text only when it matches the UI locale script. */
function localizedCatalogText(
  text: string | undefined,
  locale: UiLocale,
): string {
  const value = text?.trim() ?? "";
  if (!value) return "";
  const han = hasHan(value);
  if (locale === "zh") return han ? value : "";
  return han ? "" : value;
}

function AssetGuide({
  asset,
  tr,
  locale,
}: {
  asset: CatalogAsset;
  tr: (key: string, vars?: Record<string, string | number>) => string;
  locale: UiLocale;
}) {
  const [guideMsg, setGuideMsg] = useState("");
  const blurb = guideBlurb(asset, locale);
  const whenLine = guideWhenLine(asset, locale, blurb);
  const leadParagraphs = [blurb, whenLine].filter(Boolean);
  if (leadParagraphs.length === 0) {
    leadParagraphs.push(tr("guideFallbackWhat"));
  }
  const howBody =
    localizedCatalogText(asset.how_to_use, locale) || tr("guideFallbackHow");
  const tipsBody =
    localizedCatalogText(asset.tips, locale) || tr("guideFallbackTips");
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
        pathRoot:
          asset.path_root === "repo"
            ? "repo"
            : asset.path_root === "user"
              ? "user"
              : null,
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

function PanelSection({
  step,
  title,
  lead,
  children,
}: {
  step?: string;
  title: string;
  lead?: string;
  children: ReactNode;
}) {
  return (
    <section className="panel-section">
      <header className="panel-section-head">
        {step ? <span className="panel-section-step">{step}</span> : null}
        <div className="panel-section-titles">
          <h3 className="panel-section-title">{title}</h3>
          {lead ? <p className="panel-section-lead">{lead}</p> : null}
        </div>
      </header>
      <div className="panel-section-body">{children}</div>
    </section>
  );
}

function TaxonomyFilters({
  stageFilter,
  functionFilter,
  onStageChange,
  onFunctionChange,
  tr,
  wrap,
}: {
  stageFilter: StageFilter;
  functionFilter: FunctionFilter;
  onStageChange: (v: StageFilter) => void;
  onFunctionChange: (v: FunctionFilter) => void;
  tr: (key: string, vars?: Record<string, string | number>) => string;
  /** When true, wrap in its own filter card (batch skills). */
  wrap?: boolean;
}) {
  const body = (
    <div className="taxonomy-selects">
      <label className="taxonomy-select">
        <span>{tr("filterStageLabel")}</span>
        <select
          value={stageFilter}
          onChange={(e) => onStageChange(e.target.value as StageFilter)}
        >
          {STAGE_FILTERS.map((f) => (
            <option key={f} value={f}>
              {tr(f === "all" ? "filterAll" : `filterStage_${f}`)}
            </option>
          ))}
        </select>
      </label>
      <label className="taxonomy-select">
        <span>{tr("filterFunctionLabel")}</span>
        <select
          value={functionFilter}
          onChange={(e) => onFunctionChange(e.target.value as FunctionFilter)}
        >
          {FUNCTION_FILTERS.map((f) => (
            <option key={f} value={f}>
              {tr(f === "all" ? "filterAll" : `filterFunction_${f}`)}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
  if (!wrap) return body;
  return <div className="taxonomy-selects-wrap">{body}</div>;
}

function FolderPickerField({
  label,
  value,
  onChange,
  onError,
  dialogTitle,
  placeholder,
  browseLabel,
}: {
  label: string;
  value: string;
  onChange: (path: string) => void;
  onError?: (msg: string) => void;
  dialogTitle: string;
  placeholder: string;
  browseLabel: string;
}) {
  return (
    <div className="path-field">
      <span className="path-field-label">{label}</span>
      <div className="path-field-row">
        <input
          value={value}
          readOnly
          placeholder={placeholder}
          title={value}
        />
        <button
          type="button"
          className="secondary"
          onClick={async () => {
            try {
              const picked = await openDialog({
                directory: true,
                multiple: false,
                title: dialogTitle,
                defaultPath: value.trim() || undefined,
              });
              if (typeof picked === "string" && picked) {
                onChange(picked);
              }
            } catch (e) {
              onError?.(String(e));
            }
          }}
        >
          {browseLabel}
        </button>
      </div>
    </div>
  );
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
  const [userAssets, setUserAssets] = useState<CatalogAsset[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<
    "all" | "constraint" | "skill" | "prompt" | "agent_profile"
  >("all");
  const [originFilter, setOriginFilter] = useState<OriginFilter>("all");
  const [importUrl, setImportUrl] = useState("");
  const [importBusy, setImportBusy] = useState(false);
  const [importMsg, setImportMsg] = useState("");
  const [userConstraintDest, setUserConstraintDest] = useState("");
  const [userConstraintOverwrite, setUserConstraintOverwrite] = useState(false);
  const [stageFilter, setStageFilter] = useState<StageFilter>("all");
  const [functionFilter, setFunctionFilter] = useState<FunctionFilter>("all");
  const [skillStageFilter, setSkillStageFilter] =
    useState<StageFilter>("all");
  const [skillFunctionFilter, setSkillFunctionFilter] =
    useState<FunctionFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [, setPreviewPath] = useState<string>("");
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
          const userRaw = await invoke<string>("load_user_library");
          const userLib = JSON.parse(userRaw) as UserLibrary;
          setUserAssets(userLib.assets ?? []);
        } catch {
          setUserAssets([]);
        }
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

  const allAssets = useMemo(() => {
    const shipped = (catalog?.assets ?? []).map((a) => ({
      ...a,
      origin: a.origin ?? "shipped",
    }));
    return [...shipped, ...userAssets];
  }, [catalog, userAssets]);

  const assets = useMemo(() => {
    return allAssets.filter((a) => {
      if (!isAssetVisibleForLocale(a, uiLocale)) return false;
      if (filter !== "all" && a.type !== filter) return false;
      if (originFilter === "user" && a.origin !== "user") return false;
      if (originFilter === "shipped" && a.origin === "user") return false;
      if (
        stageFilter !== "all" &&
        !(a.stages ?? []).includes(stageFilter)
      ) {
        return false;
      }
      if (
        functionFilter !== "all" &&
        !(a.functions ?? []).includes(functionFilter)
      ) {
        return false;
      }
      return true;
    });
  }, [allAssets, filter, originFilter, stageFilter, functionFilter, uiLocale]);

  const selected = useMemo(
    () => allAssets.find((a) => a.id === selectedId) ?? null,
    [allAssets, selectedId],
  );

  /** Batch setup only lists shipped inventory skills; user skills install from Resources. */
  const skillAssets = useMemo(
    () =>
      allAssets
        .filter((a) => a.type === "skill" && !isUserAsset(a))
        .slice(),
    [allAssets],
  );

  async function refreshUserLibrary(): Promise<CatalogAsset[]> {
    const userRaw = await invoke<string>("load_user_library");
    const userLib = JSON.parse(userRaw) as UserLibrary;
    const next = userLib.assets ?? [];
    setUserAssets(next);
    return next;
  }

  async function importFromFolder() {
    setImportMsg("");
    try {
      const picked = await openDialog({
        directory: true,
        multiple: false,
        title: tr("pickImportFolderTitle"),
      });
      if (picked === null) return;
      const sourcePath = Array.isArray(picked) ? picked[0] : picked;
      if (!sourcePath) return;
      setImportBusy(true);
      const raw = await invoke<string>("import_user_folder", { sourcePath });
      const imported = JSON.parse(raw) as CatalogAsset[];
      await refreshUserLibrary();
      setImportMsg(tr("importOk", { n: imported.length }));
      if (imported[0]) void loadPreview(imported[0]);
    } catch (e) {
      setImportMsg(String(e));
    } finally {
      setImportBusy(false);
    }
  }

  async function importFromUrl() {
    setImportMsg("");
    const url = importUrl.trim();
    if (!url) {
      setImportMsg(tr("errImportUrl"));
      return;
    }
    setImportBusy(true);
    try {
      const raw = await invoke<string>("import_user_url", { url });
      const imported = JSON.parse(raw) as CatalogAsset[];
      await refreshUserLibrary();
      setImportMsg(tr("importOk", { n: imported.length }));
      setImportUrl("");
      if (imported[0]) void loadPreview(imported[0]);
    } catch (e) {
      setImportMsg(String(e));
    } finally {
      setImportBusy(false);
    }
  }

  async function removeSelectedUserAsset() {
    if (!selected || !isUserAsset(selected)) return;
    setImportMsg("");
    try {
      await invoke<string>("remove_user_asset", { assetId: selected.id });
      await refreshUserLibrary();
      setSelectedId(null);
      setPreview("");
      setPreviewPath("");
      setInstallMsg(tr("removedUserAsset"));
    } catch (e) {
      setInstallMsg(String(e));
    }
  }

  const filteredSkills = useMemo(() => {
    const q = skillFilter.trim().toLowerCase();
    return skillAssets.filter((s) => {
      if (
        skillStageFilter !== "all" &&
        !(s.stages ?? []).includes(skillStageFilter)
      ) {
        return false;
      }
      if (
        skillFunctionFilter !== "all" &&
        !(s.functions ?? []).includes(skillFunctionFilter)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        (s.notes ?? "").toLowerCase().includes(q)
      );
    });
  }, [skillAssets, skillFilter, skillStageFilter, skillFunctionFilter]);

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
    if (asset.path_root === "user") {
      return invoke<string>("read_user_library_file", { relativePath });
    }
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
    if (asset.type === "constraint" && !isUserAsset(asset)) {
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

    if (asset.path_root === "user" && asset.docs_path?.trim()) {
      try {
        const rel = asset.docs_path.trim();
        const text = await invoke<string>("read_user_library_file", {
          relativePath: rel,
        });
        setPreview(text);
        setPreviewPath(rel);
        return;
      } catch (e) {
        /* fall through to candidates */
        void e;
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

  useEffect(() => {
    if (!catalog) return;
    const wantedId = HABITPACK_CORE_BY_LOCALE[uiLocale];
    if (!selectedId || !HABITPACK_CORE_IDS.has(selectedId)) return;
    if (selectedId === wantedId) return;
    const next = allAssets.find((a) => a.id === wantedId);
    if (next) void loadPreview(next);
  }, [uiLocale, catalog, selectedId, allAssets]);

  async function installSelected() {
    if (!selected || selected.type !== "skill") {
      setInstallMsg(tr("errSkillOnly"));
      return;
    }
    try {
      const out = isUserAsset(selected)
        ? await invoke<string>("install_user_skill", {
            assetId: selected.id,
            destinationDir: destDir.trim(),
            overwrite: skillOverwrite,
          })
        : await invoke<string>("install_skill_folder", {
            relativeSkillDir: selected.path,
            destinationDir: destDir.trim(),
            overwrite: skillOverwrite,
          });
      setInstallMsg(tr("installedTo", { path: out }));
    } catch (e) {
      setInstallMsg(String(e));
    }
  }

  async function installSelectedUserConstraint() {
    if (!selected || selected.type !== "constraint" || !isUserAsset(selected)) {
      setInstallMsg(tr("errUserConstraintSelect"));
      return;
    }
    if (!userConstraintDest.trim()) {
      setInstallMsg(tr("errUserConstraintDest"));
      return;
    }
    try {
      const out = await invoke<string>("install_user_constraint", {
        assetId: selected.id,
        destinationDir: userConstraintDest.trim(),
        overwrite: userConstraintOverwrite,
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

  function openSkillInResources(asset: CatalogAsset) {
    setFilter("skill");
    setStageFilter("all");
    setFunctionFilter("all");
    setTab("catalog");
    void loadPreview(asset);
  }

  function skillBlurb(asset: CatalogAsset): string {
    return guideBlurb(asset, uiLocale) || tr("skillNoBlurb");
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
      {error && <div className="banner error">{error}</div>}

      <nav className="nav-tabs" aria-label="Main">
        <div className="nav-left">
          <div className="nav-brand" title="Agent Habitpack">
            <img
              className="nav-brand-logo"
              src="/logo-128.png"
              width={36}
              height={36}
              alt=""
            />
            <span className="nav-brand-name">Agent Habitpack</span>
          </div>
          <div className="nav-tabs-main">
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
          </div>
        </div>
        <div className="nav-meta">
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
                  ? tr("assetsCount", { n: allAssets.length })
                  : "…"}
              </span>
            </>
          ) : (
            <span>{tr("resolvingRepo")}</span>
          )}
        </div>
      </nav>

      {tab === "catalog" ? (
        <div className="tab-panel">
          <div className="layout">
          <aside className="list-pane">
            <div className="list-filters">
              <div className="user-import-bar">
                <div className="user-import-actions">
                  <button
                    type="button"
                    className="filter-chip"
                    disabled={importBusy}
                    onClick={() => void importFromFolder()}
                  >
                    {tr("addFromFolder")}
                  </button>
                </div>
                <div className="user-import-url">
                  <input
                    value={importUrl}
                    onChange={(e) => setImportUrl(e.target.value)}
                    placeholder={tr("importUrlPlaceholder")}
                    disabled={importBusy}
                    aria-label={tr("importUrlPlaceholder")}
                  />
                  <button
                    type="button"
                    className="filter-chip"
                    disabled={importBusy}
                    onClick={() => void importFromUrl()}
                  >
                    {tr("addFromUrl")}
                  </button>
                </div>
                {importMsg ? (
                  <p className="user-import-msg">{importMsg}</p>
                ) : (
                  <p className="user-import-hint">{tr("addUserHint")}</p>
                )}
              </div>
              <div
                className="list-filters-group"
                role="group"
                aria-label={tr("filterLabel")}
              >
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
                      className={
                        filter === f ? "filter-chip active" : "filter-chip"
                      }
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
              <div
                className="list-filters-group"
                role="group"
                aria-label={tr("filterOriginLabel")}
              >
                <span className="list-filters-label">
                  {tr("filterOriginLabel")}
                </span>
                <div className="list-filters-row">
                  {(
                    [
                      ["all", "filterOriginAll"],
                      ["shipped", "filterOriginShipped"],
                      ["user", "filterOriginUser"],
                    ] as const
                  ).map(([value, key]) => (
                    <button
                      key={value}
                      type="button"
                      className={
                        originFilter === value
                          ? "filter-chip active"
                          : "filter-chip"
                      }
                      onClick={() => setOriginFilter(value)}
                    >
                      {tr(key)}
                    </button>
                  ))}
                </div>
              </div>
              <TaxonomyFilters
                stageFilter={stageFilter}
                functionFilter={functionFilter}
                onStageChange={setStageFilter}
                onFunctionChange={setFunctionFilter}
                tr={tr}
              />
            </div>
            <div className="list">
              {assets.length === 0 ? (
                <p className="empty list-empty">{tr("emptyFilter")}</p>
              ) : (
                assets.map((a) => {
                  const blurb = guideBlurb(a, uiLocale);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      className={selectedId === a.id ? "item active" : "item"}
                      onClick={() => loadPreview(a)}
                      title={blurb || undefined}
                    >
                      <span className="type">
                        {a.type}
                        {isUserAsset(a) ? (
                          <span className="origin-badge">{tr("badgeUser")}</span>
                        ) : null}
                      </span>
                      <span className="name">{displayAssetName(a)}</span>
                      {blurb ? <span className="item-blurb">{blurb}</span> : null}
                      {a.license ? (
                        <span className="lic">{a.license}</span>
                      ) : null}
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          <section className="detail">
            {selected ? (
              <>
                <div className="detail-intro">
                  <h2>
                    {displayAssetName(selected)}
                    {isUserAsset(selected) ? (
                      <span className="origin-badge detail-badge">
                        {tr("badgeUser")}
                      </span>
                    ) : null}
                  </h2>
                  <p className="id">{selected.id}</p>
                  {selected.license && (
                    <p className="src">
                      {tr("license")}: {selected.license}
                    </p>
                  )}
                  {isUserAsset(selected) && selected.imported_from ? (
                    <p className="src">
                      {tr("importedFrom")}: {selected.imported_from}
                    </p>
                  ) : null}
                  <AssetGuide asset={selected} tr={tr} locale={uiLocale} />
                  <PanelSection title={tr("sectionPreview")}>
                    <pre className="preview preview-inline">
                      {preview || tr("previewPlaceholder")}
                    </pre>
                  </PanelSection>
                </div>
                {selected.type === "constraint" && isUserAsset(selected) && (
                  <PanelSection
                    title={tr("sectionInstall")}
                    lead={tr("userConstraintHelp")}
                  >
                    <div className="install install-embedded">
                      <FolderPickerField
                        label={tr("installDest")}
                        value={userConstraintDest}
                        onChange={setUserConstraintDest}
                        onError={setInstallMsg}
                        dialogTitle={tr("pickFolderTitle")}
                        placeholder={tr("pickFolderPlaceholder")}
                        browseLabel={tr("browseFolder")}
                      />
                      <label className="check">
                        <input
                          type="checkbox"
                          checked={userConstraintOverwrite}
                          onChange={(e) =>
                            setUserConstraintOverwrite(e.target.checked)
                          }
                        />
                        {tr("overwriteTarget")}
                      </label>
                      <div className="row-actions">
                        <button
                          type="button"
                          onClick={() => void installSelectedUserConstraint()}
                        >
                          {tr("installUserConstraint")}
                        </button>
                        <button
                          type="button"
                          className="secondary"
                          onClick={() => void removeSelectedUserAsset()}
                        >
                          {tr("removeUserAsset")}
                        </button>
                      </div>
                      {installMsg && (
                        <p className="install-msg">{installMsg}</p>
                      )}
                    </div>
                  </PanelSection>
                )}
                {selected.type === "constraint" && !isUserAsset(selected) && (
                  <PanelSection title={tr("sectionInstall")} lead={tr("constraintHelp")}>
                  <div className="install install-embedded">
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
                    <FolderPickerField
                      label={tr("projectDirCursor")}
                      value={constraintProjectDir}
                      onChange={setConstraintProjectDir}
                      onError={setInstallMsg}
                      dialogTitle={tr("pickProjectFolderTitle")}
                      placeholder={tr("pickFolderPlaceholder")}
                      browseLabel={tr("browseFolder")}
                    />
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
                  </PanelSection>
                )}
                {selected.type === "agent_profile" && (
                  <PanelSection
                    title={tr("sectionInstall")}
                    lead={`${tr("profileHelp")} (${MEMORY_SKILL_ID.split(".").pop()})`}
                  >
                  <div className="install install-embedded">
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
                    <FolderPickerField
                      label={tr("projectDirProfile")}
                      value={profileProjectDir}
                      onChange={setProfileProjectDir}
                      onError={setProfileMsg}
                      dialogTitle={tr("pickProjectFolderTitle")}
                      placeholder={tr("pickFolderPlaceholder")}
                      browseLabel={tr("browseFolder")}
                    />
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
                  </PanelSection>
                )}
                {selected.type === "prompt" && (
                  <PanelSection title={tr("sectionInstall")} lead={tr("promptHelp")}>
                  <div className="install install-embedded">
                    <FolderPickerField
                      label={tr("projectDirectory")}
                      value={promptProjectDir}
                      onChange={setPromptProjectDir}
                      onError={setInstallMsg}
                      dialogTitle={tr("pickProjectFolderTitle")}
                      placeholder={tr("pickFolderPlaceholder")}
                      browseLabel={tr("browseFolder")}
                    />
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
                  </PanelSection>
                )}
                {selected.type === "skill" && (
                  <PanelSection title={tr("sectionInstall")}>
                  <div className="install install-embedded">
                    <FolderPickerField
                      label={tr("installDest")}
                      value={destDir}
                      onChange={setDestDir}
                      onError={setInstallMsg}
                      dialogTitle={tr("pickFolderTitle")}
                      placeholder={tr("pickFolderPlaceholder")}
                      browseLabel={tr("browseFolder")}
                    />
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={skillOverwrite}
                        onChange={(e) => setSkillOverwrite(e.target.checked)}
                      />
                      {tr("overwriteSkill")}
                    </label>
                    <div className="row-actions">
                      <button type="button" onClick={() => void installSelected()}>
                        {tr("installSkill")}
                      </button>
                      {isUserAsset(selected) ? (
                        <button
                          type="button"
                          className="secondary"
                          onClick={() => void removeSelectedUserAsset()}
                        >
                          {tr("removeUserAsset")}
                        </button>
                      ) : null}
                    </div>
                    {installMsg && <p className="install-msg">{installMsg}</p>}
                  </div>
                  </PanelSection>
                )}
              </>
            ) : (
              <p className="empty">{tr("emptySelect")}</p>
            )}
          </section>
          </div>
        </div>
      ) : tab === "agents" ? (
        <section className="detail agents-panel tab-panel">
          <div className="batch-layout install install-plain">
            <PanelSection
              step="1"
              title={tr("batchSectionPreset")}
              lead={tr("batchSectionPresetLead")}
            >
              <div className="preset-block">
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
            </PanelSection>

            <div className="install-split batch-mid">
              <div className="install-col">
                <PanelSection
                  step="2"
                  title={tr("batchSectionTarget")}
                  lead={tr("batchSectionTargetLead")}
                >
                  <label>
                    {tr("tool")}
                    <select
                      value={tool}
                      onChange={(e) => setTool(e.target.value)}
                    >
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

                  <FolderPickerField
                    label={tr("projectDirCursor")}
                    value={projectDir}
                    onChange={setProjectDir}
                    onError={setAgentMsg}
                    dialogTitle={tr("pickProjectFolderTitle")}
                    placeholder={tr("pickFolderPlaceholder")}
                    browseLabel={tr("browseFolder")}
                  />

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
                        detectHabitpackOnProject(
                          projectDir,
                          setAgentMsg,
                          setLang,
                        )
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
                </PanelSection>
              </div>

              <div className="install-col install-col-skills">
                <PanelSection
                  step="3"
                  title={tr("batchSectionSkills")}
                  lead={tr("batchSectionSkillsLead")}
                >
                  <div className="skill-picker">
                    <TaxonomyFilters
                      stageFilter={skillStageFilter}
                      functionFilter={skillFunctionFilter}
                      onStageChange={setSkillStageFilter}
                      onFunctionChange={setSkillFunctionFilter}
                      tr={tr}
                      wrap
                    />
                    <div className="skill-picker-head">
                      <span>
                        {tr("inventorySkills", {
                          n: selectedSkillIds.length,
                        })}
                      </span>
                      <input
                        value={skillFilter}
                        onChange={(e) => setSkillFilter(e.target.value)}
                        placeholder={tr("filterSkills")}
                      />
                    </div>
                    <div className="skill-picker-list">
                      {filteredSkills.map((s) => {
                        const blurb = skillBlurb(s);
                        return (
                          <div key={s.id} className="skill-row-block">
                            <label className="check skill-row">
                              <input
                                type="checkbox"
                                checked={selectedSkillIds.includes(s.id)}
                                onChange={() => toggleSkill(s.id)}
                              />
                              <span>
                                <strong>{s.name}</strong>
                                <span className="skill-blurb" title={blurb}>
                                  {blurb}
                                </span>
                              </span>
                            </label>
                            <button
                              type="button"
                              className="secondary skill-detail-btn"
                              onClick={() => openSkillInResources(s)}
                            >
                              {tr("viewSkillInResources")}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="secondary"
                        onClick={() =>
                          setSelectedSkillIds(
                            filteredSkills.map((s) => s.id),
                          )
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
                </PanelSection>
              </div>
            </div>

            <PanelSection
              step="4"
              title={tr("batchSectionWrite")}
              lead={tr("batchSectionWriteLead")}
            >
              <div className="row-actions">
                <button type="button" onClick={mountBundle}>
                  {tr("mountSelected")}
                </button>
              </div>
              {agentMsg && <p className="install-msg">{agentMsg}</p>}
            </PanelSection>
          </div>
        </section>
      ) : (
        <section className="detail agents-panel tab-panel">
          <div className="install install-split install-plain">
            <div className="install-col">
              <PanelSection
                title={tr("keysSectionForm")}
                lead={tr("keysSectionFormLead")}
              >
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

                <div className="row-actions">
                  <button type="button" onClick={saveProviderKey}>
                    {tr("saveLocally")}
                  </button>
                </div>
                {keyMsg && <p className="install-msg">{keyMsg}</p>}
              </PanelSection>
            </div>

            <div className="install-col">
              <PanelSection title={tr("keysSectionAbout")}>
                <div className="keys-about">
                  <p>{tr("keysAboutP1")}</p>
                  <p>{tr("keysAboutP2")}</p>
                  <p>{tr("keysAboutP3")}</p>
                  <p>{tr("keysAboutP4")}</p>
                </div>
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
                    {providerStatus.codex_env_set
                      ? tr("envPresent")
                      : tr("notSet")}
                  </p>
                )}
              </PanelSection>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default App;
