//! Local user-added assets (skills / constraints) stored outside the git tree.
//! Lives under the OS app-data directory for `io.habitpack.desktop`.

use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;
use std::time::{SystemTime, UNIX_EPOCH};

use crate::{copy_dir_recursive, expand_user_path};

const APP_ID: &str = "io.habitpack.desktop";
const INDEX_FILE: &str = "index.json";
const ASSETS_DIR: &str = "assets";

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UserLibrary {
    pub schema_version: u32,
    pub assets: Vec<UserAsset>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UserAsset {
    pub id: String,
    #[serde(rename = "type")]
    pub asset_type: String,
    pub name: String,
    pub path: String,
    #[serde(default = "default_path_root")]
    pub path_root: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub license: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub source_repo: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub summary: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub when_to_use: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub how_to_use: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub tips: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub docs_path: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub notes: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub stages: Option<Vec<String>>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub functions: Option<Vec<String>>,
    #[serde(default = "default_origin")]
    pub origin: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub imported_from: Option<String>,
}

fn default_path_root() -> String {
    "user".into()
}

fn default_origin() -> String {
    "user".into()
}

fn empty_library() -> UserLibrary {
    UserLibrary {
        schema_version: 1,
        assets: Vec::new(),
    }
}

pub fn user_library_root() -> Result<PathBuf, String> {
    if let Ok(override_path) = std::env::var("HABITPACK_USER_LIBRARY") {
        let trimmed = override_path.trim();
        if !trimmed.is_empty() {
            return Ok(PathBuf::from(trimmed));
        }
    }
    let base = if let Some(local) = std::env::var_os("LOCALAPPDATA") {
        PathBuf::from(local)
    } else if let Some(home) = std::env::var_os("HOME") {
        let home = PathBuf::from(home);
        if cfg!(target_os = "macos") {
            home.join("Library").join("Application Support")
        } else {
            home.join(".local").join("share")
        }
    } else if let Some(profile) = std::env::var_os("USERPROFILE") {
        PathBuf::from(profile).join("AppData").join("Local")
    } else {
        return Err("Could not resolve an app-data directory".into());
    };
    Ok(base.join(APP_ID).join("user-library"))
}

fn index_path(root: &Path) -> PathBuf {
    root.join(INDEX_FILE)
}

fn ensure_library_dirs(root: &Path) -> Result<(), String> {
    fs::create_dir_all(root.join(ASSETS_DIR))
        .map_err(|e| format!("mkdir {}: {e}", root.display()))?;
    Ok(())
}

pub fn load_library() -> Result<UserLibrary, String> {
    let root = user_library_root()?;
    ensure_library_dirs(&root)?;
    let path = index_path(&root);
    if !path.is_file() {
        let lib = empty_library();
        save_library(&lib)?;
        return Ok(lib);
    }
    let raw = fs::read_to_string(&path).map_err(|e| format!("read {}: {e}", path.display()))?;
    serde_json::from_str(&raw).map_err(|e| format!("parse {}: {e}", path.display()))
}

fn save_library(lib: &UserLibrary) -> Result<(), String> {
    let root = user_library_root()?;
    ensure_library_dirs(&root)?;
    let path = index_path(&root);
    let raw = serde_json::to_string_pretty(lib).map_err(|e| e.to_string())?;
    fs::write(&path, raw).map_err(|e| format!("write {}: {e}", path.display()))
}

pub fn resolve_under_user_library(relative_path: &str) -> Result<PathBuf, String> {
    let root = user_library_root()?;
    let trimmed = relative_path.trim().trim_end_matches(['/', '\\']);
    if trimmed.is_empty() {
        return Err("relative_path is empty".into());
    }
    let joined = root.join(trimmed);
    let canonical = joined
        .canonicalize()
        .map_err(|e| format!("resolve {}: {e}", joined.display()))?;
    let base = root
        .canonicalize()
        .map_err(|e| format!("resolve base {}: {e}", root.display()))?;
    if !canonical.starts_with(&base) {
        return Err(format!("Path escapes {}", root.display()));
    }
    Ok(canonical)
}

fn slugify(input: &str) -> String {
    let mut out = String::new();
    let mut prev_dash = false;
    for c in input.chars() {
        if c.is_ascii_alphanumeric() {
            out.push(c.to_ascii_lowercase());
            prev_dash = false;
        } else if !prev_dash && !out.is_empty() {
            out.push('-');
            prev_dash = true;
        }
    }
    let trimmed = out.trim_matches('-').to_string();
    if trimmed.is_empty() {
        "asset".into()
    } else {
        trimmed.chars().take(48).collect()
    }
}

fn unique_id(lib: &UserLibrary, asset_type: &str, name: &str) -> String {
    let base = format!("user.{}.{}", asset_type, slugify(name));
    if !lib.assets.iter().any(|a| a.id == base) {
        return base;
    }
    let stamp = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs() % 100_000)
        .unwrap_or(0);
    let mut n = 2u32;
    loop {
        let candidate = format!("{base}-{stamp}-{n}");
        if !lib.assets.iter().any(|a| a.id == candidate) {
            return candidate;
        }
        n += 1;
    }
}

