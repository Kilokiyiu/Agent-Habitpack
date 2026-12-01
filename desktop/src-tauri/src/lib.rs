use serde::Serialize;
use serde_json::{Map, Value};
use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;

#[derive(Serialize)]
struct RepoInfo {
    root: String,
    catalog_path: String,
}

fn find_repo_root() -> Result<PathBuf, String> {
    let catalog_rel = Path::new("inventory").join("catalog.json");

    if let Ok(mut dir) = std::env::current_dir() {
        for _ in 0..8 {
            if dir.join(&catalog_rel).is_file() {
                return Ok(dir);
            }
            if !dir.pop() {
                break;
            }
        }
    }

    // desktop/src-tauri -> repo root
    let from_manifest = PathBuf::from(env!("CARGO_MANIFEST_DIR"))
        .join("../..")
        .canonicalize()
        .map_err(|e| format!("canonicalize manifest parent: {e}"))?;
    if from_manifest.join(&catalog_rel).is_file() {
        return Ok(from_manifest);
    }

    Err(
        "Could not locate inventory/catalog.json (run the app from the Agent Habitpack repo)."
            .into(),
    )
}

#[tauri::command]
fn repo_info() -> Result<RepoInfo, String> {
    let root = find_repo_root()?;
    let catalog_path = root.join("inventory").join("catalog.json");
    Ok(RepoInfo {
        root: root.to_string_lossy().into_owned(),
        catalog_path: catalog_path.to_string_lossy().into_owned(),
    })
}

#[tauri::command]
fn load_catalog() -> Result<String, String> {
    let root = find_repo_root()?;
    let path = root.join("inventory").join("catalog.json");
    fs::read_to_string(&path).map_err(|e| format!("read {}: {e}", path.display()))
}

fn resolve_under(base: &Path, relative_path: &str) -> Result<PathBuf, String> {
    let trimmed = relative_path.trim().trim_end_matches(['/', '\\']);
    let joined = base.join(trimmed);
    let canonical = joined
        .canonicalize()
        .map_err(|e| format!("resolve {}: {e}", joined.display()))?;
    let base_canon = base
        .canonicalize()
        .map_err(|e| format!("resolve base {}: {e}", base.display()))?;
    if !canonical.starts_with(&base_canon) {
        return Err(format!("Path escapes {}", base.display()));
    }
    Ok(canonical)
}

#[tauri::command]
fn read_inventory_file(relative_path: String) -> Result<String, String> {
    let root = find_repo_root()?;
    let inventory = root.join("inventory");
    let canonical = resolve_under(&inventory, &relative_path)?;
    if !canonical.is_file() {
        return Err(format!("Not a file: {}", canonical.display()));
    }
    fs::read_to_string(&canonical).map_err(|e| format!("read {}: {e}", canonical.display()))
}

/// Read a file relative to the Habitpack repo root (for seed constraints under docs/ / rules/).
#[tauri::command]
fn read_repo_file(relative_path: String) -> Result<String, String> {
    let root = find_repo_root()?;
    let canonical = resolve_under(&root, &relative_path)?;
    if !canonical.is_file() {
        return Err(format!("Not a file: {}", canonical.display()));
    }
    fs::read_to_string(&canonical).map_err(|e| format!("read {}: {e}", canonical.display()))
}

fn copy_dir_recursive(src: &Path, dst: &Path) -> Result<(), String> {
    fs::create_dir_all(dst).map_err(|e| format!("mkdir {}: {e}", dst.display()))?;
    for entry in fs::read_dir(src).map_err(|e| format!("read_dir {}: {e}", src.display()))? {
        let entry = entry.map_err(|e| e.to_string())?;
        let ty = entry.file_type().map_err(|e| e.to_string())?;
        let to = dst.join(entry.file_name());
        if ty.is_dir() {
            copy_dir_recursive(&entry.path(), &to)?;
        } else if ty.is_file() {
            fs::copy(entry.path(), &to)
                .map_err(|e| format!("copy {} -> {}: {e}", entry.path().display(), to.display()))?;
        }
    }
    Ok(())
}

