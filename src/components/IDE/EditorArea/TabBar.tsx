import { X } from "lucide-react";
import { useSandpack } from "@codesandbox/sandpack-react";
import { FileIcon } from "../Sidebar/FileIcon";
import { basename } from "../../../ide/language";

export function TabBar() {
  const { sandpack } = useSandpack();
  const { visibleFiles, activeFile, openFile, closeFile } = sandpack;

  if (visibleFiles.length === 0) return null;

  return (
    <div className="scrollbar-thin flex h-9 shrink-0 overflow-x-auto border-b border-border bg-panel">
      {visibleFiles.map((path) => {
        const isActive = path === activeFile;

        return (
          <div
            key={path}
            onClick={() => openFile(path)}
            role="tab"
            tabIndex={0}
            aria-selected={isActive}
            className={`group relative flex min-w-[120px] shrink-0 cursor-pointer items-center gap-1.5 border-r border-border-soft px-3 text-[13px] ${
              isActive ? "bg-base text-text" : "text-text-muted hover:bg-elevated hover:text-text"
            }`}
          >
            {isActive && <span className="absolute inset-x-0 top-0 h-0.5 bg-accent" />}
            <FileIcon path={path} />
            <span className="truncate">{basename(path)}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                closeFile(path);
              }}
              aria-label={`Close ${basename(path)}`}
              className="ml-1 shrink-0 rounded p-0.5 opacity-0 hover:bg-elevated-hover group-hover:opacity-100"
            >
              <X size={13} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
