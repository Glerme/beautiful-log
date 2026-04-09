<div align="center">
  <img src="public/logo.svg" width="96" height="96" alt="Beautiful Log logo" />
  <h1>Beautiful Log</h1>
  <p>A beautiful, real-time log viewer for developers.</p>
</div>

---

Beautiful Log is a desktop app and CLI wrapper that captures stdout/stderr from your terminal commands and displays them in a clean, filterable, syntax-highlighted interface. Built with Tauri, React, and TypeScript.

## Features

- **Wrapper mode** — run any command and stream its output live into the viewer
- **Filter logs** by level, source, or message content
- **JSON pretty-printing** — embedded JSON in log lines is automatically formatted and syntax-highlighted
- **Parser-agnostic** — works with React Native, Next.js, React, and any standard terminal output
- **Cross-platform** — Linux, Windows, macOS

## Usage

### Desktop app

Open the app, type a command in the input field (e.g. `npm run dev`), and press Run. Logs stream in real time.

### CLI wrapper

```bash
beautiful-log run -- npm run dev
beautiful-log run -- npx next dev
```

## Stack

| Layer    | Tech                        |
|----------|-----------------------------|
| Desktop  | Tauri                       |
| Frontend | React + TypeScript          |
| Styling  | Tailwind CSS                |
| Build    | Vite                        |

## Development

**Prerequisites:** Node.js, Rust, and the [Tauri prerequisites](https://tauri.app/start/prerequisites/) for your OS.

```bash
# Install dependencies
npm install

# Run in development mode
npm run tauri dev

# Build for production
npm run tauri build
```

## License

MIT
