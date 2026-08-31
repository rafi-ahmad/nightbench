import { useMemo } from "react";
import { FilePlus, FolderPlus, FoldVertical, PanelLeftClose, RefreshCw } from "lucide-react";
import { useSandpack } from "@codesandbox/sandpack-react";
import { FileTreeNode } from "./FileTreeNode";
import { DependenciesSection } from "./DependenciesSection";
import { useExplorerStore } from "../../../store/useExplorerStore";
import { buildFileTree, visibleFilePaths } from "../../../ide/fileTree";
import { InlineCreateRow } from "../common/InlineCreateRow";
import type { FileTreeNode as TreeNode } from "../../../types";

interface SidebarProps {
  projectName: string;
  onClose: () => void;
}

function collectFolderPaths(nodes: TreeNode[]): string[] {
  const paths: string[] = [];
  for (const node of nodes) {
    if (node.type === "folder") {
      paths.push(node.path);
      paths.push(...collectFolderPaths(node.children));
    }
  }
  return paths;
}

export function Sidebar({ projectName, onClose }: SidebarProps) {
  const { sandpack } = useSandpack();
  const virtualFolders = useExplorerStore((s) => s.virtualFolders);
  const pendingCreation = useExplorerStore((s) => s.pendingCreation);
  const startCreating = useExplorerStore((s) => s.startCreating);
  const cancelCreating = useExplorerStore((s) => s.cancelCreating);
  const collapseAll = useExplorerStore((s) => s.collapseAll);
  const refresh = useExplorerStore((s) => s.refresh);
  const refreshTick = useExplorerStore((s) => s.refreshTick);

  const tree = useMemo(
    () => buildFileTree(visibleFilePaths(sandpack.files), Array.from(virtualFolders)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sandpack.files, virtualFolders, refreshTick]
  );

  return (
    <div className="flex h-full flex-col bg-panel">
      <div className="flex h-9 shrink-0 items-center justify-between px-2 text-[11px] font-semibold uppercase tracking-wider text-text-faint">
        <span className="truncate px-1">{projectName}</span>
        <div className="flex items-center gap-0.5">
          <button
            onClick={() => startCreating("/", "file")}
            title="New File"
            className="rounded p-1 text-text-faint hover:bg-elevated hover:text-text"
          >
            <FilePlus size={13} />
          </button>
          <button
            onClick={() => startCreating("/", "folder")}
            title="New Folder"
            className="rounded p-1 text-text-faint hover:bg-elevated hover:text-text"
          >
            <FolderPlus size={13} />
          </button>
          <button
            onClick={() => collapseAll(collectFolderPaths(tree))}
            title="Collapse All"
            className="rounded p-1 text-text-faint hover:bg-elevated hover:text-text"
          >
            <FoldVertical size={13} />
          </button>
          <button
            onClick={() => refresh()}
            title="Refresh Explorer"
            className="rounded p-1 text-text-faint hover:bg-elevated hover:text-text"
          >
            <RefreshCw size={13} />
          </button>
          <button
            onClick={onClose}
            title="Close Sidebar"
            className="rounded p-1 text-text-faint hover:bg-elevated hover:text-text"
          >
            <PanelLeftClose size={13} />
          </button>
        </div>
      </div>
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto pb-2">
        {pendingCreation?.parentPath === "/" && (
          <InlineCreateRow
            kind={pendingCreation.kind}
            paddingLeft={12 + 17}
            onCancel={cancelCreating}
            onCommit={(name) => {
              const newPath = `/${name}`;
              if (pendingCreation.kind === "file") sandpack.addFile(newPath, "");
              else useExplorerStore.getState().addVirtualFolder(newPath);
              cancelCreating();
              refresh();
            }}
          />
        )}
        {tree.map((node) => (
          <FileTreeNode key={node.path} node={node} depth={0} />
        ))}
      </div>
      <DependenciesSection />
    </div>
  );
}
