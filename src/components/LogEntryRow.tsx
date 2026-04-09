import { useState } from "react";
import { LogEntry, LogLevel } from "../types/log";
import JsonView from "./JsonView";

const levelStyles: Record<LogLevel, { badge: string; text: string; border: string }> = {
  error: { badge: "bg-red-900 text-red-300", text: "text-red-200", border: "border-red-800" },
  warn:  { badge: "bg-yellow-900 text-yellow-300", text: "text-yellow-100", border: "border-yellow-800" },
  info:  { badge: "bg-cyan-900 text-cyan-300", text: "text-zinc-100", border: "border-zinc-700" },
  debug: { badge: "bg-zinc-800 text-zinc-400", text: "text-zinc-400", border: "border-zinc-800" },
  log:   { badge: "bg-zinc-800 text-zinc-300", text: "text-zinc-200", border: "border-zinc-800" },
  unknown: { badge: "bg-zinc-800 text-zinc-500", text: "text-zinc-400", border: "border-zinc-800" },
};

interface Props {
  entry: LogEntry;
}

export default function LogEntryRow({ entry }: Props) {
  const [expanded, setExpanded] = useState(true); // auto-expand JSON
  const style = levelStyles[entry.level];
  const hasJson = entry.parsedJson !== undefined;

  return (
    <div className={`border-b ${style.border} px-3 py-2 font-mono text-xs hover:bg-zinc-800/50 transition-colors`}>
      <div className="flex items-start gap-2">
        {/* Level badge */}
        <span className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] uppercase font-bold ${style.badge}`}>
          {entry.level}
        </span>

        {/* Timestamp */}
        {entry.timestamp && (
          <span className="shrink-0 text-zinc-500">{entry.timestamp}</span>
        )}

        {/* Source */}
        {entry.source && (
          <span className="shrink-0 text-zinc-500 italic">{entry.source}</span>
        )}

        {/* Message */}
        <span className={`flex-1 break-all ${style.text}`}>{entry.message}</span>

        {/* Expand JSON toggle */}
        {hasJson && (
          <button
            onClick={() => setExpanded((v) => !v)}
            className="shrink-0 text-zinc-500 hover:text-zinc-300 transition-colors px-1"
            title={expanded ? "Collapse JSON" : "Expand JSON"}
          >
            {expanded ? "▲" : "▼"}
          </button>
        )}
      </div>

      {hasJson && expanded && <JsonView data={entry.parsedJson} />}
    </div>
  );
}
