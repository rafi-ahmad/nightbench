import { useState } from "react";
import { X } from "lucide-react";
import { PROJECT_TEMPLATES, getTemplate } from "../../../ide/templates";
import { TemplateGrid } from "./TemplateGrid";
import { useSettingsStore } from "../../../store/useSettingsStore";

interface NewProjectModalProps {
  onClose: () => void;
  onCreate: (templateId: string, projectName: string) => void;
}

export function NewProjectModal({ onClose, onCreate }: NewProjectModalProps) {
  const lastTemplateId = useSettingsStore((s) => s.lastTemplateId);
  const setLastTemplateId = useSettingsStore((s) => s.setLastTemplateId);
  const [templateId, setTemplateId] = useState(getTemplate(lastTemplateId).id);
  const template = PROJECT_TEMPLATES.find((t) => t.id === templateId)!;
  const [name, setName] = useState(template.defaultProjectName);

  function selectTemplate(id: string) {
    setTemplateId(id);
    setLastTemplateId(id);
    const next = PROJECT_TEMPLATES.find((t) => t.id === id)!;
    setName(next.defaultProjectName);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="flex max-h-[85vh] w-full max-w-lg flex-col rounded-lg border border-border bg-panel shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-border px-4 py-3">
          <h2 className="text-sm font-semibold text-text">New Project</h2>
          <button onClick={onClose} className="rounded p-1 text-text-faint hover:bg-elevated hover:text-text">
            <X size={16} />
          </button>
        </div>

        <div className="scrollbar-thin flex-1 overflow-y-auto p-4">
          <TemplateGrid
            templateId={templateId}
            name={name}
            onSelectTemplate={selectTemplate}
            onNameChange={setName}
          />
        </div>

        <div className="flex shrink-0 justify-end gap-2 border-t border-border px-4 py-3">
          <button
            onClick={onClose}
            className="rounded-md px-3 py-1.5 text-[13px] text-text-muted hover:bg-elevated hover:text-text"
          >
            Cancel
          </button>
          <button
            onClick={() => onCreate(templateId, name.trim() || template.defaultProjectName)}
            className="rounded-md bg-accent px-3 py-1.5 text-[13px] font-medium text-base hover:bg-accent-dim"
          >
            Create Project
          </button>
        </div>
      </div>
    </div>
  );
}
