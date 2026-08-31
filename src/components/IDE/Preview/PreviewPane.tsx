import { Eye, RotateCw, RefreshCw } from "lucide-react";
import { SandpackPreview, useSandpack, useSandpackNavigation } from "@codesandbox/sandpack-react";

export function PreviewPane() {
  const { sandpack } = useSandpack();
  const { refresh } = useSandpackNavigation();

  return (
    <div className="flex h-full flex-col bg-panel">
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-border px-3">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-text-faint">
          <Eye size={13} />
          Preview
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => refresh()}
            title="Reload preview"
            className="rounded p-1.5 text-text-faint hover:bg-elevated hover:text-text"
          >
            <RefreshCw size={13} />
          </button>
          <button
            onClick={() => sandpack.runSandpack()}
            title="Restart bundler (full recompile)"
            className="rounded p-1.5 text-text-faint hover:bg-elevated hover:text-text"
          >
            <RotateCw size={13} />
          </button>
          {/* There used to be an "open in new tab via CodeSandbox" button
              here. CodeSandbox now rejects anonymous sandbox creation
              ("Anonymous users are not allowed to create devboxes"), so it
              no longer works — removed rather than ship a broken button.
              A real preview iframe is also cross-origin/sandboxed by
              design, so there's no stable URL to open standalone anyway. */}
        </div>
      </div>
      <div className="min-h-0 flex-1">
        <SandpackPreview
          showNavigator={false}
          showOpenInCodeSandbox={false}
          showRefreshButton={false}
          showRestartButton={false}
          style={{ height: "100%" }}
        />
      </div>
    </div>
  );
}
