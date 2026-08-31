import { Download, FolderPlus, Moon, PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen, Settings, Sun } from "lucide-react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { useSandpack } from "@codesandbox/sandpack-react";

interface TopBarProps {
  title: string;
  templateLabel: string;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  previewOpen: boolean;
  onTogglePreview: () => void;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onOpenNewProject: () => void;
  onOpenSettings: () => void;
}

export function TopBar({
  title,
  templateLabel,
  theme,
  onToggleTheme,
  previewOpen,
  onTogglePreview,
  sidebarOpen,
  onToggleSidebar,
  onOpenNewProject,
  onOpenSettings,
}: TopBarProps) {
  const { sandpack } = useSandpack();

  async function downloadProject() {
    const zip = new JSZip();
    for (const [path, file] of Object.entries(sandpack.files)) {
      zip.file(path.replace(/^\//, ""), file.code);
    }
    const blob = await zip.generateAsync({ type: "blob" });
    saveAs(blob, `${title || "project"}.zip`);
  }

  return (
    <div className="flex h-10 shrink-0 items-center justify-between border-b border-border bg-panel px-3">
      <div className="flex items-center gap-2 overflow-hidden">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#e27878]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#e8c23d]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#7fba8c]" />
        </div>
        <span className="ml-2 truncate text-[13px] text-text-muted">{title}</span>
        <span className="shrink-0 rounded-full bg-elevated px-2 py-0.5 text-[10.5px] text-text-faint">
          {templateLabel}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
          title="Toggle sidebar"
          className="rounded-md p-1.5 text-text-muted hover:bg-elevated hover:text-text"
        >
          {sidebarOpen ? <PanelLeftClose size={15} /> : <PanelLeftOpen size={15} />}
        </button>
        <button
          onClick={onOpenNewProject}
          title="New Project"
          className="flex items-center gap-1 rounded-md px-2 py-1 text-[12px] text-text-muted hover:bg-elevated hover:text-text"
        >
          <FolderPlus size={14} />
          New Project
        </button>
        <button
          onClick={downloadProject}
          title="Download project as .zip"
          className="flex items-center gap-1 rounded-md px-2 py-1 text-[12px] text-text-muted hover:bg-elevated hover:text-text"
        >
          <Download size={14} />
          Download
        </button>
        <button
          onClick={onTogglePreview}
          aria-label="Toggle preview panel"
          title="Toggle preview panel"
          className="rounded-md p-1.5 text-text-muted hover:bg-elevated hover:text-text"
        >
          {previewOpen ? <PanelRightClose size={15} /> : <PanelRightOpen size={15} />}
        </button>
        <button
          onClick={onToggleTheme}
          aria-label="Toggle theme"
          className="rounded-md p-1.5 text-text-muted hover:bg-elevated hover:text-text"
        >
          {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
        </button>
        <button
          onClick={onOpenSettings}
          aria-label="Settings"
          title="Settings"
          className="rounded-md p-1.5 text-text-muted hover:bg-elevated hover:text-text"
        >
          <Settings size={15} />
        </button>
      </div>
    </div>
  );
}