fn expand_user_path(input: &str) -> Result<PathBuf, String> {
    let trimmed = input.trim();
    if trimmed.is_empty() {
        return Err("Destination path is empty".into());
    }
    let home = std::env::var_os("USERPROFILE")
        .or_else(|| std::env::var_os("HOME"))
        .map(PathBuf::from)
        .ok_or_else(|| "HOME/USERPROFILE is not set".to_string())?;

    let expanded = if let Some(rest) = trimmed.strip_prefix("%USERPROFILE%") {
        home.join(rest.trim_start_matches(['\\', '/']))
    } else if let Some(rest) = trimmed.strip_prefix('~') {
        home.join(rest.trim_start_matches(['\\', '/']))
    } else {
        PathBuf::from(trimmed)
    };
    Ok(expanded)
}

#[tauri::command]
fn default_skill_dest() -> Result<String, String> {
    let home = expand_user_path("%USERPROFILE%")?;
    Ok(home.join(".claude").join("skills").to_string_lossy().into_owned())
}

#[derive(Serialize)]
struct ToolTarget {
    tool: String,
    label: String,
    scope: String,
    rules_path: String,
    skills_dir: String,
    notes: String,
}

#[tauri::command]
fn tool_targets() -> Result<Vec<ToolTarget>, String> {
    let home = expand_user_path("%USERPROFILE%")?;
    Ok(vec![
        ToolTarget {
            tool: "claude-code".into(),
            label: "Claude Code".into(),
            scope: "user".into(),
            rules_path: home
                .join(".claude")
                .join("CLAUDE.md")
                .to_string_lossy()
                .into_owned(),
            skills_dir: home
                .join(".claude")
                .join("skills")
                .to_string_lossy()
                .into_owned(),
            notes: "User-level CLAUDE.md + skills. Project scope uses ./CLAUDE.md or ./AGENTS.md."
                .into(),
        },
        ToolTarget {
            tool: "codex".into(),
            label: "Codex".into(),
            scope: "user".into(),
            rules_path: home
                .join(".codex")
                .join("AGENTS.md")
                .to_string_lossy()
                .into_owned(),
            skills_dir: home
                .join(".agents")
                .join("skills")
                .to_string_lossy()
                .into_owned(),
            notes: "User-level AGENTS.md; skills under ~/.agents/skills (legacy ~/.codex/skills may still work)."
                .into(),
        },
        ToolTarget {
            tool: "cursor".into(),
            label: "Cursor".into(),
            scope: "project".into(),
            rules_path: "AGENTS.md".into(),
            skills_dir: ".cursor/skills".into(),
            notes: "Cursor project files relative to the project root you enter. User Rules in Cursor Settings are not a stable file path."
                .into(),
        },
    ])
}

fn habitpack_body(lang: &str) -> Result<(PathBuf, String), String> {
    let root = find_repo_root()?;
    let rel = if lang == "zh" {
        "docs/AGENTS.md"
    } else {
        "docs/AGENTS.en.md"
    };
    let path = root.join(rel);
    let body = fs::read_to_string(&path).map_err(|e| format!("read {}: {e}", path.display()))?;
    Ok((path, body))
}

