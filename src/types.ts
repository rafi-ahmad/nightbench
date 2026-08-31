export interface FileTreeFile {
  type: "file";
  path: string;
  name: string;
}

export interface FileTreeFolder {
  type: "folder";
  path: string;
  name: string;
  children: FileTreeNode[];
}

export type FileTreeNode = FileTreeFile | FileTreeFolder;

export interface TerminalLine {
  id: string;
  kind: "input" | "output" | "error" | "success";
  text: string;
}

export interface ProjectTemplate {
  id: string;
  label: string;
  description: string;
  /** Which Sandpack bundler preset backs this template. */
  sandpackTemplate:
    | "static"
    | "vanilla"
    | "vanilla-ts"
    | "react"
    | "react-ts"
    | "vite-react"
    | "vite-react-ts"
    | "vue"
    | "node";
  /** File overrides applied on top of the Sandpack preset's default files. */
  files?: Record<string, string | { code: string; hidden?: boolean }>;
  activeFile: string;
  visibleFiles: string[];
  defaultProjectName: string;
}

export interface ProjectConfig {
  templateId: string;
  name: string;
}
