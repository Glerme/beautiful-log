# Beautiful Log - Requirements

## 1. Introduction

A beautiful log is a log that is easy to read and understand. It is a log that is easy to search and filter. It is a log that is easy to share and collaborate on. I want to be able to run in my terminal and see the logs in a beautiful and easy to read format. I also want to be able to share the logs with my team and collaborate on them.

## 2. Features

- User can run the app in two modes:
  - **Desktop (Tauri)**: opens a GUI window with the log viewer.
  - **CLI / wrapper**: launches a command and captures its stdout/stderr in real time.
    - Example: `beautiful-log run -- npm run dev`
    - Example: `beautiful-log run -- npx next dev`
- User can filter the logs by level, source, and message.
- Logs containing JSON-like content are displayed as formatted, syntax-highlighted JSON.
- The parser is agnostic — it handles logs from standard terminal output of common tools such as React Native, Next.js, React, and similar.

## 3. Out of Scope (for now)

- Sharing logs with a team
- SSH / remote server connections

## 4. Export

- User can export the current log session to a JSON file.
- The exported file contains all log entries in the order they were received.
- Each entry includes: timestamp, level, source, and message fields.
