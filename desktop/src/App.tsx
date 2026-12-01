import { useEffect, useMemo, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import "./App.css";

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

function App() {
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

  const [targets, setTargets] = useState<ToolTarget[]>([]);
  const [tool, setTool] = useState("claude-code");
  const [lang, setLang] = useState<"en" | "zh">("en");
  const [projectDir, setProjectDir] = useState("");
  const [overwrite, setOverwrite] = useState(false);
  const [installConstraints, setInstallConstraints] = useState(true);
  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>([]);
  const [skillFilter, setSkillFilter] = useState("");
  const [agentMsg, setAgentMsg] = useState("");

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
      setInstallMsg("Install currently supports skill folders only.");
      return;
    }
    try {
      const out = await invoke<string>("install_skill_folder", {
        relativeSkillDir: selected.path,
        destinationDir: destDir.trim(),
        overwrite: skillOverwrite,
      });
      setInstallMsg(`Installed to ${out}`);
    } catch (e) {
      setInstallMsg(String(e));
    }
  }

  function toggleSkill(id: string) {
    setSelectedSkillIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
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
          <p className="sub">
            Constraints · inventory · per-tool mount · local API keys
          </p>
        </div>
        <div className="meta">
          {repo ? (
            <>
              <span title={repo.root}>Repo OK</span>
              <span>{catalog ? `${catalog.assets.length} assets` : "…"}</span>
            </>
          ) : (
            <span>Resolving repo…</span>
          )}
        </div>
      </header>

      {error && <div className="banner error">{error}</div>}

      <div className="toolbar">
        <button
          type="button"
          className={tab === "catalog" ? "chip active" : "chip"}
          onClick={() => setTab("catalog")}
        >
          Catalog
        </button>
        <button
          type="button"
          className={tab === "agents" ? "chip active" : "chip"}
          onClick={() => setTab("agents")}
        >
          Agents
        </button>
        <button
          type="button"
          className={tab === "keys" ? "chip active" : "chip"}
          onClick={() => setTab("keys")}
        >
          Keys
        </button>
        {tab === "catalog" &&
          (
            ["all", "constraint", "skill", "prompt", "agent_profile"] as const
          ).map((t) => (
            <button
              key={t}
              type="button"
              className={filter === t ? "chip active" : "chip"}
              onClick={() => setFilter(t)}
            >
              {t}
            </button>
          ))}
      </div>

      {tab === "catalog" ? (
        <div className="layout">
          <aside className="list">
            {assets.map((a) => (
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
            ))}
          </aside>

          <section className="detail">
            {selected ? (
              <>
                <h2>{selected.name}</h2>
                <p className="id">{selected.id}</p>
                <p className="path">{previewPath || selected.path}</p>
                {selected.notes && <p className="src">{selected.notes}</p>}
                {selected.source_repo && (
                  <p className="src">{selected.source_repo}</p>
                )}
                {selected.type === "constraint" && (
                  <p className="src">
                    Seed constraint pack — mount via Agents. Individual rule
                    pages are under rules/ in the repo (not separate Catalog
                    rows).
                  </p>
                )}
                {selected.type === "skill" && (
                  <div className="install">
                    <label>
                      Install destination (parent folder)
                      <input
                        value={destDir}
                        onChange={(e) => setDestDir(e.target.value)}
                        placeholder="C:\Users\you\.claude\skills"
                      />
                    </label>
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={skillOverwrite}
                        onChange={(e) => setSkillOverwrite(e.target.checked)}
                      />
                      Overwrite existing skill folder
                    </label>
                    <button type="button" onClick={installSelected}>
                      Install skill folder
                    </button>
                    {installMsg && <p className="install-msg">{installMsg}</p>}
                  </div>
                )}
                <pre className="preview">{preview || "Select an asset to preview."}</pre>
              </>
            ) : (
              <p className="empty">Select an asset from the catalog.</p>
            )}
          </section>
        </div>
      ) : tab === "agents" ? (
        <section className="detail agents-panel">
          <h2>Mount Habitpack + inventory skills</h2>
          <p className="empty">
            Habitpack is the constraint base. Optionally stack inventory skills
            into the same tool’s skills directory in one step.
          </p>

          <div className="install">
            <label>
              Tool
              <select value={tool} onChange={(e) => setTool(e.target.value)}>
                {targets.map((t) => (
                  <option key={t.tool} value={t.tool}>
                    {t.label} ({t.scope})
                  </option>
                ))}
              </select>
            </label>

            <label>
              Habitpack language
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as "en" | "zh")}
              >
                <option value="en">English (docs/AGENTS.en.md)</option>
                <option value="zh">简体中文 (docs/AGENTS.md)</option>
              </select>
            </label>

            <label>
              Project directory (required for Cursor; optional for Claude/Codex
              project scope)
              <input
                value={projectDir}
                onChange={(e) => setProjectDir(e.target.value)}
                placeholder="G:\path\to\your\project"
              />
            </label>

            <label className="check">
              <input
                type="checkbox"
                checked={installConstraints}
                onChange={(e) => setInstallConstraints(e.target.checked)}
              />
              Install Habitpack constraints (rules body)
            </label>

            <label className="check">
              <input
                type="checkbox"
                checked={overwrite}
                onChange={(e) => setOverwrite(e.target.checked)}
              />
              Overwrite existing rules / skill folders
            </label>

            {activeTarget && (
              <p className="src">
                Default rules path: {activeTarget.rules_path}
                <br />
                Skills install dir: {activeTarget.skills_dir}
                <br />
                {activeTarget.notes}
              </p>
            )}

            <div className="skill-picker">
              <div className="skill-picker-head">
                <span>
                  Inventory skills ({selectedSkillIds.length} selected)
                </span>
                <input
                  value={skillFilter}
                  onChange={(e) => setSkillFilter(e.target.value)}
                  placeholder="Filter skills…"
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
                  Select filtered
                </button>
                <button
                  type="button"
                  className="secondary"
                  onClick={() => setSelectedSkillIds([])}
                >
                  Clear skills
                </button>
              </div>
            </div>

            <div className="row-actions">
              <button type="button" onClick={mountBundle}>
                Mount selected
              </button>
            </div>
            {agentMsg && <p className="install-msg">{agentMsg}</p>}
          </div>
        </section>
      ) : (
        <section className="detail agents-panel">
          <h2>Provider API keys (local only)</h2>
          <p className="empty">
            Saves keys to Claude Code settings and/or Windows User env + Codex
            config on this machine. Nothing is written under inventory/ or the
            git repo. Cursor stays manual (Settings → Models).
          </p>

          <div className="install">
            <label>
              Provider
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
              API key
              <input
                type="password"
                autoComplete="off"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="paste key — cleared from the form after save"
              />
            </label>

            <label>
              Base URL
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
              Write Claude Code (~/.claude/settings.json env)
            </label>

            <label className="check">
              <input
                type="checkbox"
                checked={writeCodex}
                disabled={!activeProvider?.codex_supported}
                onChange={(e) => setWriteCodex(e.target.checked)}
              />
              Write Codex (~/.codex/config.toml + Windows User env)
            </label>

            <label className="check">
              <input
                type="checkbox"
                checked={activateCodex}
                disabled={!writeCodex || !activeProvider?.codex_supported}
                onChange={(e) => setActivateCodex(e.target.checked)}
              />
              Set as active Codex model_provider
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
                Status (no key values shown):
                <br />
                Claude ({providerStatus.claude_path}):{" "}
                {providerStatus.claude_configured ? "env present" : "not set"}
                <br />
                Codex provider in {providerStatus.codex_config_path}:{" "}
                {providerStatus.codex_provider_present ? "present" : "missing"}
                <br />
                User env {providerStatus.codex_env_key || "(n/a)"}:{" "}
                {providerStatus.codex_env_set ? "set" : "not set"}
              </p>
            )}

            <div className="row-actions">
              <button type="button" onClick={saveProviderKey}>
                Save locally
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