fn parse_skill_frontmatter(text: &str) -> (Option<String>, Option<String>) {
    let trimmed = text.trim_start();
    if !trimmed.starts_with("---") {
        return (None, None);
    }
    let rest = &trimmed[3..];
    let end = match rest.find("\n---") {
        Some(i) => i,
        None => return (None, None),
    };
    let yaml = &rest[..end];
    let mut name = None;
    let mut description = None;
    for line in yaml.lines() {
        let line = line.trim();
        if let Some(v) = line.strip_prefix("name:") {
            let v = v.trim().trim_matches('"').trim_matches('\'').to_string();
            if !v.is_empty() {
                name = Some(v);
            }
        } else if let Some(v) = line.strip_prefix("description:") {
            let v = v.trim().trim_matches('"').trim_matches('\'').to_string();
            if !v.is_empty() {
                description = Some(v);
            }
        }
    }
    (name, description)
}

fn first_paragraph_summary(text: &str) -> Option<String> {
    let body = if let Some(rest) = text.trim_start().strip_prefix("---") {
        rest.find("\n---")
            .map(|i| rest[i + 4..].trim())
            .unwrap_or(text)
    } else {
        text
    };
    for line in body.lines() {
        let line = line.trim();
        if line.is_empty() || line.starts_with('#') {
            continue;
        }
        let summary: String = line.chars().take(220).collect();
        if !summary.is_empty() {
            return Some(summary);
        }
    }
    None
}

struct DetectedImport {
    asset_type: String,
    name: String,
    summary: Option<String>,
    source_dir: PathBuf,
    primary_doc: Option<String>,
}

fn detect_skill_dir(dir: &Path) -> Option<DetectedImport> {
    let skill = dir.join("SKILL.md");
    if !skill.is_file() {
        return None;
    }
    let text = fs::read_to_string(&skill).ok()?;
    let (fm_name, fm_desc) = parse_skill_frontmatter(&text);
    let folder_name = dir
        .file_name()
        .and_then(|s| s.to_str())
        .unwrap_or("skill")
        .to_string();
    Some(DetectedImport {
        asset_type: "skill".into(),
        name: fm_name.unwrap_or(folder_name),
        summary: fm_desc.or_else(|| first_paragraph_summary(&text)),
        source_dir: dir.to_path_buf(),
        primary_doc: Some("SKILL.md".into()),
    })
}

fn detect_constraint_dir(dir: &Path) -> Option<DetectedImport> {
    let mut md_files: Vec<String> = Vec::new();
    let entries = fs::read_dir(dir).ok()?;
    for entry in entries.flatten() {
        let path = entry.path();
        if path.is_file() {
            if let Some(name) = path.file_name().and_then(|s| s.to_str()) {
                if name.to_ascii_lowercase().ends_with(".md") {
                    md_files.push(name.to_string());
                }
            }
        }
    }
    if md_files.is_empty() {
        return None;
    }
    md_files.sort();
    let primary = md_files
        .iter()
        .find(|n| {
            let lower = n.to_ascii_lowercase();
            lower == "readme.md" || lower == "agents.md" || lower == "rules.md"
        })
        .cloned()
        .unwrap_or_else(|| md_files[0].clone());
    let text = fs::read_to_string(dir.join(&primary)).ok();
    let folder_name = dir
        .file_name()
        .and_then(|s| s.to_str())
        .unwrap_or("constraint")
        .to_string();
    let summary = text.as_deref().and_then(first_paragraph_summary);
    Some(DetectedImport {
        asset_type: "constraint".into(),
        name: folder_name,
        summary,
        source_dir: dir.to_path_buf(),
        primary_doc: Some(primary),
    })
}

