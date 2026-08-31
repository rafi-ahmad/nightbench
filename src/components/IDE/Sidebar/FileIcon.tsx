import { File } from "lucide-react";
import {
  SiJavascript,
  SiTypescript,
  SiReact,
  SiHtml5,
  SiCss,
  SiSass,
  SiLess,
  SiJson,
  SiMarkdown,
  SiVuedotjs,
  SiSvelte,
  SiYaml,
  SiVite,
} from "react-icons/si";
import type { IconType } from "react-icons";

function extname(path: string): string {
  const base = path.split("/").pop() ?? path;
  const dot = base.lastIndexOf(".");
  if (dot <= 0) return "";
  return base.slice(dot + 1).toLowerCase();
}

const ICON_BY_EXT: Record<string, { Icon: IconType; color: string }> = {
  js: { Icon: SiJavascript, color: "#e8c23d" },
  mjs: { Icon: SiJavascript, color: "#e8c23d" },
  cjs: { Icon: SiJavascript, color: "#e8c23d" },
  jsx: { Icon: SiReact, color: "#61dafb" },
  ts: { Icon: SiTypescript, color: "#7ea3e0" },
  tsx: { Icon: SiReact, color: "#61dafb" },
  html: { Icon: SiHtml5, color: "#e0977e" },
  htm: { Icon: SiHtml5, color: "#e0977e" },
  css: { Icon: SiCss, color: "#7fa3e0" },
  scss: { Icon: SiSass, color: "#cf8ac0" },
  sass: { Icon: SiSass, color: "#cf8ac0" },
  less: { Icon: SiLess, color: "#2b5b84" },
  json: { Icon: SiJson, color: "#e8a33d" },
  md: { Icon: SiMarkdown, color: "#8b899a" },
  vue: { Icon: SiVuedotjs, color: "#7fba8c" },
  svelte: { Icon: SiSvelte, color: "#e0977e" },
  yml: { Icon: SiYaml, color: "#8b899a" },
  yaml: { Icon: SiYaml, color: "#8b899a" },
};

export function FileIcon({ path }: { path: string }) {
  const ext = extname(path);
  const name = path.split("/").pop() ?? "";

  if (name.includes("vite.config")) {
    return <SiVite size={13} className="shrink-0" style={{ color: "#bd8cf0" }} aria-hidden />;
  }

  const entry = ICON_BY_EXT[ext];
  if (entry) {
    const { Icon, color } = entry;
    return <Icon size={13} className="shrink-0" style={{ color }} aria-hidden />;
  }

  return <File size={13} className="shrink-0 text-text-faint" aria-hidden />;
}
