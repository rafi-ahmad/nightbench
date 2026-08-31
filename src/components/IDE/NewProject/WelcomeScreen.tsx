import { useState } from "react";
import { CodeXml } from "lucide-react";
import { PROJECT_TEMPLATES, getTemplate } from "../../../ide/templates";
import { TemplateGrid } from "./TemplateGrid";
import { useSettingsStore } from "../../../store/useSettingsStore";

interface WelcomeScreenProps {
  onCreate: (templateId: string, projectName: string) => void;
}

export function WelcomeScreen({ onCreate }: WelcomeScreenProps) {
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
    <div
      data-theme="dark"
      className="flex h-full w-full items-center justify-center overflow-y-auto bg-base p-6 text-text"
    >
      <div className="w-full max-w-xl rounded-lg border border-border bg-panel p-6 shadow-2xl">
        <div className="mb-1 flex items-center gap-2">
          <CodeXml size={22} className="text-accent" />
          <h1 className="text-lg font-semibold text-text">Nightbench</h1>
        </div>
        <p className="mb-5 text-[13px] text-text-muted">
          Pick a template to spin up a real project — real bundler, real dependencies, real live preview.
        </p>

        <TemplateGrid templateId={templateId} name={name} onSelectTemplate={selectTemplate} onNameChange={setName} />

        <button
          onClick={() => onCreate(templateId, name.trim() || template.defaultProjectName)}
          className="mt-5 w-full rounded-md bg-accent px-3 py-2 text-[13px] font-medium text-base hover:bg-accent-dim"
        >
          Create Project
        </button>
      </div>
    </div>
  );
}