fn detect_imports_from_path(path: &Path) -> Result<Vec<DetectedImport>, String> {
    let canon = path
        .canonicalize()
        .map_err(|e| format!("resolve {}: {e}", path.display()))?;

    if canon.is_file() {
        let name = canon
            .file_name()
            .and_then(|s| s.to_str())
            .ok_or_else(|| "Missing file name".to_string())?
            .to_string();
        if !name.to_ascii_lowercase().ends_with(".md") {
            return Err("Only markdown files can be imported as a constraint".into());
        }
        // Stage a one-file folder in a temp area under the library for copy uniformity.
        let staging = user_library_root()?.join("_staging_file");
        if staging.exists() {
            let _ = fs::remove_dir_all(&staging);
        }
        fs::create_dir_all(&staging).map_err(|e| format!("mkdir staging: {e}"))?;
        let dest_file = staging.join(&name);
        fs::copy(&canon, &dest_file)
            .map_err(|e| format!("copy {}: {e}", canon.display()))?;
        let text = fs::read_to_string(&dest_file).unwrap_or_default();
        let stem = Path::new(&name)
            .file_stem()
            .and_then(|s| s.to_str())
            .unwrap_or("constraint")
            .to_string();
        return Ok(vec![DetectedImport {
            asset_type: "constraint".into(),
            name: stem,
            summary: first_paragraph_summary(&text),
            source_dir: staging,
            primary_doc: Some(name),
        }]);
    }

    if !canon.is_dir() {
        return Err(format!("Not a file or directory: {}", canon.display()));
    }

    if let Some(skill) = detect_skill_dir(&canon) {
        return Ok(vec![skill]);
    }

    let mut skills = Vec::new();
    if let Ok(entries) = fs::read_dir(&canon) {
        for entry in entries.flatten() {
            let child = entry.path();
            if child.is_dir() {
                if let Some(skill) = detect_skill_dir(&child) {
                    skills.push(skill);
                }
            }
        }
    }
    if !skills.is_empty() {
        skills.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));
        return Ok(skills);
    }

    if let Some(constraint) = detect_constraint_dir(&canon) {
        return Ok(vec![constraint]);
    }

    Err(
        "No SKILL.md (skill) or markdown files (constraint) found in that folder".into(),
    )
}

fn commit_detected(
    lib: &mut UserLibrary,
    detected: DetectedImport,
    imported_from: &str,
    source_repo: Option<String>,
) -> Result<UserAsset, String> {
    let root = user_library_root()?;
    let id = unique_id(lib, &detected.asset_type, &detected.name);
    let rel_dir = format!("{ASSETS_DIR}/{id}");
    let dest = root.join(&rel_dir);
    if dest.exists() {
        fs::remove_dir_all(&dest).map_err(|e| format!("remove {}: {e}", dest.display()))?;
    }
    copy_dir_recursive(&detected.source_dir, &dest)?;

    let docs_path = detected
        .primary_doc
        .as_ref()
        .map(|doc| format!("{rel_dir}/{}", doc.replace('\\', "/")));

    let how = match detected.asset_type.as_str() {
        "skill" => Some(
            "Install from Resources into your tool’s skills folder (same as inventory skills)."
                .into(),
        ),
        _ => Some(
            "Copy into a project or rules folder from Resources. This is not Habitpack core."
                .into(),
        ),
    };

    let asset = UserAsset {
        id: id.clone(),
        asset_type: detected.asset_type,
        name: detected.name,
        path: rel_dir,
        path_root: "user".into(),
        license: Some("unknown".into()),
        source_repo,
        summary: detected.summary.clone(),
        when_to_use: None,
        how_to_use: how,
        tips: Some(
            "User-added — stored only on this machine, not in inventory/catalog.json.".into(),
        ),
        docs_path,
        notes: detected.summary,
        stages: None,
        functions: None,
        origin: "user".into(),
        imported_from: Some(imported_from.to_string()),
    };
    lib.assets.push(asset.clone());
    Ok(asset)
}

fn cleanup_staging() {
    if let Ok(root) = user_library_root() {
        let staging = root.join("_staging_file");
        let _ = fs::remove_dir_all(staging);
        let clone_staging = root.join("_staging_clone");
        let _ = fs::remove_dir_all(clone_staging);
    }
}

pub fn import_from_folder(source_path: String) -> Result<Vec<UserAsset>, String> {
    let path = PathBuf::from(source_path.trim());
    if path.as_os_str().is_empty() {
        return Err("Source path is empty".into());
    }
    let detected = detect_imports_from_path(&path)?;
    let mut lib = load_library()?;
    let from = path.to_string_lossy().into_owned();
    let mut imported = Vec::new();
    for item in detected {
        imported.push(commit_detected(&mut lib, item, &from, None)?);
    }
    save_library(&lib)?;
    cleanup_staging();
    Ok(imported)
}

