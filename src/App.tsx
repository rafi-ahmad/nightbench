import { useState } from "react";
import { SandpackProvider } from "@codesandbox/sandpack-react";
import { IDELayout } from "./components/IDE/IDELayout";
import { WelcomeScreen } from "./components/IDE/NewProject/WelcomeScreen";
import { getTemplate } from "./ide/templates";
import { nightbenchTheme } from "./ide/sandpackTheme";
import { useExplorerStore } from "./store/useExplorerStore";
import { useTerminalStore } from "./store/useTerminalStore";
import type { ProjectConfig } from "./types";

export default function App() {
  // No project is loaded until the person actually creates one — no dummy
  // boilerplate is shown by default.
  const [project, setProject] = useState<ProjectConfig | null>(null);
  const [resetKey, setResetKey] = useState(0);

  function handleCreateProject(templateId: string, name: string) {
    useExplorerStore.getState().reset();
    useTerminalStore
      .getState()
      .reset(`Started a new ${getTemplate(templateId).label} project — real bundler, real dependencies.`);
    setProject({ templateId, name });
    setResetKey((k) => k + 1);
  }

  return (
    <div className="h-screen w-screen bg-[#0d0c10] p-4">
      {project === null ? (
        <WelcomeScreen onCreate={handleCreateProject} />
      ) : (
        <SandpackProviderShell
          key={`${project.templateId}-${resetKey}`}
          project={project}
          onCreateProject={handleCreateProject}
        />
      )}
    </div>
  );
}

function SandpackProviderShell({
  project,
  onCreateProject,
}: {
  project: ProjectConfig;
  onCreateProject: (templateId: string, name: string) => void;
}) {
  const template = getTemplate(project.templateId);

  return (
    <SandpackProvider
      className="h-full"
      style={{ height: "100%", width: "100%" }}
      template={template.sandpackTemplate}
      files={template.files}
      theme={nightbenchTheme}
      options={{
        visibleFiles: template.visibleFiles,
        activeFile: template.activeFile,
        autorun: true,
        recompileMode: "immediate",
      }}
    >
      <IDELayout projectName={project.name} templateLabel={template.label} onCreateProject={onCreateProject} />
    </SandpackProvider>
  );
}