#[tauri::command]
fn install_habitpack_agent(
    tool: String,
    lang: String,
    project_dir: Option<String>,
    overwrite: bool,
) -> Result<String, String> {
    let (_src, body) = habitpack_body(&lang)?;
    let home = expand_user_path("%USERPROFILE%")?;

    let dest = match tool.as_str() {
        "claude-code" => {
            if let Some(proj) = project_dir.filter(|p| !p.trim().is_empty()) {
                let root = expand_user_path(&proj)?;
                // Prefer AGENTS.md + thin CLAUDE.md pointer for Claude Code projects.
                let agents = root.join("AGENTS.md");
                write_file(&agents, &body, overwrite)?;
                let claude = root.join("CLAUDE.md");
                let pointer = "@AGENTS.md\n";
                write_file(&claude, pointer, overwrite)?;
                return Ok(format!(
                    "Wrote {} and {}",
                    agents.display(),
                    claude.display()
                ));
            }
            home.join(".claude").join("CLAUDE.md")
        }
        "codex" => {
            if let Some(proj) = project_dir.filter(|p| !p.trim().is_empty()) {
                let root = expand_user_path(&proj)?;
                let agents = root.join("AGENTS.md");
                write_file(&agents, &body, overwrite)?;
                return Ok(format!("Wrote {}", agents.display()));
            }
            home.join(".codex").join("AGENTS.md")
        }
        "cursor" => {
            let proj = project_dir
                .filter(|p| !p.trim().is_empty())
                .ok_or_else(|| "Cursor install needs a project directory".to_string())?;
            let root = expand_user_path(&proj)?;
            let agents = root.join("AGENTS.md");
            write_file(&agents, &body, overwrite)?;
            return Ok(format!("Wrote {}", agents.display()));
        }
        other => return Err(format!("Unsupported tool: {other}")),
    };

    if let Some(parent) = dest.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("mkdir {}: {e}", parent.display()))?;
    }
    write_file(&dest, &body, overwrite)?;
    Ok(format!("Wrote {}", dest.display()))
}

fn write_file(path: &Path, contents: &str, overwrite: bool) -> Result<(), String> {
    if path.exists() && !overwrite {
        return Err(format!(
            "File exists (enable overwrite): {}",
            path.display()
        ));
    }
    fs::write(path, contents).map_err(|e| format!("write {}: {e}", path.display()))
}

#[tauri::command]
fn skills_dir_for_tool(tool: String, project_dir: Option<String>) -> Result<String, String> {
    let home = expand_user_path("%USERPROFILE%")?;
    let path = match tool.as_str() {
        "claude-code" => {
            if let Some(proj) = project_dir.filter(|p| !p.trim().is_empty()) {
                expand_user_path(&proj)?.join(".claude").join("skills")
            } else {
                home.join(".claude").join("skills")
            }
        }
        "codex" => {
            if let Some(proj) = project_dir.filter(|p| !p.trim().is_empty()) {
                expand_user_path(&proj)?.join(".agents").join("skills")
            } else {
                home.join(".agents").join("skills")
            }
        }
        "cursor" => {
            let proj = project_dir
                .filter(|p| !p.trim().is_empty())
                .ok_or_else(|| "Cursor skills need a project directory".to_string())?;
            expand_user_path(&proj)?.join(".cursor").join("skills")
        }
        other => return Err(format!("Unsupported tool: {other}")),
    };
    Ok(path.to_string_lossy().into_owned())
}

fn install_one_skill_folder(
    inventory: &Path,
    relative_skill_dir: &str,
    destination_dir: &str,
    overwrite: bool,
) -> Result<String, String> {
    let src = inventory.join(relative_skill_dir);
    let src_canon = resolve_under(inventory, relative_skill_dir)?;
    if !src_canon.is_dir() {
        return Err(format!("Not a directory: {}", src_canon.display()));
    }
    // resolve_under works for files and dirs; ensure we stayed under inventory
    let _ = src;

    let name = src_canon
        .file_name()
        .ok_or_else(|| "Missing skill folder name".to_string())?;
    let dest_parent = expand_user_path(destination_dir)?;
    let dst = dest_parent.join(name);
    if dst.exists() {
        if !overwrite {
            return Err(format!(
                "Destination already exists: {} (enable overwrite or choose another path)",
                dst.display()
            ));
        }
        fs::remove_dir_all(&dst)
            .map_err(|e| format!("remove existing {}: {e}", dst.display()))?;
    }
    copy_dir_recursive(&src_canon, &dst)?;
    Ok(dst.to_string_lossy().into_owned())
}

#[tauri::command]
fn install_skill_folder(
    relative_skill_dir: String,
    destination_dir: String,
    overwrite: Option<bool>,
) -> Result<String, String> {
    let root = find_repo_root()?;
    let inventory = root.join("inventory");
    install_one_skill_folder(
        &inventory,
        &relative_skill_dir,
        &destination_dir,
        overwrite.unwrap_or(false),
    )
}

