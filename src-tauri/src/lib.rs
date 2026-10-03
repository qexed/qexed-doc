use std::{
    env,
    process::Command,
    sync::{
        atomic::{AtomicBool, Ordering},
        Arc,
    },
    time::{SystemTime, UNIX_EPOCH},
};

use futures_util::StreamExt;
use tauri::{AppHandle, Emitter, Manager};
use tokio::{fs::{self, File}, io::AsyncWriteExt};

const RUSTUP_INSTALLER_URL: &str =
    "https://static.rust-lang.org/rustup/dist/x86_64-pc-windows-msvc/rustup-init.exe";
const GIT_INSTALLER_URL: &str = "https://github.com/git-for-windows/git/releases/download/v2.51.0.windows.1/Git-2.51.0-64-bit.exe";

#[derive(Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
struct InstallProgress {
    received: u64,
    total: Option<u64>,
}

fn stop_previous_installer(file_name: &str) {
    let _ = Command::new("taskkill")
        .args(["/F", "/IM", file_name, "/T"])
        .output();
}

struct InstallerState {
    running: AtomicBool,
    progress: std::sync::Mutex<InstallProgress>,
}

#[tauri::command]
fn rust_install_running(state: tauri::State<'_, Arc<InstallerState>>) -> bool {
    state.running.load(Ordering::SeqCst)
}

#[tauri::command]
fn rust_install_progress(state: tauri::State<'_, Arc<InstallerState>>) -> Option<InstallProgress> {
    if !state.running.load(Ordering::SeqCst) {
        return None;
    }
    Some(state.progress.lock().unwrap().clone())
}

fn rustup_is_installed() -> bool {
    Command::new("rustup")
        .arg("--version")
        .output()
        .map(|output| output.status.success())
        .unwrap_or(false)
}

fn app_is_installed_inner(app: &str) -> Result<bool, String> {
    let command = match app {
        "rust" => "rustup",
        "git" => "git",
        _ => return Err(format!("unsupported app: {app}")),
    };
    Ok(Command::new(command)
        .arg("--version")
        .output()
        .map(|output| output.status.success())
        .unwrap_or(false))
}

#[tauri::command]
fn rust_is_installed() -> bool {
    rustup_is_installed()
}

#[tauri::command]
fn app_is_installed(app: String) -> Result<bool, String> {
    app_is_installed_inner(&app)
}

#[tauri::command]
async fn install_git(
    app: AppHandle,
    state: tauri::State<'_, Arc<InstallerState>>,
    force: Option<bool>,
) -> Result<(), String> {
    install_app(app, state, "git", force).await
}

#[tauri::command]
async fn install_rust(
    app: AppHandle,
    state: tauri::State<'_, Arc<InstallerState>>,
    force: Option<bool>,
) -> Result<(), String> {
    install_app(app, state, "rust", force).await
}

async fn install_app(
    app: AppHandle,
    state: tauri::State<'_, Arc<InstallerState>>,
    app_name: &str,
    force: Option<bool>,
) -> Result<(), String> {
    if state
        .running
        .compare_exchange(false, true, Ordering::SeqCst, Ordering::SeqCst)
        .is_err()
    {
        return Err("already-running".to_string());
    }

    let result = install_app_inner(app, app_name, force).await;
    state.running.store(false, Ordering::SeqCst);
    result
}

