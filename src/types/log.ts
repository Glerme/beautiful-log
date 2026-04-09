export type LogLevel = "error" | "warn" | "info" | "debug" | "log" | "unknown";

export interface LogEntry {
  id: string;
  timestamp?: string;
  level: LogLevel;
  source?: string;
  message: string;
  raw: string;
  parsedJson?: unknown;
}