fn validate_git_url(url: &str) -> Result<(), String> {
    let u = url.trim();
    if u.is_empty() {
        return Err("URL is empty".into());
    }
    let ok = u.starts_with("https://")
        || u.starts_with("http://")
        || u.starts_with("git@")
        || u.starts_with("ssh://");
    if !ok {
        return Err("URL must be http(s), git@, or ssh://".into());
    }
    Ok(())
}

pub fn import_from_url(url: String) -> Result<Vec<UserAsset>, String> {
    let url = url.trim().to_string();
    validate_git_url(&url)?;

    let root = user_library_root()?;
    ensure_library_dirs(&root)?;
    let staging = root.join("_staging_clone");
    if staging.exists() {
        fs::remove_dir_all(&staging)
            .map_err(|e| format!("remove staging clone: {e}"))?;
    }
    fs::create_dir_all(&staging).map_err(|e| format!("mkdir staging clone: {e}"))?;
    let dest = staging.join("repo");

    let status = Command::new("git")
        .args([
            "clone",
            "--depth",
            "1",
            "--single-branch",
            &url,
            &dest.to_string_lossy(),
        ])
        .status()
        .map_err(|e| {
            format!("Failed to run git (is git on PATH?): {e}")
        })?;
    if !status.success() {
        cleanup_staging();
        return Err(format!(
            "git clone failed for {url} (exit {:?})",
            status.code()
        ));
    }

    let detected = match detect_imports_from_path(&dest) {
        Ok(d) => d,
        Err(e) => {
            cleanup_staging();
            return Err(e);
        }
    };

    let source_repo = if url.starts_with("http") {
        Some(url.trim_end_matches(".git").to_string())
    } else {
        Some(url.clone())
    };

    let mut lib = load_library()?;
    let mut imported = Vec::new();
    for item in detected {
        imported.push(commit_detected(
            &mut lib,
            item,
            &url,
            source_repo.clone(),
        )?);
    }
    save_library(&lib)?;
    cleanup_staging();
    Ok(imported)
}

pub fn remove_asset(asset_id: String) -> Result<String, String> {
    let id = asset_id.trim();
    if id.is_empty() {
        return Err("asset_id is empty".into());
    }
    let mut lib = load_library()?;
    let Some(pos) = lib.assets.iter().position(|a| a.id == id) else {
        return Err(format!("User asset not found: {id}"));
    };
    let removed = lib.assets.remove(pos);
    let root = user_library_root()?;
    let dir = root.join(&removed.path);
    if dir.is_dir() {
        fs::remove_dir_all(&dir).map_err(|e| format!("remove {}: {e}", dir.display()))?;
    }
    save_library(&lib)?;
    Ok(format!("Removed {id}"))
}

pub fn install_skill(
    asset_id: String,
    destination_dir: String,
    overwrite: bool,
) -> Result<String, String> {
    let lib = load_library()?;
    let asset = lib
        .assets
        .iter()
        .find(|a| a.id == asset_id.trim())
        .ok_or_else(|| format!("User asset not found: {asset_id}"))?;
    if asset.asset_type != "skill" {
        return Err("Only user skills can use skill install".into());
    }
    let root = user_library_root()?;
    let src = root.join(&asset.path);
    if !src.is_dir() {
        return Err(format!("Missing skill folder: {}", src.display()));
    }
    let name = src
        .file_name()
        .ok_or_else(|| "Missing skill folder name".to_string())?;
    // Prefer a human folder name from the skill id slug / asset name
    let folder_name = slugify(&asset.name);
    let dest_parent = expand_user_path(&destination_dir)?;
    let dst = dest_parent.join(if folder_name.is_empty() {
        name.to_string_lossy().into_owned()
    } else {
        folder_name
    });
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
    copy_dir_recursive(&src, &dst)?;
    Ok(dst.to_string_lossy().into_owned())
}

