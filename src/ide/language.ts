const EXT_TO_MONACO: Record<string, string> = {
  ts: "typescript",
  tsx: "typescript",
  js: "javascript",
  jsx: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  json: "json",
  css: "css",
  scss: "scss",
  less: "less",
  html: "html",
  htm: "html",
  md: "markdown",
  vue: "html",
  svelte: "html",
  yml: "yaml",
  yaml: "yaml",
  txt: "plaintext",
  env: "plaintext",
};

const EXT_TO_COLOR: Record<string, string> = {
  ts: "#7ea3e0",
  tsx: "#7ea3e0",
  js: "#e8c23d",
  jsx: "#e8c23d",
  mjs: "#e8c23d",
  cjs: "#e8c23d",
  json: "#e8a33d",
  css: "#a37fe0",
  scss: "#a37fe0",
  less: "#a37fe0",
  html: "#e0977e",
  htm: "#e0977e",
  md: "#8b899a",
  vue: "#7fba8c",
  svelte: "#e0977e",
  yml: "#8b899a",
  yaml: "#8b899a",
};

function extname(path: string): string {
  const base = path.split("/").pop() ?? path;
  const dot = base.lastIndexOf(".");
  if (dot <= 0) return "";
  return base.slice(dot + 1).toLowerCase();
}

export function getMonacoLanguage(path: string): string {
  return EXT_TO_MONACO[extname(path)] ?? "plaintext";
}

export function getFileColor(path: string): string {
  return EXT_TO_COLOR[extname(path)] ?? "#56545f";
}

export function basename(path: string): string {
  return path.split("/").filter(Boolean).pop() ?? path;
}