async fn install_app_inner(
    app: AppHandle,
    app_name: &str,
    force: Option<bool>,
) -> Result<(), String> {
    let (url, file_name, installed) = match app_name {
        "rust" => (RUSTUP_INSTALLER_URL, "rustup-init.exe", rustup_is_installed()),
        "git" => (GIT_INSTALLER_URL, "Git-Setup.exe", app_is_installed_inner("git").unwrap_or(false)),
        _ => return Err(format!("unsupported app: {app_name}")),
    };
    if !force.unwrap_or(false) && installed {
        return Err("already-installed".to_string());
    }

    stop_previous_installer(file_name);
    let stamp = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_err(|error| error.to_string())?
        .as_millis();
    let installer_dir = env::temp_dir().join(format!("qexed-rustup-{stamp}"));
    fs::create_dir_all(&installer_dir)
        .await
        .map_err(|error| error.to_string())?;
    let installer_path = installer_dir.join(file_name);
    let response = reqwest::Client::builder()
        .build()
        .map_err(|error| error.to_string())?
        .get(url)
        .send()
        .await
        .map_err(|error| error.to_string())?;

    if !response.status().is_success() {
        return Err(format!("HTTP {}", response.status()));
    }

    let total = response.content_length();
    let mut stream = response.bytes_stream();
    let mut file = File::create(&installer_path)
        .await
        .map_err(|error| error.to_string())?;
    let mut received = 0u64;

    while let Some(chunk) = stream.next().await {
        let chunk = chunk.map_err(|error| error.to_string())?;
        file.write_all(&chunk)
            .await
            .map_err(|error| error.to_string())?;
        received += chunk.len() as u64;
        let progress = InstallProgress { received, total };
        if let Some(state) = app.try_state::<Arc<InstallerState>>() {
            *state.progress.lock().unwrap() = progress.clone();
        }
        let _ = app.emit("rust-install-progress", progress);
    }

    file.flush().await.map_err(|error| error.to_string())?;
    drop(file);
    let command = format!(
        "{path} & echo. & echo Rust installer exit code: %ERRORLEVEL% & timeout /t 5 >nul",
        path = installer_path.display()
    );
    let status = Command::new("cmd")
        .args(["/C", "start", "", "cmd", "/K", &command])
        .status()
        .map_err(|error| error.to_string())?;
    if !status.success() {
        return Err(format!("无法打开安装程序窗口，退出码 {}", status.code().unwrap_or(-1)));
    }
    Ok(())
}

#[tauri::command]
fn client_capability() -> u32 {
    1
}


fn powershell_quote(value: &str) -> String {
    format!("'{}'", value.replace('\\', "\\\\").replace('\'', "''"))
}

#[derive(serde::Deserialize)]
struct DocCommand {
    program: String,
    args: Vec<String>,
}

#[tauri::command]
fn run_doc_commands(cwd: String, commands: Vec<DocCommand>) -> Result<(), String> {
    if commands.is_empty() {
        return Err("没有可执行的命令".to_string());
    }
    let cwd_path = std::path::Path::new(&cwd);
    if !cwd_path.is_dir() {
        return Err("运行目录不存在".to_string());
    }

    let mut script = format!("Set-Location -LiteralPath {}\n", powershell_quote(&cwd));
    for command in commands {
        let program = command.program.to_ascii_lowercase();
        if !matches!(program.as_str(), "git" | "cargo" | "rustup") {
            return Err(format!("不允许执行 {}", command.program));
        }
        if command.args.iter().any(|arg| arg.contains('\0')) {
            return Err("命令参数无效".to_string());
        }
        let args = command
            .args
            .iter()
            .map(|arg| powershell_quote(arg))
            .collect::<Vec<_>>()
            .join(" ");
        script.push_str(&format!(
            "Write-Host '>' {} {} -ForegroundColor Cyan\n& {} {}\nif ($LASTEXITCODE -ne 0) {{ exit $LASTEXITCODE }}\n",
            command.program,
            args,
            powershell_quote(&command.program),
            args
        ));
    }
    script.push_str("Write-Host '命令执行完成' -ForegroundColor Green\n");

    Command::new("powershell")
        .args(["-NoProfile", "-NoExit", "-Command", &script])
        .spawn()
        .map_err(|error| error.to_string())?;
    Ok(())
}


#[derive(Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
struct RunningQexed {
    path: String,
    pid: u32,
    plugins_path: String,
    config_path: String,
    files: Vec<String>,
    supported: bool,
    hash: Option<String>,
    version: Option<String>,
    build_date: Option<String>,
}

#[derive(serde::Deserialize)]
struct QexedDocApi {
    hash: String,
    version: String,
    #[serde(alias = "buildDate", alias = "build_date", alias = "date")]
    build_date: String,
}