#[tauri::command]
fn install_skill_folders(
    relative_skill_dirs: Vec<String>,
    destination_dir: String,
    overwrite: Option<bool>,
) -> Result<String, String> {
    if relative_skill_dirs.is_empty() {
        return Err("No skill folders selected".into());
    }
    let root = find_repo_root()?;
    let inventory = root.join("inventory");
    let overwrite = overwrite.unwrap_or(false);
    let mut lines = Vec::new();
    for rel in relative_skill_dirs {
        match install_one_skill_folder(&inventory, &rel, &destination_dir, overwrite) {
            Ok(path) => lines.push(format!("OK {path}")),
            Err(e) => lines.push(format!("FAIL {rel}: {e}")),
        }
    }
    Ok(lines.join("\n"))
}

/// Mount Habitpack constraints (+ optional inventory skills) for one tool.
#[tauri::command]
fn mount_habitpack_bundle(
    tool: String,
    lang: String,
    project_dir: Option<String>,
    overwrite: bool,
    install_constraints: bool,
    relative_skill_dirs: Vec<String>,
) -> Result<String, String> {
    if !install_constraints && relative_skill_dirs.is_empty() {
        return Err("Select Habitpack constraints and/or at least one skill".into());
    }

    let mut parts = Vec::new();

    if install_constraints {
        let out = install_habitpack_agent(
            tool.clone(),
            lang,
            project_dir.clone(),
            overwrite,
        )?;
        parts.push(format!("Constraints: {out}"));
    }

    if !relative_skill_dirs.is_empty() {
        let dest = skills_dir_for_tool(tool, project_dir)?;
        if let Some(parent) = Path::new(&dest).parent() {
            // skills_dir is the destination parent for skill folders
            let _ = parent;
        }
        fs::create_dir_all(&dest).map_err(|e| format!("mkdir skills dir {dest}: {e}"))?;
        let skill_out =
            install_skill_folders(relative_skill_dirs, dest.clone(), Some(overwrite))?;
        parts.push(format!("Skills → {dest}\n{skill_out}"));
    }

    Ok(parts.join("\n\n"))
}

#[derive(Serialize, Clone)]
struct ProviderInfo {
    id: String,
    label: String,
    default_base_url: String,
    base_url_editable: bool,
    claude_supported: bool,
    codex_supported: bool,
    codex_env_key: String,
    cursor_instructions: String,
    notes: String,
}

fn provider_presets() -> Vec<ProviderInfo> {
    vec![
        ProviderInfo {
            id: "anthropic".into(),
            label: "Anthropic".into(),
            default_base_url: "https://api.anthropic.com".into(),
            base_url_editable: false,
            claude_supported: true,
            codex_supported: false,
            codex_env_key: String::new(),
            cursor_instructions: "Cursor Settings → Models → Anthropic → paste API key → Save."
                .into(),
            notes: "Writes ANTHROPIC_API_KEY into ~/.claude/settings.json and clears proxy env keys."
                .into(),
        },
        ProviderInfo {
            id: "deepseek".into(),
            label: "DeepSeek".into(),
            default_base_url: "https://api.deepseek.com/anthropic".into(),
            base_url_editable: true,
            claude_supported: true,
            codex_supported: true,
            codex_env_key: "DEEPSEEK_API_KEY".into(),
            cursor_instructions: "Cursor Settings → Models → OpenAI API Key + Override Base URL to an OpenAI-compatible DeepSeek endpoint (or use OpenRouter). Keys are not written into Cursor files by this app."
                .into(),
            notes: "Claude Code uses DeepSeek Anthropic-compatible endpoint; Codex uses OpenAI-compatible https://api.deepseek.com/v1."
                .into(),
        },
        ProviderInfo {
            id: "openrouter".into(),
            label: "OpenRouter".into(),
            default_base_url: "https://openrouter.ai/api".into(),
            base_url_editable: true,
            claude_supported: true,
            codex_supported: true,
            codex_env_key: "OPENROUTER_API_KEY".into(),
            cursor_instructions: "Cursor Settings → Models → enable OpenAI API Key, paste sk-or-… key, Override Base URL to https://openrouter.ai/api/v1/cursor, then add OpenRouter model IDs."
                .into(),
            notes: "Claude Code: Anthropic-compatible proxy env. Codex: OpenAI-compatible https://openrouter.ai/api/v1."
                .into(),
        },
        ProviderInfo {
            id: "xai".into(),
            label: "Grok / xAI".into(),
            default_base_url: "https://api.x.ai/v1".into(),
            base_url_editable: true,
            claude_supported: false,
            codex_supported: true,
            codex_env_key: "XAI_API_KEY".into(),
            cursor_instructions: "Cursor has no first-class xAI field in documented BYOK; use OpenAI override with https://api.x.ai/v1 if your Cursor build allows it, or route via OpenRouter."
                .into(),
            notes: "Claude Code Anthropic-compatible path for xAI is unverified — this app only auto-writes Codex + User env."
                .into(),
        },
        ProviderInfo {
            id: "openai-compatible".into(),
            label: "OpenAI-compatible".into(),
            default_base_url: "https://api.openai.com/v1".into(),
            base_url_editable: true,
            claude_supported: false,
            codex_supported: true,
            codex_env_key: "OPENAI_COMPAT_API_KEY".into(),
            cursor_instructions: "Cursor Settings → Models → OpenAI API Key + optional Override Base URL to your endpoint."
                .into(),
            notes: "Codex custom provider only (OpenAI wire). Claude Code needs an Anthropic-compatible gateway — use DeepSeek/OpenRouter presets instead."
                .into(),
        },
    ]
}

