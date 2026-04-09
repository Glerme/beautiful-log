import { LogEntry, LogLevel } from "../types/log";

let idCounter = 0;
const nextId = () => String(++idCounter);

// Pre-process text to fix common non-standard JSON patterns before parsing
function fixLooseJson(text: string): string {
  return text
    // Quote bare ISO-8601 dates: 2026-04-09T20:28:40.178Z → "2026-04-09T20:28:40.178Z"
    .replace(
      /(?<!["\w])(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z?)(?!["\w])/g,
      '"$1"'
    )
    // Replace [Array] / [Object] placeholders used by some loggers
    .replace(/\[Array\]/g, "[]")
    .replace(/\[Object\]/g, "{}");
}

// Try to extract and parse JSON from a log message
function extractJson(text: string): { before: string; json: unknown; after: string } | null {
  // Find first '{' or '['
  const start = text.search(/[{[]/);
  if (start === -1) return null;

  for (let end = text.length; end > start; end--) {
    const candidate = text.slice(start, end);
    try {
      const parsed = JSON.parse(fixLooseJson(candidate));
      return {
        before: text.slice(0, start),
        json: parsed,
        after: text.slice(end),
      };
    } catch {
      // keep trying shorter slices
    }
  }
  return null;
}

function detectLevel(raw: string): LogLevel {
  const lower = raw.toLowerCase();
  if (/\berror\b|✗|\[err\]|err:/.test(lower)) return "error";
  if (/\bwarn(ing)?\b|⚠|\[warn\]/.test(lower)) return "warn";
  if (/\binfo\b|\[info\]|✓|ready|compiled|webpack compiled/.test(lower)) return "info";
  if (/\bdebug\b|\[debug\]|verbose/.test(lower)) return "debug";
  if (/\blog\b/.test(lower)) return "log";
  return "unknown";
}

function detectSource(raw: string): string | undefined {
  // React Native: "LOG  ..." / "WARN  ..." / "ERROR  ..."
  if (/^(LOG|WARN|ERROR|INFO|DEBUG)\s{2}/.test(raw)) return "react-native";

  // Next.js indicators
  if (/next\.js|✓\s*Ready|Compiling|compiled client|server-side/.test(raw)) return "nextjs";

  // React HMR / Vite
  if (/\[vite\]|\[HMR\]/.test(raw)) return "vite";

  // Source annotation like "realm-query.select=>Promotion:"
  const sourceMatch = raw.match(/^([\w.-]+(?:=>[\w.-]+)?)\s*:/);
  if (sourceMatch) return sourceMatch[1];

  return undefined;
}

function stripAnsi(str: string): string {
  // eslint-disable-next-line no-control-regex
  return str.replace(/\x1B\[[0-9;]*[mGKHF]/g, "");
}

export function parseLine(raw: string): LogEntry {
  const clean = stripAnsi(raw.trim());

  // Extract timestamp if present (ISO or [HH:MM:SS] patterns)
  let timestamp: string | undefined;
  let rest = clean;
  const isoMatch = rest.match(/^(\d{4}-\d{2}-\d{2}T[\d:.Z]+)\s*/);
  const bracketTimeMatch = rest.match(/^\[(\d{2}:\d{2}:\d{2})\]\s*/);
  if (isoMatch) {
    timestamp = isoMatch[1];
    rest = rest.slice(isoMatch[0].length);
  } else if (bracketTimeMatch) {
    timestamp = bracketTimeMatch[1];
    rest = rest.slice(bracketTimeMatch[0].length);
  }

  // React Native log prefix: "LOG  " / "WARN  " / "ERROR  "
  const rnPrefixMatch = rest.match(/^(LOG|WARN|ERROR|INFO|DEBUG)\s{2}/);
  if (rnPrefixMatch) {
    rest = rest.slice(rnPrefixMatch[0].length);
  }

  const level = detectLevel(clean);
  const source = detectSource(clean);
  const jsonResult = extractJson(rest);

  return {
    id: nextId(),
    timestamp,
    level,
    source,
    message: jsonResult ? jsonResult.before.trim() || rest : rest,
    raw: clean,
    parsedJson: jsonResult?.json,
  };
}

export function parseLines(text: string): LogEntry[] {
  return text
    .split("\n")
    .filter((line) => line.trim().length > 0)
    .map(parseLine);
}
