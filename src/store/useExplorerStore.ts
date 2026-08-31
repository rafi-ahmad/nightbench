import { create } from "zustand";

export type PendingCreation = { parentPath: string; kind: "file" | "folder" } | null;

interface ExplorerState {
  collapsedFolders: Set<string>;
  virtualFolders: Set<string>;
  renamingPath: string | null;
  pendingCreation: PendingCreation;
  refreshTick: number;

  toggleFolder: (path: string) => void;
  collapseAll: (allFolderPaths: string[]) => void;
  expandAll: () => void;
  isCollapsed: (path: string) => boolean;

  addVirtualFolder: (path: string) => void;
  removeVirtualFolderTree: (prefix: string) => void;
  materializeVirtualFolder: (path: string) => void;

  startCreating: (parentPath: string, kind: "file" | "folder") => void;
  cancelCreating: () => void;

  startRenaming: (path: string) => void;
  stopRenaming: () => void;

  refresh: () => void;
  reset: () => void;
}

export const useExplorerStore = create<ExplorerState>((set, get) => ({
  collapsedFolders: new Set(),
  virtualFolders: new Set(),
  renamingPath: null,
  pendingCreation: null,
  refreshTick: 0,

  toggleFolder: (path) =>
    set((state) => {
      const next = new Set(state.collapsedFolders);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return { collapsedFolders: next };
    }),

  collapseAll: (allFolderPaths) => set({ collapsedFolders: new Set(allFolderPaths) }),
  expandAll: () => set({ collapsedFolders: new Set() }),
  isCollapsed: (path) => get().collapsedFolders.has(path),

  addVirtualFolder: (path) =>
    set((state) => ({ virtualFolders: new Set(state.virtualFolders).add(path) })),

  removeVirtualFolderTree: (prefix) =>
    set((state) => {
      const next = new Set(state.virtualFolders);
      for (const folder of next) {
        if (folder === prefix || folder.startsWith(prefix + "/")) next.delete(folder);
      }
      return { virtualFolders: next };
    }),

  materializeVirtualFolder: (path) =>
    set((state) => {
      const next = new Set(state.virtualFolders);
      next.delete(path);
      return { virtualFolders: next };
    }),

  startCreating: (parentPath, kind) => set({ pendingCreation: { parentPath, kind } }),
  cancelCreating: () => set({ pendingCreation: null }),

  startRenaming: (path) => set({ renamingPath: path }),
  stopRenaming: () => set({ renamingPath: null }),

  refresh: () => set((state) => ({ refreshTick: state.refreshTick + 1 })),
  reset: () =>
    set({
      collapsedFolders: new Set(),
      virtualFolders: new Set(),
      renamingPath: null,
      pendingCreation: null,
    }),
}));
