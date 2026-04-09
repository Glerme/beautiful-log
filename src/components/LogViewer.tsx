import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LogEntry, LogLevel } from "../types/log";
import LogEntryRow from "./LogEntryRow";
import Dropdown from "./Dropdown";
import { save } from "@tauri-apps/plugin-dialog";
import { invoke } from "@tauri-apps/api/core";

const LEVELS: LogLevel[] = ["error", "warn", "info", "debug", "log", "unknown"];

async function exportLogs(entries: LogEntry[], format: "txt" | "json") {
  const ts = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);

  let content: string;
  let defaultPath: string;
  let filterName: string;
  let ext: string;

  if (format === "json") {
    content = JSON.stringify(entries, null, 2);
    defaultPath = `logs-${ts}.json`;
    filterName = "JSON";
    ext = "json";
  } else {
    const lines = entries.map((e) => {
      const parts = [
        `[${e.level.toUpperCase()}]`,
        e.timestamp ?? "",
        e.source ? `(${e.source})` : "",
        e.message,
        e.parsedJson ? JSON.stringify(e.parsedJson, null, 2) : "",
      ].filter(Boolean);
      return parts.join(" ");
    });
    content = lines.join("\n");
    defaultPath = `logs-${ts}.txt`;
    filterName = "Text";
    ext = "txt";
  }

  const path = await save({
    defaultPath,
    filters: [{ name: filterName, extensions: [ext] }],
  });
  if (!path) return;
  await invoke("save_json", { path, content });
}

interface Props {
  entries: LogEntry[];
}

export default function LogViewer({ entries }: Props) {
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState<LogLevel | "all">("all");
  const [sourceFilter, setSourceFilter] = useState("");
  const [newCount, setNewCount] = useState(0);

  const scrollRef = useRef<HTMLDivElement>(null);
  const atBottomRef = useRef(true);

  const filtered = useMemo(() => {
    return entries.filter((e) => {
      if (levelFilter !== "all" && e.level !== levelFilter) return false;
      if (sourceFilter && !e.source?.toLowerCase().includes(sourceFilter.toLowerCase())) return false;
      if (search && !e.raw.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [entries, levelFilter, sourceFilter, search]);

  const scrollToBottom = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
    atBottomRef.current = true;
    setNewCount(0);
  }, []);

  // Auto-scroll or increment counter on new entries
  useEffect(() => {
    if (atBottomRef.current) {
      scrollToBottom();
    } else {
      setNewCount((n) => n + 1);
    }
  }, [filtered.length, scrollToBottom]);

  function handleScroll() {
    const el = scrollRef.current;
    if (!el) return;
    const isAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
    if (isAtBottom) {
      atBottomRef.current = true;
      setNewCount(0);
    } else {
      atBottomRef.current = false;
    }
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-zinc-950 text-zinc-100">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-4 py-3 bg-zinc-900 border-b border-zinc-800 shrink-0">
        <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">beautiful-log</span>

        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 bg-zinc-800 text-zinc-100 text-xs rounded px-3 py-1.5 border border-zinc-700 focus:outline-none focus:border-zinc-500 placeholder:text-zinc-600"
        />

        <Dropdown
          value={levelFilter}
          onChange={setLevelFilter}
          className="w-32"
          options={[
            { value: "all", label: "All levels" },
            ...LEVELS.map((l) => ({ value: l, label: l })),
          ]}
        />

        <input
          type="text"
          placeholder="Source..."
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="w-32 bg-zinc-800 text-zinc-100 text-xs rounded px-3 py-1.5 border border-zinc-700 focus:outline-none focus:border-zinc-500 placeholder:text-zinc-600"
        />

        <span className="text-xs text-zinc-500 shrink-0">
          {filtered.length}/{entries.length}
        </span>

        {/* Export */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => exportLogs(filtered, "txt")}
            disabled={filtered.length === 0}
            className="text-xs px-2 py-1 rounded bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-zinc-700 disabled:opacity-30 transition-colors"
            title="Export as .txt"
          >
            TXT
          </button>
          <button
            onClick={() => exportLogs(filtered, "json")}
            disabled={filtered.length === 0}
            className="text-xs px-2 py-1 rounded bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-zinc-700 disabled:opacity-30 transition-colors"
            title="Export as .json"
          >
            JSON
          </button>
        </div>
      </div>

      {/* Log list */}
      <div className="relative flex-1 min-h-0">
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="h-full overflow-y-auto"
        >
          {filtered.length === 0 ? (
            <div className="flex items-center justify-center h-full text-zinc-600 text-sm">
              No logs to display
            </div>
          ) : (
            filtered.map((entry) => <LogEntryRow key={entry.id} entry={entry} />)
          )}
        </div>

        {newCount > 0 && (
          <button
            onClick={scrollToBottom}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan-700 hover:bg-cyan-600 text-white text-xs font-medium shadow-lg transition-colors"
          >
            ↓ {newCount} new {newCount === 1 ? "log" : "logs"}
          </button>
        )}
      </div>
    </div>
  );
}
