import { Component, type ReactNode } from "react";
import { RotateCw } from "lucide-react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

/**
 * Sandpack's preview iframe measures its own container on every
 * resize. Collapsing its panel to 0px and back (the preview toggle) can
 * land it mid-measurement with a zero-size container, which has been known
 * to throw inside Sandpack's internals rather than Nightbench's own code.
 * Without a boundary that throw takes the whole app down to a white
 * screen. This catches it and offers a one-click reload instead.
 *
 * The caller should also give this a `key` that changes when the preview
 * panel re-expands (see IDELayout) — that forces a full fresh mount of
 * both this boundary and the SandpackPreview inside it, rather than only
 * resetting this component's local error flag.
 */
export class PreviewErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full flex-col items-center justify-center gap-3 bg-panel p-6 text-center">
          <p className="text-[12.5px] text-text-muted">
            The preview panel hit an error while resizing and had to stop. Your files and terminal are untouched.
          </p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="flex items-center gap-1.5 rounded-md bg-elevated px-3 py-1.5 text-[12px] text-text hover:bg-elevated-hover"
          >
            <RotateCw size={13} />
            Reload preview
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