pub fn install_constraint_copy(
    asset_id: String,
    destination_dir: String,
    overwrite: bool,
) -> Result<String, String> {
    let lib = load_library()?;
    let asset = lib
        .assets
        .iter()
        .find(|a| a.id == asset_id.trim())
        .ok_or_else(|| format!("User asset not found: {asset_id}"))?;
    if asset.asset_type != "constraint" {
        return Err("Only user constraints can use constraint copy install".into());
    }
    let root = user_library_root()?;
    let src = root.join(&asset.path);
    if !src.is_dir() {
        return Err(format!("Missing constraint folder: {}", src.display()));
    }
    let dest_parent = expand_user_path(&destination_dir)?;
    fs::create_dir_all(&dest_parent)
        .map_err(|e| format!("mkdir {}: {e}", dest_parent.display()))?;

    let mut written = Vec::new();
    for entry in fs::read_dir(&src).map_err(|e| format!("read_dir {}: {e}", src.display()))? {
        let entry = entry.map_err(|e| e.to_string())?;
        let from = entry.path();
        if !from.is_file() {
            continue;
        }
        let name = entry.file_name();
        let to = dest_parent.join(&name);
        if to.exists() && !overwrite {
            return Err(format!(
                "Destination already exists: {} (enable overwrite)",
                to.display()
            ));
        }
        fs::copy(&from, &to)
            .map_err(|e| format!("copy {} -> {}: {e}", from.display(), to.display()))?;
        written.push(to.to_string_lossy().into_owned());
    }
    if written.is_empty() {
        return Err("No files to copy in this constraint".into());
    }
    Ok(written.join("\n"))
}

#[tauri::command]
pub fn load_user_library() -> Result<String, String> {
    let lib = load_library()?;
    serde_json::to_string(&lib).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn import_user_folder(source_path: String) -> Result<String, String> {
    let imported = import_from_folder(source_path)?;
    serde_json::to_string(&imported).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn import_user_url(url: String) -> Result<String, String> {
    let imported = import_from_url(url)?;
    serde_json::to_string(&imported).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn remove_user_asset(asset_id: String) -> Result<String, String> {
    remove_asset(asset_id)
}

#[tauri::command]
pub fn read_user_library_file(relative_path: String) -> Result<String, String> {
    let canonical = resolve_under_user_library(&relative_path)?;
    if !canonical.is_file() {
        return Err(format!("Not a file: {}", canonical.display()));
    }
    fs::read_to_string(&canonical).map_err(|e| format!("read {}: {e}", canonical.display()))
}

#[tauri::command]
pub fn install_user_skill(
    asset_id: String,
    destination_dir: String,
    overwrite: Option<bool>,
) -> Result<String, String> {
    install_skill(asset_id, destination_dir, overwrite.unwrap_or(false))
}

#[tauri::command]
pub fn install_user_constraint(
    asset_id: String,
    destination_dir: String,
    overwrite: Option<bool>,
) -> Result<String, String> {
    install_constraint_copy(asset_id, destination_dir, overwrite.unwrap_or(false))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn slugify_basic() {
        assert_eq!(slugify("Hello World"), "hello-world");
        assert_eq!(slugify("  "), "asset");
    }

    #[test]
    fn detect_skill_in_inventory_sample() {
        let manifest = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
        let skill = manifest
            .join("../..")
            .join("inventory")
            .join("skills")
            .join("find-skills");
        let found = detect_imports_from_path(&skill).expect("detect skill");
        assert_eq!(found.len(), 1);
        assert_eq!(found[0].asset_type, "skill");
        assert!(found[0].name.to_lowercase().contains("find"));
    }

    #[test]
    fn import_and_remove_skill_roundtrip() {
        let tmp = std::env::temp_dir().join(format!(
            "habitpack-user-lib-test-{}",
            SystemTime::now()
                .duration_since(UNIX_EPOCH)
                .map(|d| d.as_millis())
                .unwrap_or(0)
        ));
        let _ = fs::remove_dir_all(&tmp);
        fs::create_dir_all(&tmp).expect("tmpdir");
        // Rust 2024: set_var/remove_var are unsafe (process-global).
        unsafe {
            std::env::set_var("HABITPACK_USER_LIBRARY", &tmp);
        }

        let manifest = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
        let skill = manifest
            .join("../..")
            .join("inventory")
            .join("skills")
            .join("find-skills");
        let imported = import_from_folder(skill.to_string_lossy().into_owned())
            .expect("import");
        assert_eq!(imported.len(), 1);
        assert_eq!(imported[0].path_root, "user");
        assert_eq!(imported[0].origin, "user");

        let lib = load_library().expect("load");
        assert_eq!(lib.assets.len(), 1);
        let id = lib.assets[0].id.clone();
        let skill_md = resolve_under_user_library(&format!("assets/{id}/SKILL.md"))
            .expect("resolve");
        assert!(skill_md.is_file());

        remove_asset(id).expect("remove");
        let lib2 = load_library().expect("load after remove");
        assert!(lib2.assets.is_empty());

        unsafe {
            std::env::remove_var("HABITPACK_USER_LIBRARY");
        }
        let _ = fs::remove_dir_all(&tmp);
    }
}
