import { useRef, useState } from "react";
import { ChevronRight, Folder, FolderOpen } from "lucide-react";
import { useSandpack } from "@codesandbox/sandpack-react";
import type { FileTreeNode as TreeNode } from "../../../types";
import { FileIcon } from "./FileIcon";
import { useExplorerStore } from "../../../store/useExplorerStore";
import { joinPath, parentPath } from "../../../ide/fileTree";
import { ContextMenu, type ContextMenuItem } from "../common/ContextMenu";
import { InlineCreateRow } from "../common/InlineCreateRow";

interface FileTreeNodeProps {
  node: TreeNode;
  depth: number;
}

export function FileTreeNode({ node, depth }: FileTreeNodeProps) {
  const { sandpack } = useSandpack();
  const collapsed = useExplorerStore((s) => s.collapsedFolders.has(node.path));
  const renamingPath = useExplorerStore((s) => s.renamingPath);
  const pendingCreation = useExplorerStore((s) => s.pendingCreation);
  const toggleFolder = useExplorerStore((s) => s.toggleFolder);
  const startRenaming = useExplorerStore((s) => s.startRenaming);
  const stopRenaming = useExplorerStore((s) => s.stopRenaming);
  const startCreating = useExplorerStore((s) => s.startCreating);
  const cancelCreating = useExplorerStore((s) => s.cancelCreating);
  const addVirtualFolder = useExplorerStore((s) => s.addVirtualFolder);
  const removeVirtualFolderTree = useExplorerStore((s) => s.removeVirtualFolderTree);
  const refresh = useExplorerStore((s) => s.refresh);

  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [renameValue, setRenameValue] = useState(node.name);
  const renameRef = useRef<HTMLInputElement>(null);

  const isActive = node.type === "file" && node.path === sandpack.activeFile;
  const paddingLeft = 12 + depth * 14;
  const isRenaming = renamingPath === node.path;

  function commitRename() {
    const trimmedName = renameValue.trim();
    stopRenaming();
    if (!trimmedName || trimmedName === node.name) return;

    const parent = parentPath(node.path);
    const newPath = joinPath(parent, trimmedName);

    if (node.type === "file") {
      const code = sandpack.files[node.path]?.code ?? "";
      sandpack.addFile(newPath, code);
      sandpack.deleteFile(node.path);
      if (sandpack.activeFile === node.path) sandpack.openFile(newPath);
    } else {
      const oldPrefix = node.path;
      const affected = Object.keys(sandpack.files).filter(
        (p) => p === oldPrefix || p.startsWith(oldPrefix + "/")
      );
      for (const oldFilePath of affected) {
        const suffix = oldFilePath.slice(oldPrefix.length);
        sandpack.addFile(newPath + suffix, sandpack.files[oldFilePath].code);
      }
      for (const oldFilePath of affected) sandpack.deleteFile(oldFilePath);
      removeVirtualFolderTree(oldPrefix);
      addVirtualFolder(newPath);
    }
    refresh();
  }

  function deleteNode() {
    if (node.type === "file") {
      sandpack.deleteFile(node.path);
    } else {
      const prefix = node.path;
      Object.keys(sandpack.files)
        .filter((p) => p === prefix || p.startsWith(prefix + "/"))
        .forEach((p) => sandpack.deleteFile(p));
      removeVirtualFolderTree(prefix);
    }
    refresh();
  }

  const menuItems: ContextMenuItem[] =
    node.type === "folder"
      ? [
          { label: "New File", onSelect: () => startCreating(node.path, "file") },
          { label: "New Folder", onSelect: () => startCreating(node.path, "folder") },
          { label: "Rename", onSelect: () => { setRenameValue(node.name); startRenaming(node.path); }, divider: false },
          { label: "", onSelect: () => {}, divider: true },
          { label: "Delete", onSelect: deleteNode, danger: true },
        ]
      : [
          { label: "Rename", onSelect: () => { setRenameValue(node.name); startRenaming(node.path); } },
          { label: "", onSelect: () => {}, divider: true },
          { label: "Delete", onSelect: deleteNode, danger: true },
        ];

  const renameInput = (
    <input
      ref={renameRef}
      autoFocus
      value={renameValue}
      onChange={(e) => setRenameValue(e.target.value)}
      onBlur={commitRename}
      onKeyDown={(e) => {
        if (e.key === "Enter") commitRename();
        if (e.key === "Escape") stopRenaming();
      }}
      onClick={(e) => e.stopPropagation()}
      spellCheck={false}
      className="min-w-0 flex-1 rounded-sm border border-accent bg-base px-1 text-text outline-none"
    />
  );

  if (node.type === "folder") {
    const expanded = !collapsed;
    return (
      <div>
        <button
          onClick={() => toggleFolder(node.path)}
          onContextMenu={(e) => {
            e.preventDefault();
            setMenu({ x: e.clientX, y: e.clientY });
          }}
          style={{ paddingLeft }}
          className="flex w-full items-center gap-1.5 py-1 pr-2 text-left text-[13px] text-text-muted hover:text-text"
        >
          <ChevronRight size={13} className={`shrink-0 transition-transform ${expanded ? "rotate-90" : ""}`} />
          {expanded ? (
            <FolderOpen size={14} className="shrink-0 text-accent-dim" />
          ) : (
            <Folder size={14} className="shrink-0 text-accent-dim" />
          )}
          {isRenaming ? renameInput : <span className="truncate">{node.name}</span>}
        </button>

        {expanded && (
          <div>
            {pendingCreation?.parentPath === node.path && (
              <InlineCreateRow
                kind={pendingCreation.kind}
                paddingLeft={paddingLeft + 17}
                onCancel={cancelCreating}
                onCommit={(name) => {
                  const newPath = joinPath(node.path, name);
                  if (pendingCreation.kind === "file") sandpack.addFile(newPath, "");
                  else addVirtualFolder(newPath);
                  cancelCreating();
                  refresh();
                }}
              />
            )}
            {node.children.map((child) => (
              <FileTreeNode key={child.path} node={child} depth={depth + 1} />
            ))}
          </div>
        )}

        {menu && <ContextMenu x={menu.x} y={menu.y} items={menuItems} onClose={() => setMenu(null)} />}
      </div>
    );
  }

  return (
    <>
      <button
        onClick={() => sandpack.openFile(node.path)}
        onContextMenu={(e) => {
          e.preventDefault();
          setMenu({ x: e.clientX, y: e.clientY });
        }}
        style={{ paddingLeft: paddingLeft + 17 }}
        className={`relative flex w-full items-center gap-1.5 py-1 pr-2 text-left text-[13px] ${
          isActive ? "bg-accent-soft text-text" : "text-text-muted hover:bg-elevated hover:text-text"
        }`}
      >
        {isActive && <span className="absolute left-0 top-0 h-full w-0.5 bg-accent" />}
        <FileIcon path={node.path} />
        {isRenaming ? renameInput : <span className="truncate">{node.name}</span>}
      </button>
      {menu && <ContextMenu x={menu.x} y={menu.y} items={menuItems} onClose={() => setMenu(null)} />}
    </>
  );
}