fn find_provider(id: &str) -> Result<ProviderInfo, String> {
    provider_presets()
        .into_iter()
        .find(|p| p.id == id)
        .ok_or_else(|| format!("Unknown provider: {id}"))
}

#[tauri::command]
fn list_providers() -> Vec<ProviderInfo> {
    provider_presets()
}

fn backup_file(path: &Path) -> Result<(), String> {
    if !path.exists() {
        return Ok(());
    }
    let bak = PathBuf::from(format!("{}.bak", path.display()));
    fs::copy(path, &bak).map_err(|e| format!("backup {} -> {}: {e}", path.display(), bak.display()))?;
    Ok(())
}

fn claude_settings_path() -> Result<PathBuf, String> {
    Ok(expand_user_path("%USERPROFILE%")?
        .join(".claude")
        .join("settings.json"))
}

fn codex_config_path() -> Result<PathBuf, String> {
    Ok(expand_user_path("%USERPROFILE%")?
        .join(".codex")
        .join("config.toml"))
}

fn escape_powershell_single_quoted(s: &str) -> String {
    s.replace('\'', "''")
}

fn set_windows_user_env(key: &str, value: &str) -> Result<(), String> {
    if key.is_empty() {
        return Err("Empty env key".into());
    }
    if key
        .chars()
        .any(|c| !(c.is_ascii_alphanumeric() || c == '_'))
    {
        return Err(format!("Invalid env key: {key}"));
    }
    let script = format!(
        "[Environment]::SetEnvironmentVariable('{}', '{}', 'User')",
        escape_powershell_single_quoted(key),
        escape_powershell_single_quoted(value)
    );
    let output = Command::new("powershell")
        .args(["-NoProfile", "-NonInteractive", "-Command", &script])
        .output()
        .map_err(|e| format!("powershell SetEnvironmentVariable failed: {e}"))?;
    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(format!("set user env {key} failed: {stderr}"));
    }
    Ok(())
}

fn get_windows_user_env(key: &str) -> Result<Option<String>, String> {
    if key.is_empty() {
        return Ok(None);
    }
    let script = format!(
        "$v = [Environment]::GetEnvironmentVariable('{}', 'User'); if ($null -eq $v) {{ '' }} else {{ $v }}",
        escape_powershell_single_quoted(key)
    );
    let output = Command::new("powershell")
        .args(["-NoProfile", "-NonInteractive", "-Command", &script])
        .output()
        .map_err(|e| format!("powershell GetEnvironmentVariable failed: {e}"))?;
    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(format!("get user env {key} failed: {stderr}"));
    }
    let val = String::from_utf8_lossy(&output.stdout).trim().to_string();
    if val.is_empty() {
        Ok(None)
    } else {
        Ok(Some(val))
    }
}

