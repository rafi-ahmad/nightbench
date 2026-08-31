import { PROJECT_TEMPLATES } from "../../../ide/templates";

interface TemplateGridProps {
  templateId: string;
  name: string;
  onSelectTemplate: (id: string) => void;
  onNameChange: (name: string) => void;
}

export function TemplateGrid({ templateId, name, onSelectTemplate, onNameChange }: TemplateGridProps) {
  return (
    <div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {PROJECT_TEMPLATES.map((t) => (
          <button
            key={t.id}
            onClick={() => onSelectTemplate(t.id)}
            className={`rounded-md border p-3 text-left transition-colors ${
              t.id === templateId
                ? "border-accent bg-accent-soft"
                : "border-border bg-elevated hover:border-border-soft hover:bg-elevated-hover"
            }`}
          >
            <div className="text-[13px] font-medium text-text">{t.label}</div>
            <div className="mt-0.5 text-[11px] text-text-muted">{t.description}</div>
          </button>
        ))}
      </div>

      <label className="mt-4 block text-[11px] font-semibold uppercase tracking-wider text-text-faint">
        Project name
      </label>
      <input
        value={name}
        onChange={(e) => onNameChange(e.target.value)}
        spellCheck={false}
        className="mt-1 w-full rounded-md border border-border bg-elevated px-3 py-2 text-[13px] text-text outline-none focus:border-accent"
      />
    </div>
  );
}
