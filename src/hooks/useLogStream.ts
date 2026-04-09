import { useCallback, useEffect, useRef, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { invoke } from "@tauri-apps/api/core";
import { LogEntry } from "../types/log";
import { parseLine } from "../utils/logParser";

export type ConnectionStatus = "idle" | "connecting" | "running" | "error";

export function useLogStream() {
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [status, setStatus] = useState<ConnectionStatus>("idle");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const unlistenRef = useRef<(() => void) | null>(null);

  const cleanup = useCallback(() => {
    unlistenRef.current?.();
    unlistenRef.current = null;
  }, []);

  useEffect(() => {
    let unlistenDisconnect: (() => void) | null = null;
    listen<void>("log-disconnected", () => {
      setStatus("idle");
      cleanup();
    }).then((fn) => {
      unlistenDisconnect = fn;
    });
    return () => {
      cleanup();
      unlistenDisconnect?.();
    };
  }, [cleanup]);

  const run = useCallback(async (command: string, cwd?: string) => {
    cleanup();
    setEntries([]);
    setErrorMsg("");
    setStatus("connecting");

    try {
      await invoke("run_command", { command, cwd: cwd ?? null });

      const unlisten = await listen<string>("log-line", (event) => {
        setEntries((prev) => [...prev, parseLine(event.payload)]);
      });
      unlistenRef.current = unlisten;
      setStatus("running");
    } catch (err) {
      setStatus("error");
      setErrorMsg(String(err));
      cleanup();
    }
  }, [cleanup]);

  const stop = useCallback(async () => {
    cleanup();
    await invoke("disconnect");
    setStatus("idle");
  }, [cleanup]);

  const clear = useCallback(() => setEntries([]), []);

  return { entries, status, errorMsg, run, stop, clear };
}
