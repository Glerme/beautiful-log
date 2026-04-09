# Beautiful Log - Design

## Stack

- A Tauri App with a web interface to display the logs, using React + TypeScript.
- Use Tailwind CSS for styling.
- Build for Linux, Windows and MacOS.

## Run Modes

- **Desktop mode**: Tauri GUI app. User opens the app and connects to a local application/port to stream logs.
- **Desktop / wrapper mode**: User types a command (e.g. `npm run dev`) in the GUI. Tauri spawns it as a child process and streams its stdout+stderr into the log viewer in real time.

## Architecture

- Both modes share the same log parser and rendering logic.
- CLI mode reads stdout/stderr from a running process or a local port and formats the output in-place.
- Desktop mode displays the same formatted output inside the Tauri WebView.

## Out of Scope (for now)

- SSH / remote server connections
- Log export
- Sharing / collaboration
