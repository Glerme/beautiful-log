# CLAUDE.md — Beautiful Log

## Project Overview

A log viewer app that displays logs in a beautiful, easy-to-read format. Runs as a desktop app (Tauri) with a web interface. Supports real-time log streaming from remote servers (SSH) and local files.

## Stack

- **Framework**: Tauri (Rust backend + WebView frontend)
- **Frontend**: React + TypeScript
- **Styling**: Tailwind CSS
- **Targets**: Linux, Windows, macOS

## Key Documents

- `REQUIREMENTS.md` — what the app does and does not do
- `DESIGN.md` — stack, schema, technical decisions
- `TASK.md` — ordered task list (follow exactly, stop at each checkpoint)

## Rules

- Follow `TASK.md` in order. Stop and wait for approval after each task.
- Do not add features not in `REQUIREMENTS.md`.
- Do not change the stack defined in `DESIGN.md`.
- Log parsing must be agnostic — support logs from different sources.
- Logs containing JSON-like content must be displayed as formatted JSON.

## Architecture Notes

- Two run modes: Desktop (Tauri GUI) and CLI (terminal command).
- Both modes share the same log parser.
- Wrapper mode: user types a shell command (e.g. `npm run dev`) in the GUI input. Tauri spawns it as a child process and streams stdout+stderr as log events.
- Desktop mode renders logs inside the Tauri WebView.
- Target log sources: React Native, Next.js, React, and similar terminal-based tools.
- Log viewer must support filtering by level, source, and message.
- JSON content embedded in log lines must be pretty-printed and syntax-highlighted.

## Out of Scope (for now)

- SSH / remote server connections
- Log export
- Sharing / collaboration

## Workflow

1. Read `TASK.md` before starting any work.
2. Implement one task at a time.
3. Stop and wait for user approval before proceeding to the next task.
