import { useState } from "react";
import { open } from "@tauri-apps/plugin-dialog";
import { ConnectionStatus } from "../hooks/useLogStream";

interface Props {
  status: ConnectionStatus;
  errorMsg: string;
  onRun: (command: string, cwd?: string) => void;
  onStop: () => void;
  onClear: () => void;
}

export default function ConnectionPanel({ status, errorMsg, onRun, onStop, onClear }: Props) {
  const [command, setCommand] = useState("npm run dev");
  const [cwd, setCwd] = useState<string>("");

  const running = status === "running";
  const busy = status === "connecting";
  const disabled = running || busy;

  async function pickFolder() {
    const selected = await open({ directory: true, multiple: false });
    if (typeof selected === "string") setCwd(selected);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!command.trim()) return;
    onRun(command.trim(), cwd || undefined);
  }

  const folderName = cwd ? cwd.split("/").pop() || cwd : null;

  return (
    <div className="flex flex-col gap-1.5 px-4 py-2.5 bg-zinc-900 border-b border-zinc-800 shrink-0">
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        {/* Folder picker */}
        <button
          type="button"
          disabled={disabled}
          onClick={pickFolder}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded border border-zinc-700 bg-zinc-800 text-zinc-300 hover:bg-zinc-700 transition-colors disabled:opacity-50 shrink-0 max-w-[160px]"
          title={cwd || "Select project folder"}
        >
          <span>📁</span>
          <span className="truncate">{folderName ?? "Select folder"}</span>
        </button>

        {/* Shell prompt */}
        <span className="text-zinc-600 font-mono text-xs shrink-0">$</span>

        {/* Command input */}
        <input
          type="text"
          placeholder="npm run dev"
          value={command}
          disabled={disabled}
          onChange={(e) => setCommand(e.target.value)}
          className="flex-1 bg-zinc-800 text-zinc-100 text-xs font-mono rounded px-3 py-1.5 border border-zinc-700 focus:outline-none focus:border-zinc-500 placeholder:text-zinc-600 disabled:opacity-50"
        />

        {running ? (
          <button
            type="button"
            onClick={onStop}
            className="px-3 py-1.5 text-xs rounded bg-red-900 text-red-300 hover:bg-red-800 transition-colors shrink-0"
          >
            Stop
          </button>
        ) : (
          <button
            type="submit"
            disabled={busy || !command.trim()}
            className="px-3 py-1.5 text-xs rounded bg-cyan-900 text-cyan-300 hover:bg-cyan-800 transition-colors disabled:opacity-50 shrink-0"
          >
            {busy ? "Starting…" : "Run"}
          </button>
        )}

        {/* Status dot */}
        <span className={`w-2 h-2 rounded-full shrink-0 ${
          running            ? "bg-green-400 animate-pulse" :
          busy               ? "bg-yellow-400 animate-pulse" :
          status === "error" ? "bg-red-400" :
          "bg-zinc-600"
        }`} />

        <button
          type="button"
          onClick={onClear}
          className="text-xs text-zinc-600 hover:text-zinc-300 transition-colors shrink-0"
        >
          Clear
        </button>

      </form>

      {status === "error" && errorMsg && (
        <p className="text-xs text-red-400 font-mono">{errorMsg}</p>
      )}
    </div>
  );
}
