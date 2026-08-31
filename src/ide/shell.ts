import type { SandpackBundlerFiles } from "@codesandbox/sandpack-client";
import { useExplorerStore } from "../store/useExplorerStore";
import { buildFileTree, resolvePath, visibleFilePaths } from "./fileTree";
import type { FileTreeNode, TerminalLine } from "../types";

export interface ShellSandpackApi {
  files: SandpackBundlerFiles;
  addFile: (path: string, code?: string) => void;
  deleteFile: (path: string) => void;
  openFile: (path: string) => void;
  runSandpack: () => Promise<void>;
  refreshPreview: () => void;
}

/** A single terminal tab's session context — lets multiple terminal tabs
 * each have their own history/cwd while sharing the same real file system. */
export interface ShellSession {
  cwd: string;
  push: (kind: TerminalLine["kind"], text: string) => void;
  setCwd: (path: string) => void;
  clear: () => void;
}

const HELP_TEXT = [
  "Available commands:",
  "  ls [path]                        list files/folders",
  "  cd <path>                        change directory (.. and . supported)",
  "  pwd                              print working directory",
  "  cat <path>                       print a file's contents",
  "  echo <text>                      print text",
  "  touch <path>                     create an empty file",
  "  mkdir <path>                     create a folder",
  "  rm <path>                        delete a file",
  "  rm -r <path>                     delete a folder and everything in it",
  "  mv <from> <to>                   move / rename a file",
  "  open <path>                      open a file in the editor",
  "  npm install <pkg>[@ver] [-D]     add a real dependency (or devDependency)",
  "  npm install                     reinstall from package.json",
  "  npm uninstall <pkg>              remove a dependency",
  "  npm run dev | build, restart     full bundler recompile",
  "  refresh                          reload the preview without recompiling",
  "  clear / cls                      clear the terminal",
].join("\n");

function readPackageJson(files: SandpackBundlerFiles): { path: string; json: any } | null {
  const path = files["/package.json"] ? "/package.json" : files["package.json"] ? "package.json" : null;
  if (!path) return null;
  try {
    return { path, json: JSON.parse(files[path].code) };
  } catch {
    return null;
  }
}

function findNode(
  tree: FileTreeNode[],
  path: string
): FileTreeNode | { type: "folder"; path: string; name: string; children: FileTreeNode[] } | null {
  if (path === "/") return { type: "folder", path: "/", name: "", children: tree };
  for (const node of tree) {
    if (node.path === path) return node;
    if (node.type === "folder" && (path === node.path || path.startsWith(node.path + "/"))) {
      const found: FileTreeNode | null = findNode(node.children, path);
      if (found) return found;
    }
  }
  return null;
}

