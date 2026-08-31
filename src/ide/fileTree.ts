import type { SandpackBundlerFiles } from "@codesandbox/sandpack-client";
import type { FileTreeFolder, FileTreeNode } from "../types";
import { basename } from "./language";

/** Real file paths that should actually appear in the UI — hidden entries
 * (used to retire old default template files without duplicating them) are
 * excluded. */
export function visibleFilePaths(files: SandpackBundlerFiles): string[] {
  return Object.keys(files).filter((path) => !files[path]?.hidden);
}

/**
 * Builds a nested folder/file tree out of Sandpack's flat path -> code map,
 * plus any "virtual" empty folders the user created that don't have a file
 * in them yet (Sandpack itself has no concept of an empty folder).
 */
export function buildFileTree(filePaths: string[], virtualFolders: string[]): FileTreeNode[] {
  const root: FileTreeFolder = { type: "folder", path: "/", name: "", children: [] };
  const folderIndex = new Map<string, FileTreeFolder>([["/", root]]);

  function ensureFolder(path: string): FileTreeFolder {
    if (folderIndex.has(path)) return folderIndex.get(path)!;
    const segments = path.split("/").filter(Boolean);
    let current = root;
    let currentPath = "";
    for (const segment of segments) {
      currentPath += "/" + segment;
      let next = folderIndex.get(currentPath);
      if (!next) {
        next = { type: "folder", path: currentPath, name: segment, children: [] };
        folderIndex.set(currentPath, next);
        current.children.push(next);
      }
      current = next;
    }
    return current;
  }

  for (const folderPath of virtualFolders) {
    ensureFolder(folderPath);
  }

  for (const filePath of filePaths) {
    const segments = filePath.split("/").filter(Boolean);
    const fileName = segments.pop();
    if (!fileName) continue;
    const parentPath = "/" + segments.join("/");
    const parent = ensureFolder(parentPath === "/" ? "/" : parentPath);
    parent.children.push({ type: "file", path: filePath, name: fileName });
  }

  function sortTree(nodes: FileTreeNode[]): FileTreeNode[] {
    const folders = nodes.filter((n): n is FileTreeFolder => n.type === "folder");
    const files = nodes.filter((n) => n.type === "file");
    for (const folder of folders) folder.children = sortTree(folder.children);
    folders.sort((a, b) => a.name.localeCompare(b.name));
    files.sort((a, b) => a.name.localeCompare(b.name));
    return [...folders, ...files];
  }

  return sortTree(root.children);
}

/** Every ancestor folder path of a given path, e.g. "/src/a.ts" -> ["/", "/src"] */
export function ancestorPaths(path: string): string[] {
  const segments = path.split("/").filter(Boolean);
  segments.pop();
  const result: string[] = ["/"];
  let current = "";
  for (const segment of segments) {
    current += "/" + segment;
    result.push(current);
  }
  return result;
}

export function parentPath(path: string): string {
  const segments = path.split("/").filter(Boolean);
  segments.pop();
  return segments.length === 0 ? "/" : "/" + segments.join("/");
}

export function joinPath(parent: string, name: string): string {
  const base = parent === "/" ? "" : parent;
  return `${base}/${name}`.replace(/\/+/g, "/");
}

/** Resolves a possibly-relative path against a working directory, handling . and .. */
export function resolvePath(cwd: string, input: string): string {
  const isAbsolute = input.startsWith("/");
  const base = isAbsolute ? input : joinPath(cwd, input);
  const segments = base.split("/").filter(Boolean);
  const resolved: string[] = [];
  for (const segment of segments) {
    if (segment === ".") continue;
    if (segment === "..") resolved.pop();
    else resolved.push(segment);
  }
  return "/" + resolved.join("/");
}

export { basename };
