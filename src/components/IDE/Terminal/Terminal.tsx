import { useEffect, useRef, useState } from "react";
import { ChevronDown, Plus, TerminalSquare, X } from "lucide-react";
import { useSandpack, useSandpackConsole, useSandpackNavigation, useSandpackShellStdout } from "@codesandbox/sandpack-react";
import { useTerminalStore } from "../../../store/useTerminalStore";
import { runShellCommand } from "../../../ide/shell";

export function Terminal({ onCollapse }: { onCollapse: () => void }) {
  const { sandpack, listen } = useSandpack();
  const { refresh: refreshPreview } = useSandpackNavigation();
  const sessions = useTerminalStore((s) => s.sessions);
  const activeSessionId = useTerminalStore((s) => s.activeSessionId);
  const setActiveSession = useTerminalStore((s) => s.setActiveSession);
  const addSession = useTerminalStore((s) => s.addSession);
  const closeSession = useTerminalStore((s) => s.closeSession);
  const push = useTerminalStore((s) => s.push);
  const setCwd = useTerminalStore((s) => s.setCwd);
  const clear = useTerminalStore((s) => s.clear);

  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? sessions[0];
  const activeSessionIdRef = useRef(activeSessionId);
  useEffect(() => {
    activeSessionIdRef.current = activeSessionId;
  }, [activeSessionId]);

  const { logs } = useSandpackConsole({ resetOnPreviewRestart: false, maxMessageCount: 200 });
  const { logs: shellLogs } = useSandpackShellStdout({ maxMessageCount: 500, resetOnPreviewRestart: false });
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastErrorRef = useRef<string | null>(null);
  const lastClientStatusRef = useRef<string | null>(null);
  const compileStartRef = useRef<number | null>(null);
  const hasBootedRef = useRef(false);
  const seenLogCount = useRef(0);
  const seenShellLogCount = useRef(0);

  // Bundler feedback (errors, compile status, real stdout) always goes to
  // whichever tab is active — like how VS Code's task/process output picks
  // a terminal to write to.
  const pushToActive = (kind: "output" | "error" | "success", text: string) => push(activeSessionIdRef.current, kind, text);

  useEffect(() => {
    const message = sandpack.error?.message ?? null;
    if (message && message !== lastErrorRef.current) {
      pushToActive("error", message);
    }
    lastErrorRef.current = message;
  }, [sandpack.error]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return listen((message: any) => {
      if (message.type === "start") {
        compileStartRef.current = Date.now();
        return;
      }
      if (message.type === "status") {
        if (message.status !== lastClientStatusRef.current) {
          const label: Record<string, string> = {
            "installing-dependencies": "Installing dependencies…",
            transpiling: "Compiling…",
            evaluating: "Running…",
          };
          if (label[message.status]) pushToActive("output", label[message.status]);
          lastClientStatusRef.current = message.status;
        }
        return;
      }
      if (message.type === "dependencies" && message.data) {
        if (message.data.state === "downloading_manifest") {
          pushToActive("output", "Resolving package versions from npm…");
        } else if (message.data.state === "downloaded_module") {
          pushToActive("output", `+ fetched ${message.data.name} (${message.data.progress}/${message.data.total})`);
        }
        return;
      }
      if (message.type === "done") {
        if (message.compilatonError) {
          pushToActive("error", "Build failed.");
        } else {
          const elapsed = compileStartRef.current ? Date.now() - compileStartRef.current : null;
          if (!hasBootedRef.current) {
            hasBootedRef.current = true;
            pushToActive(
              "success",
              `Local dev server ready${elapsed !== null ? ` in ${elapsed}ms` : ""} — see the Preview panel.`
            );
          } else {
            pushToActive("success", `Compiled successfully${elapsed !== null ? ` in ${elapsed}ms` : ""}.`);
          }
        }
        compileStartRef.current = null;
        return;
      }
      if (message.type === "action" && message.action === "show-error") {
        const location = message.line ? ` (${message.path ?? ""}:${message.line}:${message.column ?? 0})` : "";
        pushToActive("error", `${message.title ?? "Runtime error"}: ${message.message}${location}`);
        return;
      }
    });
  }, [listen]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const newLogs = logs.slice(seenLogCount.current);
    seenLogCount.current = logs.length;
    for (const log of newLogs) {
      const text = (log.data ?? []).map((d) => (typeof d === "string" ? d : JSON.stringify(d))).join(" ");
      if (!text) continue;
      pushToActive(log.method === "error" ? "error" : "output", `[console] ${text}`);
    }
  }, [logs]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const newLogs = shellLogs.slice(seenShellLogCount.current);
    seenShellLogCount.current = shellLogs.length;
    for (const log of newLogs) {
      if (!log.data.trim()) continue;
      pushToActive("output", log.data);
    }
  }, [shellLogs]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [activeSession?.lines]);

  const submit = () => {
    if (!input.trim() || !activeSession) return;
    runShellCommand(
      input,
      {
        files: sandpack.files,
        addFile: sandpack.addFile,
        deleteFile: sandpack.deleteFile,
        openFile: sandpack.openFile,
        runSandpack: sandpack.runSandpack,
        refreshPreview,
      },
      {
        cwd: activeSession.cwd,
        push: (kind, text) => push(activeSession.id, kind, text),
        setCwd: (path) => setCwd(activeSession.id, path),
        clear: () => clear(activeSession.id),
      }
    );
    setHistory((h) => [...h, input]);
    setHistoryIndex(null);
    setInput("");
  };

  function navigateHistory(direction: "up" | "down") {
    if (history.length === 0) return;
    if (direction === "up") {
      const nextIndex = historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIndex);
      setInput(history[nextIndex]);
    } else {
      if (historyIndex === null) return;
      const nextIndex = historyIndex + 1;
      if (nextIndex >= history.length) {
        setHistoryIndex(null);
        setInput("");
      } else {
        setHistoryIndex(nextIndex);
        setInput(history[nextIndex]);
      }
    }
  }

  if (!activeSession) return null;
  const promptLabel = activeSession.cwd === "/" ? "~" : `~${activeSession.cwd}`;

  return (
    <div className="flex h-full flex-col bg-panel" onClick={() => inputRef.current?.focus()}>
      <div className="flex h-8 shrink-0 items-center justify-between border-b border-border px-2">
        <div className="flex h-full items-center gap-0.5 overflow-x-auto">
          <TerminalSquare size={13} className="mx-1.5 shrink-0 text-text-faint" />
          {sessions.map((s) => (
            <button
              key={s.id}
              onClick={(e) => {
                e.stopPropagation();
                setActiveSession(s.id);
              }}
              className={`group flex h-full shrink-0 items-center gap-1.5 border-r border-border-soft px-2.5 text-[12px] ${
                s.id === activeSessionId ? "bg-base text-text" : "text-text-faint hover:text-text"
              }`}
            >
              {s.name}
              {sessions.length > 1 && (
                <span
                  role="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    closeSession(s.id);
                  }}
                  className="rounded p-0.5 opacity-0 hover:bg-elevated-hover group-hover:opacity-100"
                >
                  <X size={11} />
                </span>
              )}
            </button>
          ))}
          <button
            onClick={(e) => {
              e.stopPropagation();
              addSession();
            }}
            title="New Terminal"
            className="ml-0.5 shrink-0 rounded p-1 text-text-faint hover:bg-elevated hover:text-text"
          >
            <Plus size={13} />
          </button>
        </div>
        <div className="flex shrink-0 items-center gap-2 pl-2">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              sandpack.status === "running" ? "bg-success" : sandpack.status === "initial" ? "bg-text-faint" : "bg-accent"
            }`}
            title={`bundler: ${sandpack.status}`}
          />
          <button
            onClick={(e) => {
              e.stopPropagation();
              onCollapse();
            }}
            aria-label="Collapse terminal"
            className="rounded p-0.5 text-text-faint hover:bg-elevated hover:text-text"
          >
            <ChevronDown size={14} />
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-3 py-2 font-mono text-[12.5px]">
        {activeSession.lines.map((line) => (
          <div
            key={line.id}
            className={
              line.kind === "input"
                ? "text-text"
                : line.kind === "error"
                  ? "text-error"
                  : line.kind === "success"
                    ? "text-success"
                    : "text-text-muted"
            }
          >
            {line.kind === "input" ? (
              <span className="text-info">
                {promptLabel}
                <span className="text-accent"> ❯ </span>
              </span>
            ) : null}
            <span className="whitespace-pre-wrap">{line.text}</span>
          </div>
        ))}

        <div className="flex items-center gap-1.5">
          <span className="text-info">
            {promptLabel}
            <span className="text-accent"> ❯</span>
          </span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") submit();
              if (e.key === "ArrowUp") {
                e.preventDefault();
                navigateHistory("up");
              }
              if (e.key === "ArrowDown") {
                e.preventDefault();
                navigateHistory("down");
              }
            }}
            className="flex-1 bg-transparent text-text outline-none"
            placeholder="type a command… (try `help`)"
            spellCheck={false}
          />
        </div>
      </div>
    </div>
  );
}
