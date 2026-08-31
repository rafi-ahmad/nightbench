import { FileCode2 } from "lucide-react";

export function EmptyState() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 text-text-faint">
      <FileCode2 size={32} strokeWidth={1.5} />
      <p className="text-sm">Select a file to start editing</p>
    </div>
  );
}
