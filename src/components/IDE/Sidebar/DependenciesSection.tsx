import { useMemo } from "react";
import { ChevronRight, Package } from "lucide-react";
import { useSandpack } from "@codesandbox/sandpack-react";
import { useExplorerStore } from "../../../store/useExplorerStore";

/**
 * Sandpack never writes a real node_modules to disk — it fetches and bundles
 * dependencies in memory (there's genuinely nothing to browse into). This
 * section shows the real dependency list straight from package.json instead
 * of pretending a node_modules folder exists.
 */
export function DependenciesSection() {
  const { sandpack } = useSandpack();
  const collapsed = useExplorerStore((s) => s.collapsedFolders.has("__deps__"));
  const toggleFolder = useExplorerStore((s) => s.toggleFolder);

  const deps = useMemo(() => {
    const pkgPath = sandpack.files["/package.json"] ? "/package.json" : "package.json";
    try {
      const json = JSON.parse(sandpack.files[pkgPath]?.code ?? "{}");
      return {
        ...(json.dependencies ?? {}),
        ...(json.devDependencies ?? {}),
      } as Record<string, string>;
    } catch {
      return {};
    }
  }, [sandpack.files]);

  const entries = Object.entries(deps);
  if (entries.length === 0) return null;

  const expanded = !collapsed;

  return (
    <div className="shrink-0 border-t border-border-soft pt-1">
      <button
        onClick={() => toggleFolder("__deps__")}
        className="flex w-full items-center gap-1.5 px-3 py-1 text-left text-[13px] text-text-muted hover:text-text"
      >
        <ChevronRight size={13} className={`shrink-0 transition-transform ${expanded ? "rotate-90" : ""}`} />
        <Package size={13} className="shrink-0 text-text-faint" />
        <span className="truncate">dependencies</span>
        <span className="ml-auto shrink-0 text-[10.5px] text-text-faint">{entries.length}</span>
      </button>
      {expanded && (
        <div className="scrollbar-thin max-h-40 overflow-y-auto pb-1">
          {entries.map(([name, version]) => (
            <div
              key={name}
              title="Fetched and bundled from npm — read-only, there's no real file to open"
              className="flex items-center gap-1.5 py-0.5 pl-9 pr-3 text-[12.5px] text-text-faint"
            >
              <span className="truncate">{name}</span>
              <span className="ml-auto shrink-0 text-[11px] text-text-faint/70">{version}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
