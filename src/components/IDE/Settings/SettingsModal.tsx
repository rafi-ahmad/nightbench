import { X } from "lucide-react";
import { useSettingsStore } from "../../../store/useSettingsStore";

interface SettingsModalProps {
  onClose: () => void;
}

export function SettingsModal({ onClose }: SettingsModalProps) {
  const {
    fontSize,
    tabSize,
    wordWrap,
    minimap,
    autoTypings,
    semanticHighlighting,
    setFontSize,
    setTabSize,
    setWordWrap,
    setMinimap,
    setAutoTypings,
    setSemanticHighlighting,
  } = useSettingsStore();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="flex max-h-[85vh] w-full max-w-md flex-col rounded-lg border border-border bg-panel shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-border px-4 py-3">
          <h2 className="text-sm font-semibold text-text">Settings</h2>
          <button onClick={onClose} className="rounded p-1 text-text-faint hover:bg-elevated hover:text-text">
            <X size={16} />
          </button>
        </div>

        <div className="scrollbar-thin flex-1 space-y-5 overflow-y-auto p-4">
          <div>
            <div className="mb-1 flex items-center justify-between text-[13px] text-text">
              <span>Font size</span>
              <span className="text-text-faint">{fontSize}px</span>
            </div>
            <input
              type="range"
              min={11}
              max={20}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="w-full accent-[var(--color-accent)]"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-[13px] text-text">
              <span>Tab size</span>
              <span className="text-text-faint">{tabSize} spaces</span>
            </div>
            <input
              type="range"
              min={2}
              max={8}
              step={2}
              value={tabSize}
              onChange={(e) => setTabSize(Number(e.target.value))}
              className="w-full accent-[var(--color-accent)]"
            />
          </div>

          <label className="flex items-center justify-between text-[13px] text-text">
            <span>Word wrap</span>
            <input
              type="checkbox"
              checked={wordWrap}
              onChange={(e) => setWordWrap(e.target.checked)}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
          </label>

          <label className="flex items-center justify-between text-[13px] text-text">
            <span>Minimap</span>
            <input
              type="checkbox"
              checked={minimap}
              onChange={(e) => setMinimap(e.target.checked)}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
          </label>

          <label className="flex items-start justify-between gap-3 text-[13px] text-text">
            <span>
              Semantic highlighting
              <span className="mt-0.5 block text-[11px] font-normal text-text-faint">
                Colors functions, parameters, and properties by what they actually are (not just grammar) — the
                closest this editor gets to VS Code's default JS/TS/JSX coloring.
              </span>
            </span>
            <input
              type="checkbox"
              checked={semanticHighlighting}
              onChange={(e) => setSemanticHighlighting(e.target.checked)}
              className="h-4 w-4 shrink-0 accent-[var(--color-accent)]"
            />
          </label>

          <label className="flex items-start justify-between gap-3 text-[13px] text-text">
            <span>
              Real IntelliSense
              <span className="mt-0.5 block text-[11px] font-normal text-text-faint">
                Fetches real type declarations for your dependencies from npm so autocomplete understands them —
                needs network access.
              </span>
            </span>
            <input
              type="checkbox"
              checked={autoTypings}
              onChange={(e) => setAutoTypings(e.target.checked)}
              className="h-4 w-4 shrink-0 accent-[var(--color-accent)]"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
