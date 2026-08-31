import { useEffect, useRef } from "react";
import Editor, { type BeforeMount, type OnMount } from "@monaco-editor/react";
import { useActiveCode, useSandpack } from "@codesandbox/sandpack-react";
import { AutoTypings, LocalStorageCache } from "monaco-editor-auto-typings";
import { EmptyState } from "./EmptyState";
import { getMonacoLanguage } from "../../../ide/language";
import { useSettingsStore } from "../../../store/useSettingsStore";

const THEME_NAME = "nightbench";

const beforeMount: BeforeMount = (monaco) => {
  monaco.editor.defineTheme(THEME_NAME, {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment", foreground: "56545f", fontStyle: "italic" },
      { token: "keyword", foreground: "e8a33d" },
      { token: "string", foreground: "7fba8c" },
      { token: "number", foreground: "e0977e" },
      { token: "type", foreground: "7ea3e0" },
      { token: "type.identifier", foreground: "7ea3e0" },
      { token: "identifier", foreground: "e8e6e3" },
      { token: "delimiter", foreground: "8b899a" },
      // HTML / JSX tag markup
      { token: "tag", foreground: "e0977e" },
      { token: "metatag", foreground: "e0977e" },
      { token: "attribute.name", foreground: "e8c23d" },
      { token: "attribute.name.html", foreground: "e8c23d" },
      { token: "attribute.value", foreground: "7fba8c" },
      { token: "attribute.value.html", foreground: "7fba8c" },
      { token: "delimiter.html", foreground: "8b899a" },
      { token: "delimiter.xml", foreground: "8b899a" },
      // CSS
      { token: "attribute.value.css", foreground: "7fba8c" },
      { token: "attribute.name.css", foreground: "e8c23d" },
      // Semantic tokens (only painted when semanticHighlighting is on) —
      // this is what actually gets JS/TS/JSX close to VS Code's default
      // look, since VS Code's own JS/TS coloring leans on the same
      // tsserver-provided semantic classes rather than pure grammar rules.
      { token: "function", foreground: "8fb3e8" },
      { token: "function.declaration", foreground: "8fb3e8" },
      { token: "member", foreground: "8fb3e8" },
      { token: "parameter", foreground: "e8e6e3", fontStyle: "italic" },
      { token: "variable", foreground: "e8e6e3" },
      { token: "variable.readonly", foreground: "d8a6e0" },
      { token: "property", foreground: "d8a6e0" },
      { token: "class", foreground: "f0c674" },
      { token: "interface", foreground: "f0c674" },
      { token: "enumMember", foreground: "e0977e" },
      { token: "namespace", foreground: "7ea3e0" },
    ],
    colors: {
      "editor.background": "#16151a",
      "editor.foreground": "#e8e6e3",
      "editor.lineHighlightBackground": "#1c1b21",
      "editorLineNumber.foreground": "#56545f",
      "editorLineNumber.activeForeground": "#8b899a",
      "editorCursor.foreground": "#e8a33d",
      "editor.selectionBackground": "#e8a33d33",
      "editorIndentGuide.background": "#26252c",
      "editorIndentGuide.activeBackground": "#2e2d35",
      "editorBracketMatch.background": "#e8a33d22",
      "editorBracketMatch.border": "#e8a33d88",
      "editorBracketHighlight.foreground1": "#e8a33d",
      "editorBracketHighlight.foreground2": "#7ea3e0",
      "editorBracketHighlight.foreground3": "#7fba8c",
      "editorBracketHighlight.foreground4": "#e0977e",
      "scrollbarSlider.background": "#2e2d3580",
      "scrollbarSlider.hoverBackground": "#29282f",
    },
  });

  // Realistic JSX resolution — Monaco can't see a real node_modules, so we
  // tell its TS language service to treat .js/.jsx as JSX-capable too.
  const tsDefaults = monaco.languages.typescript.typescriptDefaults;
  const jsDefaults = monaco.languages.typescript.javascriptDefaults;
  for (const defaults of [tsDefaults, jsDefaults]) {
    defaults.setCompilerOptions({
      ...defaults.getCompilerOptions(),
      jsx: monaco.languages.typescript.JsxEmit.ReactJSX,
      allowJs: true,
      esModuleInterop: true,
      allowNonTsExtensions: true,
      moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
    });
  }
};

export function CodeEditor() {
  const { sandpack } = useSandpack();
  const { code, updateCode, readOnly } = useActiveCode();
  const fontSize = useSettingsStore((s) => s.fontSize);
  const tabSize = useSettingsStore((s) => s.tabSize);
  const wordWrap = useSettingsStore((s) => s.wordWrap);
  const minimap = useSettingsStore((s) => s.minimap);
  const autoTypings = useSettingsStore((s) => s.autoTypings);
  const semanticHighlighting = useSettingsStore((s) => s.semanticHighlighting);
  const autoTypingsRef = useRef<AutoTypings | null>(null);
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);

  const onMount: OnMount = (editor, monaco) => {
    autoTypingsRef.current?.dispose();
    autoTypingsRef.current = null;
    editorRef.current = editor;
    editor.updateOptions({
      fontFamily: "JetBrains Mono, ui-monospace, monospace",
      cursorBlinking: "smooth",
      smoothScrolling: true,
      bracketPairColorization: { enabled: true },
      guides: { bracketPairs: true, indentation: true },
      padding: { top: 12 },
    });

    if (autoTypings) {
      // Fetches real .d.ts declarations for whatever's imported (from
      // jsDelivr) so autocomplete understands your actual dependencies —
      // there's no real node_modules for Monaco to read types from otherwise.
      AutoTypings.create(editor, {
        monaco,
        sourceCache: new LocalStorageCache(),
        debounceDuration: 1500,
      })
        .then((instance) => {
          autoTypingsRef.current = instance as unknown as AutoTypings;
        })
        .catch(() => {
          /* best-effort — autocomplete still works without it */
        });
    }
  };

  useEffect(() => {
    return () => {
      autoTypingsRef.current?.dispose();
      autoTypingsRef.current = null;
    };
  }, []);

  useEffect(() => {
    editorRef.current?.updateOptions({
      fontSize,
      tabSize,
      insertSpaces: true,
      wordWrap: wordWrap ? "on" : "off",
      minimap: { enabled: minimap },
      "semanticHighlighting.enabled": semanticHighlighting,
    });
  }, [fontSize, tabSize, wordWrap, minimap, semanticHighlighting]);

  if (!sandpack.activeFile) {
    return <EmptyState />;
  }

  return (
    <Editor
      key={sandpack.activeFile}
      language={getMonacoLanguage(sandpack.activeFile)}
      value={code}
      theme={THEME_NAME}
      beforeMount={beforeMount}
      onMount={onMount}
      onChange={(value) => updateCode(value ?? "")}
      options={{
        automaticLayout: true,
        readOnly,
        fontSize,
        tabSize,
        insertSpaces: true,
        wordWrap: wordWrap ? "on" : "off",
        minimap: { enabled: minimap },
        "semanticHighlighting.enabled": semanticHighlighting,
      }}
    />
  );
}