fn merge_claude_settings_env(
    updates: &Map<String, Value>,
    remove_keys: &[&str],
) -> Result<String, String> {
    let path = claude_settings_path()?;
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("mkdir {}: {e}", parent.display()))?;
    }

    let mut root: Value = if path.exists() {
        let raw = fs::read_to_string(&path)
            .map_err(|e| format!("read {}: {e}", path.display()))?;
        if raw.trim().is_empty() {
            Value::Object(Map::new())
        } else {
            serde_json::from_str(&raw).map_err(|e| format!("parse {}: {e}", path.display()))?
        }
    } else {
        Value::Object(Map::new())
    };

    let obj = root
        .as_object_mut()
        .ok_or_else(|| "Claude settings.json root must be a JSON object".to_string())?;

    let env = obj
        .entry("env")
        .or_insert_with(|| Value::Object(Map::new()));
    let env_map = env
        .as_object_mut()
        .ok_or_else(|| "Claude settings.json env must be a JSON object".to_string())?;

    for key in remove_keys {
        env_map.remove(*key);
    }
    for (k, v) in updates {
        env_map.insert(k.clone(), v.clone());
    }

    backup_file(&path)?;
    let pretty = serde_json::to_string_pretty(&root)
        .map_err(|e| format!("serialize settings.json: {e}"))?;
    fs::write(&path, pretty.as_bytes())
        .map_err(|e| format!("write {}: {e}", path.display()))?;
    Ok(path.to_string_lossy().into_owned())
}

fn toml_escape_string(s: &str) -> String {
    format!("\"{}\"", s.replace('\\', "\\\\").replace('"', "\\\""))
}

fn upsert_toml_root_string(content: &str, key: &str, value: &str) -> String {
    let assignment = format!("{key} = {}", toml_escape_string(value));
    let mut lines: Vec<String> = content.lines().map(|l| l.to_string()).collect();
    let mut replaced = false;
    for line in &mut lines {
        let trimmed = line.trim();
        if trimmed.starts_with('#') {
            continue;
        }
        if let Some((k, _)) = trimmed.split_once('=') {
            if k.trim() == key {
                *line = assignment.clone();
                replaced = true;
                break;
            }
        }
    }
    if !replaced {
        let mut insert_at = lines.len();
        for (i, line) in lines.iter().enumerate() {
            if line.trim_start().starts_with('[') {
                insert_at = i;
                break;
            }
        }
        lines.insert(insert_at, assignment);
        if insert_at > 0 && !lines[insert_at - 1].trim().is_empty() {
            lines.insert(insert_at, String::new());
        }
    }
    let mut out = lines.join("\n");
    if !out.ends_with('\n') {
        out.push('\n');
    }
    out
}

fn upsert_toml_table(content: &str, table: &str, entries: &[(&str, String)]) -> String {
    let header = format!("[{table}]");
    let lines: Vec<&str> = content.lines().collect();
    let mut start = None;
    for (i, line) in lines.iter().enumerate() {
        if line.trim() == header {
            start = Some(i);
            break;
        }
    }

    let mut out_lines: Vec<String> = Vec::new();
    if let Some(s) = start {
        out_lines.extend(lines[..s].iter().map(|l| (*l).to_string()));
        let mut end = lines.len();
        for (i, line) in lines.iter().enumerate().skip(s + 1) {
            let t = line.trim();
            if t.starts_with('[') && t.ends_with(']') {
                end = i;
                break;
            }
        }
        out_lines.push(header);
        for (k, v) in entries {
            out_lines.push(format!("{k} = {}", toml_escape_string(v)));
        }
        if end < lines.len() {
            if !out_lines.last().is_some_and(|l| l.is_empty()) {
                out_lines.push(String::new());
            }
            out_lines.extend(lines[end..].iter().map(|l| (*l).to_string()));
        }
    } else {
        out_lines.extend(lines.iter().map(|l| (*l).to_string()));
        if !out_lines.is_empty() && !out_lines.last().is_some_and(|l| l.trim().is_empty()) {
            out_lines.push(String::new());
        }
        out_lines.push(header);
        for (k, v) in entries {
            out_lines.push(format!("{k} = {}", toml_escape_string(v)));
        }
    }

    let mut out = out_lines.join("\n");
    if !out.ends_with('\n') {
        out.push('\n');
    }
    out
}