export function runShellCommand(rawInput: string, sandpack: ShellSandpackApi, session: ShellSession): void {
  const explorer = useExplorerStore.getState();
  const cwd = session.cwd;
  const trimmed = rawInput.trim();

  session.push("input", trimmed);
  if (trimmed.length === 0) return;

  const [cmd, ...args] = trimmed.split(/\s+/);
  const resolve = (p: string) => resolvePath(cwd, p);

  switch (cmd) {
    case "help": {
      session.push("output", HELP_TEXT);
      return;
    }
    case "clear":
    case "cls": {
      session.clear();
      return;
    }
    case "pwd": {
      session.push("output", cwd);
      return;
    }
    case "echo": {
      session.push("output", args.join(" "));
      return;
    }
    case "cd": {
      const target = args[0] ? resolve(args[0]) : "/";
      const tree = buildFileTree(visibleFilePaths(sandpack.files), Array.from(explorer.virtualFolders));
      const node = findNode(tree, target);
      if (target !== "/" && (!node || node.type !== "folder")) {
        session.push("error", `cd: no such directory: ${target}`);
        return;
      }
      session.setCwd(target);
      return;
    }
    case "ls": {
      const target = args[0] ? resolve(args[0]) : cwd;
      const tree = buildFileTree(visibleFilePaths(sandpack.files), Array.from(explorer.virtualFolders));
      const node = findNode(tree, target);
      if (!node || node.type !== "folder") {
        session.push("error", `ls: no such directory: ${target}`);
        return;
      }
      const listing = node.children;
      session.push(
        "output",
        listing.length === 0
          ? "(empty)"
          : listing.map((n) => (n.type === "folder" ? `${n.name}/` : n.name)).join("  ")
      );
      return;
    }
    case "cat": {
      const path = args[0];
      if (!path) return session.push("error", "usage: cat <path>");
      const full = resolve(path);
      const file = sandpack.files[full];
      if (!file) return session.push("error", `cat: no such file: ${full}`);
      session.push("output", file.code);
      return;
    }
    case "touch": {
      const path = args[0];
      if (!path) return session.push("error", "usage: touch <path>");
      const full = resolve(path);
      sandpack.addFile(full, "");
      session.push("success", `created ${full}`);
      explorer.refresh();
      return;
    }
    case "mkdir": {
      const path = args[0];
      if (!path) return session.push("error", "usage: mkdir <path>");
      const full = resolve(path);
      explorer.addVirtualFolder(full);
      session.push("success", `created ${full}/`);
      return;
    }
    case "rm": {
      const recursive = args[0] === "-r" || args[0] === "-rf";
      const path = recursive ? args[1] : args[0];
      if (!path) return session.push("error", "usage: rm [-r] <path>");
      const full = resolve(path);
      if (recursive) {
        const prefix = full.endsWith("/") ? full.slice(0, -1) : full;
        Object.keys(sandpack.files)
          .filter((p) => p === prefix || p.startsWith(prefix + "/"))
          .forEach((p) => sandpack.deleteFile(p));
        explorer.removeVirtualFolderTree(prefix);
      } else {
        sandpack.deleteFile(full);
      }
      session.push("success", `removed ${full}`);
      explorer.refresh();
      return;
    }
    case "mv": {
      const [from, to] = args;
      if (!from || !to) return session.push("error", "usage: mv <from> <to>");
      const fromPath = resolve(from);
      const toPath = resolve(to);
      const file = sandpack.files[fromPath];
      if (!file) return session.push("error", `mv: no such file: ${fromPath}`);
      sandpack.addFile(toPath, file.code);
      sandpack.deleteFile(fromPath);
      session.push("success", `moved ${fromPath} -> ${toPath}`);
      explorer.refresh();
      return;
    }
    case "open": {
      const path = args[0];
      if (!path) return session.push("error", "usage: open <path>");
      const full = resolve(path);
      if (!sandpack.files[full]) return session.push("error", `open: no such file: ${full}`);
      sandpack.openFile(full);
      return;
    }
    case "refresh": {
      sandpack.refreshPreview();
      session.push("success", "preview reloaded");
      return;
    }
    case "restart": {
      session.push("output", "> restarting bundler…");
      sandpack.runSandpack().then(() => session.push("success", "done"));
      return;
    }
    case "npm": {
      const sub = args[0];
      const pkgJsonEntry = readPackageJson(sandpack.files);
      if (sub === "install" || sub === "i") {
        const rest = args.slice(1);
        const isDev = rest.includes("-D") || rest.includes("--save-dev");
        const pkgs = rest.filter((a) => a !== "-D" && a !== "--save-dev");
        if (!pkgJsonEntry) return session.push("error", "npm: no package.json found");
        if (pkgs.length === 0) {
          session.push("output", "> reinstalling dependencies from package.json…");
          sandpack.runSandpack().then(() => session.push("success", "done"));
          return;
        }
        const depField = isDev ? "devDependencies" : "dependencies";
        for (const spec of pkgs) {
          const atIndex = spec.lastIndexOf("@");
          const name = atIndex > 0 ? spec.slice(0, atIndex) : spec;
          const version = atIndex > 0 ? spec.slice(atIndex + 1) : "latest";
          pkgJsonEntry.json[depField] = { ...pkgJsonEntry.json[depField], [name]: version };
        }
        sandpack.addFile(pkgJsonEntry.path, JSON.stringify(pkgJsonEntry.json, null, 2));
        session.push("output", `+ ${pkgs.join(", ")}${isDev ? " (dev)" : ""}`);
        session.push("output", "> fetching from npm and rebuilding…");
        sandpack
          .runSandpack()
          .then(() => session.push("success", `added ${pkgs.length} package${pkgs.length > 1 ? "s" : ""}`))
          .catch((err: unknown) =>
            session.push("error", `install failed: ${err instanceof Error ? err.message : String(err)}`)
          );
        return;
      }
      if (sub === "uninstall" || sub === "remove") {
        const pkg = args[1];
        if (!pkg) return session.push("error", "usage: npm uninstall <pkg>");
        if (!pkgJsonEntry) return session.push("error", "npm: no package.json found");
        if (pkgJsonEntry.json.dependencies) delete pkgJsonEntry.json.dependencies[pkg];
        if (pkgJsonEntry.json.devDependencies) delete pkgJsonEntry.json.devDependencies[pkg];
        sandpack.addFile(pkgJsonEntry.path, JSON.stringify(pkgJsonEntry.json, null, 2));
        session.push("success", `removed ${pkg}`);
        return;
      }
      if (sub === "run" || sub === "start" || sub === "build") {
        session.push("output", "> restarting bundler…");
        sandpack.runSandpack().then(() => session.push("success", "done"));
        return;
      }
      session.push("error", `npm: unknown command '${sub ?? ""}'`);
      return;
    }
    default:
      session.push("error", `${cmd}: command not found (type 'help')`);
  }
}
