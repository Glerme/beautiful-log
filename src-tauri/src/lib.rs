use std::sync::{Arc, Mutex};
use std::io::{BufRead, BufReader};
use portable_pty::{CommandBuilder, PtySize, native_pty_system};
use tauri::Emitter;

// ── State ──────────────────────────────────────────────────────────────────

/// Holds a sender that, when dropped or sent to, signals the reader thread to stop.
struct ConnectionHandle(Arc<Mutex<Option<StopHandle>>>);

struct StopHandle {
    /// Dropping the master closes the PTY → reader gets EOF
    _master: Box<dyn portable_pty::MasterPty + Send>,
    /// Killing the child process
    child: Box<dyn portable_pty::Child + Send + Sync>,
}

// ── Helpers ────────────────────────────────────────────────────────────────

fn stop_existing(state: &tauri::State<'_, ConnectionHandle>) {
    let mut guard = state.0.lock().unwrap();
    if let Some(mut h) = guard.take() {
        let _ = h.child.kill();
    }
}

// ── Commands ───────────────────────────────────────────────────────────────

#[tauri::command]
fn run_command(
    command: String,
    cwd: Option<String>,
    window: tauri::WebviewWindow,
    state: tauri::State<'_, ConnectionHandle>,
) -> Result<(), String> {
    stop_existing(&state);

    let pty_system = native_pty_system();

    let pair = pty_system
        .openpty(PtySize {
            rows: 50,
            cols: 220,
            pixel_width: 0,
            pixel_height: 0,
        })
        .map_err(|e| format!("Failed to open PTY: {e}"))?;

    // Use /bin/sh so shebang scripts (yarn, pnpm, etc.) execute correctly.
    // Explicitly forward the parent's environment so that PATH-managed tools
    // from nvm / volta / pnpm are available.
    let mut cmd = CommandBuilder::new("/bin/sh");
    cmd.arg("-c");
    cmd.arg(&command);
    for (key, value) in std::env::vars() {
        cmd.env(&key, &value);
    }
    if let Some(dir) = &cwd {
        cmd.cwd(dir);
    }

    let child = pair
        .slave
        .spawn_command(cmd)
        .map_err(|e| format!("Failed to spawn command: {e}"))?;

    // Drop slave after spawning so EOF propagates when child exits
    drop(pair.slave);

    let reader = pair
        .master
        .try_clone_reader()
        .map_err(|e| format!("Failed to clone PTY reader: {e}"))?;

    // Store master + child for cleanup
    *state.0.lock().unwrap() = Some(StopHandle {
        _master: pair.master,
        child,
    });

    let window_clone = window.clone();

    // Read from PTY in a background thread (portable-pty reader is sync)
    std::thread::spawn(move || {
        let buf_reader = BufReader::new(reader);
        for line in buf_reader.lines() {
            match line {
                Ok(l) if !l.trim().is_empty() => {
                    let _ = window_clone.emit("log-line", &l);
                }
                Ok(_) => {}
                Err(_) => break,
            }
        }
        let _ = window_clone.emit("log-disconnected", serde_json::Value::Null);
    });

    Ok(())
}

#[tauri::command]
fn disconnect(state: tauri::State<'_, ConnectionHandle>) {
    stop_existing(&state);
}

#[tauri::command]
fn save_json(path: String, content: String) -> Result<(), String> {
    std::fs::write(&path, content).map_err(|e| format!("Failed to write file: {e}"))
}

// ── App entry ──────────────────────────────────────────────────────────────

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .manage(ConnectionHandle(Arc::new(Mutex::new(None))))
        .invoke_handler(tauri::generate_handler![run_command, disconnect, save_json])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
