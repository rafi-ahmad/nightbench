import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SettingsState {
  fontSize: number;
  tabSize: number;
  wordWrap: boolean;
  minimap: boolean;
  autoTypings: boolean;
  /** TS/JSX semantic highlighting (function/parameter/property coloring on
   * top of plain syntax coloring) — the biggest lever for closing the gap
   * with VS Code's default look, since VS Code's JS/TS coloring is itself
   * semantic-highlighting-driven, not just grammar-based. */
  semanticHighlighting: boolean;
  /** The last template picked, from either the welcome screen or "New
   * Project" — both pickers open to this instead of a hardcoded default,
   * so your preferred starting point sticks across projects and reloads. */
  lastTemplateId: string;
  setFontSize: (size: number) => void;
  setTabSize: (size: number) => void;
  setWordWrap: (on: boolean) => void;
  setMinimap: (on: boolean) => void;
  setAutoTypings: (on: boolean) => void;
  setSemanticHighlighting: (on: boolean) => void;
  setLastTemplateId: (id: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      fontSize: 13,
      tabSize: 2,
      wordWrap: false,
      minimap: true,
      autoTypings: true,
      semanticHighlighting: true,
      lastTemplateId: "react",
      setFontSize: (fontSize) => set({ fontSize }),
      setTabSize: (tabSize) => set({ tabSize }),
      setWordWrap: (wordWrap) => set({ wordWrap }),
      setMinimap: (minimap) => set({ minimap }),
      setAutoTypings: (autoTypings) => set({ autoTypings }),
      setSemanticHighlighting: (semanticHighlighting) => set({ semanticHighlighting }),
      setLastTemplateId: (lastTemplateId) => set({ lastTemplateId }),
    }),
    { name: "nightbench-settings" }
  )
);
