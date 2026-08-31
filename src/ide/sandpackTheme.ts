import type { SandpackTheme } from "@codesandbox/sandpack-react";

/** Matches the Nightbench dark palette from index.css so the real preview/console blend in. */
export const nightbenchTheme: SandpackTheme = {
  colors: {
    surface1: "#16151a",
    surface2: "#1c1b21",
    surface3: "#232228",
    clickable: "#8b899a",
    base: "#e8e6e3",
    disabled: "#56545f",
    hover: "#e8e6e3",
    accent: "#e8a33d",
    error: "#e27878",
    errorSurface: "#e2787822",
  },
  syntax: {
    plain: "#e8e6e3",
    comment: { color: "#56545f", fontStyle: "italic" },
    keyword: "#e8a33d",
    tag: "#7ea3e0",
    punctuation: "#8b899a",
    definition: "#7ea3e0",
    property: "#e0977e",
    static: "#e0977e",
    string: "#7fba8c",
  },
  font: {
    body: "Inter, ui-sans-serif, system-ui, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, 'SF Mono', monospace",
    size: "13px",
    lineHeight: "20px",
  },
};
