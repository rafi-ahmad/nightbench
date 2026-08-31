import { useEffect, useRef, useState } from "react";
import { File, Folder } from "lucide-react";

interface InlineCreateRowProps {
  kind: "file" | "folder";
  paddingLeft: number;
  onCommit: (name: string) => void;
  onCancel: () => void;
}

export function InlineCreateRow({ kind, paddingLeft, onCommit, onCancel }: InlineCreateRowProps) {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    ref.current?.focus();
  }, []);

  return (
    <div style={{ paddingLeft }} className="flex items-center gap-1.5 py-1 pr-2 text-[13px]">
      {kind === "folder" ? (
        <Folder size={14} className="shrink-0 text-accent-dim" />
      ) : (
        <File size={14} className="shrink-0 text-text-faint" />
      )}
      <input
        ref={ref}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={() => (value.trim() ? onCommit(value.trim()) : onCancel())}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            if (value.trim()) onCommit(value.trim());
            else onCancel();
          }
          if (e.key === "Escape") onCancel();
        }}
        placeholder={kind === "folder" ? "folder name" : "file name"}
        spellCheck={false}
        className="min-w-0 flex-1 rounded-sm border border-accent bg-base px-1 text-text outline-none"
      />
    </div>
  );
}