fn toml_has_table(content: &str, table: &str) -> bool {
    let header = format!("[{table}]");
    content.lines().any(|l| l.trim() == header)
}

fn codex_openai_base(provider_id: &str, claude_or_ui_base: &str) -> String {
    match provider_id {
        "deepseek" => {
            if claude_or_ui_base.contains("/anthropic") {
                "https://api.deepseek.com/v1".into()
            } else if claude_or_ui_base.ends_with("/v1") {
                claude_or_ui_base.to_string()
            } else {
                "https://api.deepseek.com/v1".into()
            }
        }
        "openrouter" => {
            if claude_or_ui_base.contains("/api/v1") {
                claude_or_ui_base.trim_end_matches('/').to_string()
            } else {
                "https://openrouter.ai/api/v1".into()
            }
        }
        "xai" | "openai-compatible" => claude_or_ui_base.trim_end_matches('/').to_string(),
        _ => claude_or_ui_base.to_string(),
    }
}

fn apply_claude_provider(
    provider: &ProviderInfo,
    api_key: &str,
    base_url: &str,
) -> Result<String, String> {
    if !provider.claude_supported {
        return Err(format!(
            "Provider {} has no Claude Code auto-write path",
            provider.id
        ));
    }

    let mut updates = Map::new();
    let mut remove: Vec<&str> = Vec::new();

    match provider.id.as_str() {
        "anthropic" => {
            updates.insert(
                "ANTHROPIC_API_KEY".into(),
                Value::String(api_key.to_string()),
            );
            remove.extend(["ANTHROPIC_BASE_URL", "ANTHROPIC_AUTH_TOKEN"]);
        }
        "deepseek" | "openrouter" => {
            updates.insert(
                "ANTHROPIC_BASE_URL".into(),
                Value::String(base_url.to_string()),
            );
            updates.insert(
                "ANTHROPIC_AUTH_TOKEN".into(),
                Value::String(api_key.to_string()),
            );
            remove.push("ANTHROPIC_API_KEY");
            if provider.id == "deepseek" {
                updates.insert(
                    "ANTHROPIC_MODEL".into(),
                    Value::String("deepseek-chat".into()),
                );
            }
        }
        other => {
            return Err(format!("No Claude mapper for {other}"));
        }
    }

    merge_claude_settings_env(&updates, &remove)
}

fn apply_codex_provider(
    provider: &ProviderInfo,
    api_key: &str,
    base_url: &str,
    activate: bool,
) -> Result<String, String> {
    if !provider.codex_supported {
        return Err(format!(
            "Provider {} has no Codex auto-write path",
            provider.id
        ));
    }
    let env_key = provider.codex_env_key.clone();
    if env_key.is_empty() {
        return Err("Missing Codex env key".into());
    }

    set_windows_user_env(&env_key, api_key)?;

    let path = codex_config_path()?;
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("mkdir {}: {e}", parent.display()))?;
    }
    let existing = if path.exists() {
        fs::read_to_string(&path).map_err(|e| format!("read {}: {e}", path.display()))?
    } else {
        String::new()
    };
    backup_file(&path)?;

    let openai_base = codex_openai_base(&provider.id, base_url);
    let table = format!("model_providers.{}", provider.id);
    let entries = [
        ("name", provider.label.clone()),
        ("base_url", openai_base),
        ("env_key", env_key.clone()),
        ("wire_api", "chat".into()),
    ];
    let mut next = upsert_toml_table(&existing, &table, &entries);
    if activate {
        next = upsert_toml_root_string(&next, "model_provider", &provider.id);
    }
    fs::write(&path, next.as_bytes()).map_err(|e| format!("write {}: {e}", path.display()))?;

    Ok(format!(
        "{} (User env {env_key}; restart shells/Codex to pick up env)",
        path.display()
    ))
}

