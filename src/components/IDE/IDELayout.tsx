import { useEffect, useRef, useState } from "react";
import { Panel, PanelGroup, PanelResizeHandle, type ImperativePanelHandle } from "react-resizable-panels";
import { useSandpack } from "@codesandbox/sandpack-react";
import { Sidebar } from "./Sidebar/Sidebar";
import { TabBar } from "./EditorArea/TabBar";
import { CodeEditor } from "./EditorArea/CodeEditor";
import { PreviewPane } from "./Preview/PreviewPane";
import { PreviewErrorBoundary } from "./Preview/PreviewErrorBoundary";
import { Terminal } from "./Terminal/Terminal";
import { TopBar } from "./TopBar";
import { StatusBar } from "./StatusBar";
import { NewProjectModal } from "./NewProject/NewProjectModal";
import { SettingsModal } from "./Settings/SettingsModal";
import { useTerminalStore } from "../../store/useTerminalStore";

export interface IDELayoutProps {
  projectName: string;
  templateLabel: string;
  defaultTheme?: "dark" | "light";
  onCreateProject: (templateId: string, projectName: string) => void;
}

const HANDLE_CLASS = "w-px bg-border transition-colors hover:bg-accent data-[resize-handle-active]:bg-accent";
const H_HANDLE_CLASS = "h-px bg-border transition-colors hover:bg-accent data-[resize-handle-active]:bg-accent";

/** Runs once per fresh project (this component remounts on every "New
 * Project" because SandpackProvider gets a new key) and closes whatever
 * file Sandpack opened by default, so the person has to click a file to
 * open it rather than landing on one automatically. */
function useNoDefaultOpenFile() {
  const { sandpack } = useSandpack();
  const hasRun = useRef(false);
  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;
    for (const path of sandpack.visibleFiles) sandpack.closeFile(path);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

export function IDELayout({ projectName, templateLabel, defaultTheme = "dark", onCreateProject }: IDELayoutProps) {
  const [theme, setTheme] = useState<"dark" | "light">(defaultTheme);
  const [previewOpen, setPreviewOpen] = useState(true);
  // Bumped every time the preview panel re-expands after being collapsed,
  // forcing a fresh SandpackPreview/iframe mount. Collapsing the panel to
  // 0px can leave the iframe's internal resize bookkeeping in a bad state;
  // remounting on reopen sidesteps that instead of trying to recover it —
  // see PreviewErrorBoundary for the belt-and-suspenders half of this fix.
  const [previewResetKey, setPreviewResetKey] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const terminalOpen = useTerminalStore((s) => s.open);

  const sidebarPanelRef = useRef<ImperativePanelHandle>(null);
  const previewPanelRef = useRef<ImperativePanelHandle>(null);
  const terminalPanelRef = useRef<ImperativePanelHandle>(null);

  useNoDefaultOpenFile();

  function toggleSidebar() {
    const panel = sidebarPanelRef.current;
    if (!panel) return;
    if (panel.isCollapsed()) panel.expand();
    else panel.collapse();
  }

  function togglePreview() {
    const panel = previewPanelRef.current;
    if (!panel) return;
    if (panel.isCollapsed()) panel.expand();
    else panel.collapse();
  }

  return (
    <div
      data-theme={theme}
      className="flex h-full w-full flex-col overflow-hidden rounded-lg border border-border bg-base font-sans text-text"
    >
      <TopBar
        title={projectName}
        templateLabel={templateLabel}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
        previewOpen={previewOpen}
        onTogglePreview={togglePreview}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={toggleSidebar}
        onOpenNewProject={() => setNewProjectOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <div className="min-h-0 flex-1">
        <PanelGroup direction="horizontal">
          <Panel
            ref={sidebarPanelRef}
            id="sidebar"
            order={1}
            defaultSize={20}
            minSize={12}
            maxSize={40}
            collapsible
            collapsedSize={0}
            onCollapse={() => setSidebarOpen(false)}
            onExpand={() => setSidebarOpen(true)}
          >
            <Sidebar projectName={projectName} onClose={toggleSidebar} />
          </Panel>
          <PanelResizeHandle className={HANDLE_CLASS} />
          <Panel id="main" order={2} minSize={30}>
            <PanelGroup direction="vertical">
              <Panel id="editor-row" order={1} minSize={20}>
                <PanelGroup direction="horizontal">
                  <Panel id="editor" order={1} minSize={20}>
                    <div className="flex h-full flex-col">
                      <TabBar />
                      <div className="min-h-0 flex-1">
                        <CodeEditor />
                      </div>
                    </div>
                  </Panel>
                  <PanelResizeHandle className={HANDLE_CLASS} />
                  <Panel
                    ref={previewPanelRef}
                    id="preview"
                    order={2}
                    defaultSize={45}
                    minSize={20}
                    collapsible
                    collapsedSize={0}
                    onCollapse={() => setPreviewOpen(false)}
                    onExpand={() => {
                      setPreviewOpen(true);
                      setPreviewResetKey((k) => k + 1);
                    }}
                  >
                    <PreviewErrorBoundary key={previewResetKey}>
                      <PreviewPane />
                    </PreviewErrorBoundary>
                  </Panel>
                </PanelGroup>
              </Panel>
              <PanelResizeHandle className={H_HANDLE_CLASS} />
              <Panel
                ref={terminalPanelRef}
                id="terminal"
                order={2}
                defaultSize={28}
                minSize={12}
                maxSize={60}
                collapsible
                collapsedSize={0}
                onCollapse={() => useTerminalStore.getState().toggle()}
                onExpand={() => {
                  if (!useTerminalStore.getState().open) useTerminalStore.getState().toggle();
                }}
              >
                <Terminal onCollapse={() => terminalPanelRef.current?.collapse()} />
              </Panel>
            </PanelGroup>
          </Panel>
        </PanelGroup>
      </div>

      {!terminalOpen && (
        <button
          onClick={() => terminalPanelRef.current?.expand()}
          className="border-t border-border bg-elevated px-3 py-1 text-left text-[11px] text-text-faint hover:text-text"
        >
          Show terminal
        </button>
      )}

      <StatusBar />

      {newProjectOpen && (
        <NewProjectModal
          onClose={() => setNewProjectOpen(false)}
          onCreate={(templateId, name) => {
            setNewProjectOpen(false);
            onCreateProject(templateId, name);
          }}
        />
      )}

      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
    </div>
  );
}