#[tauri::command]
fn scan_running_qexed() -> Result<Vec<RunningQexed>, String> {
    let output = Command::new("powershell")
        .args([
            "-NoProfile",
            "-Command",
            "Get-CimInstance Win32_Process -Filter \"Name = 'qexed.exe'\" | Select-Object ProcessId, ExecutablePath, CommandLine | ConvertTo-Json -Compress",
        ])
        .output()
        .map_err(|error| error.to_string())?;
    if !output.status.success() {
        return Err(String::from_utf8_lossy(&output.stderr).trim().to_string());
    }
    let text = String::from_utf8_lossy(&output.stdout).trim().to_string();
    if text.is_empty() || text == "null" {
        return Ok(Vec::new());
    }
    let processes: Vec<serde_json::Value> = if text.starts_with('[') {
        serde_json::from_str(&text).map_err(|error| error.to_string())?
    } else {
        vec![serde_json::from_str(&text).map_err(|error| error.to_string())?]
    };

    let mut result = Vec::new();
    for process in processes {
        let Some(path) = process.get("ExecutablePath").and_then(|value| value.as_str()) else {
            continue;
        };
        let pid = process.get("ProcessId").and_then(|value| value.as_u64()).unwrap_or(0) as u32;
        let command_line = process.get("CommandLine").and_then(|value| value.as_str()).unwrap_or("");
        let plugins_path = plugins_dir(std::path::Path::new(path), command_line).display().to_string();
        let config_path = config_dir(std::path::Path::new(path), command_line);
        let files = list_config_files(&config_path);
        let info = Command::new(path).arg("--doc-api-version").output();
        let parsed = info.ok().filter(|output| output.status.success()).and_then(|output| {
            serde_json::from_slice::<QexedDocApi>(&output.stdout).ok()
        });
        result.push(match parsed {
            Some(parsed) => RunningQexed {
                path: path.to_string(),
                pid,
                plugins_path: plugins_path.clone(),
                config_path: config_path.display().to_string(),
                files: files.clone(),
                supported: true,
                hash: Some(parsed.hash),
                version: Some(parsed.version),
                build_date: Some(parsed.build_date),
            },
            None => RunningQexed {
                path: path.to_string(),
                pid,
                plugins_path: plugins_path.clone(),
                config_path: config_path.display().to_string(),
                files: files.clone(),
                supported: false,
                hash: None,
                version: None,
                build_date: None,
            },
        });
    }
    Ok(result)
}


fn command_arg(command_line: &str, name: &str) -> Option<String> {
    let needle = format!("--{name}");
    let mut parts = command_line.split_whitespace();
    while let Some(part) = parts.next() {
        if let Some(value) = part.strip_prefix(&(needle.clone() + "=")) {
            return Some(value.trim_matches('"').to_string());
        }
        if part == needle {
            return parts.next().map(|value| value.trim_matches('"').to_string());
        }
    }
    None
}


fn config_dir(executable: &std::path::Path, command_line: &str) -> std::path::PathBuf {
    let configured = command_arg(command_line, "config-path").unwrap_or_else(|| "config".to_string());
    let path = std::path::PathBuf::from(configured);
    if path.is_absolute() { path } else { executable.parent().unwrap_or(std::path::Path::new(".")).join(path) }
}

fn list_config_files(directory: &std::path::Path) -> Vec<String> {
    let mut files = Vec::new();
    let entries = match std::fs::read_dir(directory) {
        Ok(entries) => entries,
        Err(_) => return files,
    };
    for entry in entries.flatten() {
        let path = entry.path();
        if path.extension().and_then(|value| value.to_str()) == Some("toml") {
            if let Some(name) = path.file_name().and_then(|value| value.to_str()) {
                files.push(name.to_string());
            }
        }
    }
    files.sort();
    files
}

fn plugins_dir(executable: &std::path::Path, command_line: &str) -> std::path::PathBuf {
    let configured = command_arg(command_line, "plugins-path").unwrap_or_else(|| "plugins".to_string());
    let path = std::path::PathBuf::from(configured);
    if path.is_absolute() {
        path
    } else {
        executable.parent().unwrap_or(std::path::Path::new(".")).join(path)
    }
}

#[tauri::command]
fn install_plugin(directory: String, file_name: String, data: Vec<u8>) -> Result<String, String> {
    let name = std::path::Path::new(&file_name);
    if name.components().count() != 1 || !file_name.to_ascii_lowercase().ends_with(".wasm") {
        return Err("只能保存单个 .wasm 文件".to_string());
    }
    let directory = std::path::PathBuf::from(directory);
    std::fs::create_dir_all(&directory).map_err(|error| error.to_string())?;
    let destination = directory.join(name);
    std::fs::write(&destination, data).map_err(|error| error.to_string())?;
    Ok(destination.display().to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(Arc::new(InstallerState {
            running: AtomicBool::new(false),
            progress: std::sync::Mutex::new(InstallProgress {
                received: 0,
                total: None,
            }),
        }))
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            install_rust,
            rust_is_installed,
            app_is_installed,
            rust_install_running,
            rust_install_progress,
            install_git,
            client_capability,
            run_doc_commands,
            scan_running_qexed,
            install_plugin
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
