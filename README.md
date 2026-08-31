# Nightbench — Real Browser IDE

A real, working, in-browser IDE — not a mockup. Pick a project template (React, Vite + React, Vue, plain HTML/CSS/JS, and more), edit real files with Monaco, and watch a real bundler install real npm dependencies and render a real live preview, all client-side. Built with React, TypeScript, Tailwind CSS, Monaco, Zustand, and [Sandpack](https://sandpack.codesandbox.io/) (CodeSandbox's open-source in-browser bundler).

Use it to build coding platforms, interactive docs/playgrounds, take-home test tools, internal prototyping tools, or a portfolio piece that shows off a genuinely functional dev environment.

## What's included

- **A real start screen** — the app opens on a welcome/template picker, not a pre-loaded dummy project. You choose a template and name before anything loads.
- **Real project creation** — a "New Project" flow (from the welcome screen or the top bar) spins up an actual working project: HTML/CSS/JS, Vanilla JS/TS, React, React + TS, Vite + React (JS/TS), Vue 3, a Node API (Express — the backend half of a MERN-style stack), or a plain Node script. Each one is a real Sandpack bundler preset, and the React/Vite templates use a real `src/` + `public/` layout matching what `npm create vite` / `create-react-app` actually scaffold (not Sandpack's flattened default). No file opens automatically — click one in the sidebar, same as opening a folder in a real editor.
- **A real, toggleable sidebar** — collapse it from the top bar or from its own header, same as VS Code's `Ctrl+B`. Panels (sidebar/preview/terminal) stay mounted and just collapse/expand — they don't unmount, so toggling never resets the live preview or terminal state.
- **Real dependencies, honestly represented, in their own bounded section** — Sandpack never writes a real `node_modules` to disk (see below), so instead of faking one, the sidebar shows a live, independently-scrolling **dependencies** list read straight from your real `package.json`.
- **Real live preview** — a genuine bundler (esbuild-based) fetches your real dependencies from npm and renders your actual code in a sandboxed iframe, with hot reload, real compile errors, and a real error overlay.
- **Real file/folder explorer** — create, rename, delete, and collapse/expand files and folders like VS Code, via toolbar buttons, right-click context menus, or inline rename. Backed directly by the bundler's real file system — no mock data layer in between.
- **Multiple real terminals** — open more with the `+` button, close them individually, each with its own history and working directory (all sharing the same real file system). A shell-like command layer: `cd`, `pwd`, `ls`, `cat`, `echo`, `touch`, `mkdir`, `rm [-r]`, `mv`, `open`, command history (↑/↓), plus:
  - For Vite/Node projects, Sandpack runs a real Node.js runtime in the browser ([`@codesandbox/nodebox`](https://www.npmjs.com/package/@codesandbox/nodebox)) — the terminal mirrors its **actual stdout**, i.e. the real `npm install` / `vite` process output, not synthesized text.
  - `npm install <pkg>[@version] [-D]` really adds it to `package.json` and explicitly triggers + awaits a real recompile, reporting genuine success/failure rather than assuming it worked.
  - Runtime errors thrown by your running app (not just compile errors) are mirrored into the terminal too, not just shown in the preview's own overlay.
- **Real, VS Code-flavored editing** — bracket-pair colorization, proper tag/attribute/delimiter theme colors for HTML/JSX, and **real type-aware autocomplete**: [`monaco-editor-auto-typings`](https://www.npmjs.com/package/monaco-editor-auto-typings) fetches actual `.d.ts` declarations for whatever you import (from jsDelivr), so IntelliSense understands your real dependencies even though there's no real `node_modules` for Monaco to read from. Toggleable in Settings.
- **Settings** — font size, tab size, word wrap, minimap, and the auto-typings toggle, all live-applied to the editor.
- **Download your project** — export the current file tree as a real `.zip` any time.
- **Tabbed Monaco editor** — full VS Code editing engine, custom "Nightbench" syntax theme, dark/light mode.
- **Resizable panels** — drag to resize sidebar, editor, preview, and terminal (`react-resizable-panels`).

## Quick start

```bash
npm install
npm run dev
```

Open the printed local URL. Use **New Project** in the top bar to switch templates, edit any file on the left, and watch the preview update for real.

## How the "real" part works

[Sandpack](https://sandpack.codesandbox.io/) runs a real dependency resolver + bundler in the browser and executes your code in a sandboxed iframe — the same engine behind CodeSandbox's embeds. That means:

- Editing a file, adding a dependency via the terminal, or creating a new file all mutate Sandpack's real in-memory file system (`useSandpack()` from `@codesandbox/sandpack-react`), which is the single source of truth — our sidebar/tabs/terminal are all thin views over it, not a separate mock store.
- Because the bundler fetches real packages from npm, **an internet connection is required** for dependency installs and preview rendering, same as CodeSandbox itself.
- Empty folders are the one thing Sandpack doesn't model (it only tracks file paths) — those are tracked as a small "virtual folder" list in `src/store/useExplorerStore.ts` and merged into the tree until a real file is added inside them.

**What this does not include:**

- **`node_modules` / `package-lock.json` in the file tree.** Sandpack doesn't run a real `npm install` to disk — it resolves and fetches dependency code directly from npm and bundles it in-memory, so there's never a real `node_modules` folder or lockfile to show (CodeSandbox's own embeds work the same way). Your `package.json` *is* the real, editable source of truth for dependencies — the sidebar shows it under a **dependencies** section, sourced live from `package.json`, instead of pretending a `node_modules` folder exists. The only way to get an actual on-disk `node_modules` in a browser IDE is [WebContainers](https://webcontainers.io) (StackBlitz's proprietary, licensed runtime) or a real backend — out of scope for a client-only app.
- **A live-updating "open in new tab."** There used to be a button for this via Sandpack's CodeSandbox integration, but CodeSandbox now rejects anonymous sandbox creation (`"Anonymous users are not allowed to create devboxes"`), so it's been removed rather than ship a broken button. The underlying reason it was never going to be fully "real" anyway: the preview runs inside a cross-origin sandboxed iframe by design (that's what makes it safe to execute arbitrary user code), so there's no stable URL you could open directly in a new tab — a plain `window.open(iframe.src)` would just show a blank bundler shell with none of your code.
- **A full MERN stack running end-to-end in one project.** The **Node API (Express)** template is a real, working Express backend (uses Sandpack's real in-browser Node.js runtime), but Sandpack's browser bundler (for React/Vite) and its Node runtime (for Express) are different execution engines — they can't be combined into one project the way a real MERN dev setup runs frontend and backend together. There's also no real MongoDB to connect to from inside the sandboxed runtime; swap in your own MongoDB Atlas connection string via Mongoose when you're ready to persist data, same as you would locally.
- Compiled/backend languages (Java, Python, etc.) can't run in a browser at all — that needs a real server or container runtime. If you want to add that later, wire the terminal's command parser (`src/ide/shell.ts`) to call your own backend/code-execution API; the front-end plumbing (file system, editor, terminal UI) is already real and ready to connect to one.

## Recent fixes

- **Preview panel crash on toggle** — collapsing the preview panel to 0px and re-expanding it could leave Sandpack's iframe in a bad state and crash the whole app. The panel now remounts fresh on every re-expand, and is wrapped in an error boundary (`PreviewErrorBoundary`) so any remaining crash shows a one-click "Reload preview" instead of a blank app.
- **"Open in new tab" / devbox error** — if you're still seeing `"Anonymous users are not allowed to create devboxes"`, you're looking at an old deployed build. That button was already removed from this codebase (see the note in `PreviewPane.tsx` and above) — rebuild and redeploy from this project to pick that up. It can't be brought back working: CodeSandbox requires auth to create a sandbox for it, and the preview iframe is cross-origin/sandboxed by design so there's no stable URL to open standalone anyway.
- **Closer-to-VS-Code coloring** — Monaco's default JS/TS/JSX highlighting is grammar-only; VS Code's is semantic-highlighting-driven. Added a "Semantic highlighting" setting (on by default) plus theme rules for function/parameter/property/class tokens, which is the actual lever that closes most of that gap. It won't be pixel-identical to VS Code — Monaco doesn't run VS Code's TextMate grammars — but it's noticeably closer than plain syntax coloring.
- **Settings now persist** across reloads (localStorage), and a new "last template used" preference makes the welcome screen and New Project modal default to whatever template you picked last instead of always defaulting to React.
- **MERN Stack template added** — a real, live React frontend (runs in the Preview panel like any other template) plus a real Express + Mongoose API scaffold in `server/`. As explained in `server/README.md` in the generated project, the two can't run in the same browser tab (different execution engines, no in-browser MongoDB) — you run `server/` locally against a real MongoDB URI, same tradeoff as the existing Node API template.

## Customizing

**Add or edit project templates** — `src/ide/templates.ts`. Each entry maps to a real Sandpack bundler preset (`static`, `vanilla`, `vanilla-ts`, `react`, `react-ts`, `vite-react`, `vite-react-ts`, `vue`, `node`, plus Sandpack also supports `svelte`, `angular`, `nextjs`, `astro` if you want to add more).

**Colors** — everything is driven by CSS variables in `src/index.css` under `@theme`, and mirrored for Sandpack's preview/console chrome in `src/ide/sandpackTheme.ts`.

**Monaco theme** — `src/components/IDE/EditorArea/CodeEditor.tsx` (`beforeMount`).

**Terminal commands** — extend `runShellCommand` in `src/ide/shell.ts`.

**State** — explorer UI state (collapsed folders, virtual folders, rename/create-in-progress) lives in `src/store/useExplorerStore.ts`; terminal history lives in `src/store/useTerminalStore.ts`. All actual file content lives in Sandpack, not in these stores.

## Project structure

```
src/
  App.tsx                     # SandpackProvider + project switching
  ide/
    templates.ts               # project template registry (real Sandpack presets)
    fileTree.ts                # flat paths -> nested tree, path helpers
    language.ts                 # extension -> Monaco language / icon color
    shell.ts                    # terminal command interpreter
    sandpackTheme.ts             # Nightbench-matched Sandpack theme
  components/IDE/
    IDELayout.tsx
    TopBar.tsx                   # new project / download / preview toggle / theme
    StatusBar.tsx
    Sidebar/                     # real file tree: CRUD, collapse, context menu
    EditorArea/                  # tabs + Monaco, bound to Sandpack's active file
    Preview/PreviewPane.tsx      # real live preview (SandpackPreview)
    Terminal/Terminal.tsx        # real shell + live console mirror
    NewProject/NewProjectModal.tsx
    common/                      # ContextMenu, InlineCreateRow
  store/
    useExplorerStore.ts         # explorer UI state only
    useTerminalStore.ts         # terminal line history
  types.ts
```

## Tech stack

- React 19 + TypeScript
- Tailwind CSS v4
- `@codesandbox/sandpack-react` (real bundler, dependency resolution, live preview)
- `@monaco-editor/react`
- `zustand`
- `react-resizable-panels`
- `jszip` + `file-saver` (project export)
- `lucide-react` (icons)

## License

See `LICENSE.txt`. Personal/single-project use is included with your purchase. For use across multiple client projects or products, see the extended license option.

---

Questions or customization requests? Reach out via the contact link on the product page.