#[derive(Serialize)]
struct ProviderStatus {
    provider_id: String,
    claude_path: String,
    claude_configured: bool,
    codex_config_path: String,
    codex_provider_present: bool,
    codex_env_key: String,
    codex_env_set: bool,
    cursor_instructions: String,
}

#[tauri::command]
fn provider_status(provider_id: String) -> Result<ProviderStatus, String> {
    let provider = find_provider(&provider_id)?;
    let claude_path = claude_settings_path()?;
    let mut claude_configured = false;
    if provider.claude_supported && claude_path.is_file() {
        if let Ok(raw) = fs::read_to_string(&claude_path) {
            if let Ok(Value::Object(root)) = serde_json::from_str::<Value>(&raw) {
                if let Some(Value::Object(env)) = root.get("env") {
                    claude_configured = match provider.id.as_str() {
                        "anthropic" => env
                            .get("ANTHROPIC_API_KEY")
                            .and_then(|v| v.as_str())
                            .is_some_and(|s| !s.is_empty()),
                        "deepseek" | "openrouter" => env
                            .get("ANTHROPIC_AUTH_TOKEN")
                            .and_then(|v| v.as_str())
                            .is_some_and(|s| !s.is_empty()),
                        _ => false,
                    };
                }
            }
        }
    }

    let codex_path = codex_config_path()?;
    let mut codex_provider_present = false;
    if provider.codex_supported && codex_path.is_file() {
        if let Ok(raw) = fs::read_to_string(&codex_path) {
            let table = format!("model_providers.{}", provider.id);
            codex_provider_present = toml_has_table(&raw, &table);
        }
    }
    let codex_env_set = if provider.codex_supported && !provider.codex_env_key.is_empty() {
        get_windows_user_env(&provider.codex_env_key)?.is_some()
    } else {
        false
    };

    Ok(ProviderStatus {
        provider_id: provider.id,
        claude_path: claude_path.to_string_lossy().into_owned(),
        claude_configured,
        codex_config_path: codex_path.to_string_lossy().into_owned(),
        codex_provider_present,
        codex_env_key: provider.codex_env_key,
        codex_env_set,
        cursor_instructions: provider.cursor_instructions,
    })
}

#[tauri::command]
fn save_provider_key(
    provider_id: String,
    api_key: String,
    base_url: Option<String>,
    write_claude: bool,
    write_codex: bool,
    activate_codex: bool,
) -> Result<String, String> {
    let key = api_key.trim();
    if key.is_empty() {
        return Err("API key is empty".into());
    }
    if !(write_claude || write_codex) {
        return Err("Select at least one write target (Claude Code and/or Codex)".into());
    }

    let provider = find_provider(&provider_id)?;
    let base = base_url
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| provider.default_base_url.clone());

    let mut parts: Vec<String> = Vec::new();

    if write_claude {
        if !provider.claude_supported {
            return Err(format!(
                "{} cannot auto-write Claude Code config — uncheck Claude or pick another provider",
                provider.label
            ));
        }
        let path = apply_claude_provider(&provider, key, &base)?;
        parts.push(format!("Claude Code: merged env into {path}"));
    }

    if write_codex {
        if !provider.codex_supported {
            return Err(format!(
                "{} cannot auto-write Codex config — uncheck Codex or pick another provider",
                provider.label
            ));
        }
        let path = apply_codex_provider(&provider, key, &base, activate_codex)?;
        parts.push(format!("Codex: {path}"));
    }

    parts.push(
        "Cursor: not written (use Settings → Models). Keys stay on this machine only.".into(),
    );
    Ok(parts.join("\n"))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            repo_info,
            load_catalog,
            read_inventory_file,
            read_repo_file,
            default_skill_dest,
            install_skill_folder,
            install_skill_folders,
            mount_habitpack_bundle,
            tool_targets,
            install_habitpack_agent,
            skills_dir_for_tool,
            list_providers,
            provider_status,
            save_provider_key
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
