import { useSandpack } from "@codesandbox/sandpack-react";
import { getMonacoLanguage } from "../../ide/language";
import { basename } from "../../ide/fileTree";

const STATUS_LABEL: Record<string, string> = {
  initial: "Idle",
  running: "Ready",
  timeout: "Timed out",
};

export function StatusBar() {
  const { sandpack } = useSandpack();
  const hasError = Boolean(sandpack.error);

  return (
    <div className="flex h-6 shrink-0 items-center justify-between border-t border-border bg-elevated px-3 text-[11px] text-text-faint">
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1">
          <span className={`h-1.5 w-1.5 rounded-full ${hasError ? "bg-error" : "bg-success"}`} />
          {hasError ? "Build error" : (STATUS_LABEL[sandpack.status] ?? sandpack.status)}
        </span>
        {sandpack.activeFile && <span>{basename(sandpack.activeFile)}</span>}
      </div>
      {sandpack.activeFile && <span className="uppercase">{getMonacoLanguage(sandpack.activeFile)}</span>}
    </div>
  );
}
