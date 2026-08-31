import type { ProjectTemplate } from "../types";

/** A small original placeholder icon (not a copy of any framework's brand logo). */
const PLACEHOLDER_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">\n' +
  '  <rect x="4" y="4" width="24" height="24" rx="6" fill="#e8a33d"/>\n' +
  '  <path d="M11 21 L16 9 L21 21" stroke="#16151a" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>\n' +
  "</svg>\n";

const APP_CSS =
  ".app {\n" +
  "  max-width: 640px;\n" +
  "  margin: 3rem auto;\n" +
  "  padding: 0 1.5rem;\n" +
  "  font-family: inherit;\n" +
  "  text-align: center;\n" +
  "}\n\n" +
  ".app h1 {\n" +
  "  font-size: 2rem;\n" +
  "}\n";

const INDEX_CSS =
  ":root {\n" +
  "  color-scheme: light dark;\n" +
  "  font-family: system-ui, -apple-system, sans-serif;\n" +
  "}\n\n" +
  "body {\n" +
  "  margin: 0;\n" +
  "}\n";

/**
 * Every entry here maps to a real Sandpack bundler preset, so choosing a
 * template spins up a real dependency graph + real bundler + real live
 * preview — not a mock. For React/Vite templates, `files` restructures
 * Sandpack's flat default file set into the real src/ + public/ layout that
 * `npm create vite` / `create-react-app` actually scaffold — the old default
 * paths are kept (Sandpack merges rather than replaces) but marked `hidden`
 * so they don't clutter the sidebar as duplicates.
 */
export const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: "html-css-js",
    label: "HTML / CSS / JS",
    description: "A plain static site — no build step, just the browser.",
    sandpackTemplate: "static",
    activeFile: "/index.html",
    visibleFiles: ["/index.html", "/styles.css"],
    defaultProjectName: "my-site",
  },
  {
    id: "vanilla-js",
    label: "Vanilla JavaScript",
    description: "A minimal JS project bundled for real by esbuild.",
    sandpackTemplate: "vanilla",
    activeFile: "/index.js",
    visibleFiles: ["/index.js", "/index.html"],
    defaultProjectName: "vanilla-app",
  },
  {
    id: "vanilla-ts",
    label: "Vanilla TypeScript",
    description: "Same as above, with real TypeScript type-checking.",
    sandpackTemplate: "vanilla-ts",
    activeFile: "/index.ts",
    visibleFiles: ["/index.ts", "/index.html"],
    defaultProjectName: "vanilla-ts-app",
  },
  {
    id: "react",
    label: "React",
    description: "Classic create-react-app-style setup, real npm React.",
    sandpackTemplate: "react",
    files: {
      "/App.js": { code: "", hidden: true },
      "/index.js": { code: "", hidden: true },
      "/styles.css": { code: "", hidden: true },
      "/src/index.css": INDEX_CSS,
      "/src/App.css": APP_CSS,
      "/src/App.js": "import \"./App.css\";\n\nexport default function App() {\n  return (\n    <div className=\"app\">\n      <h1>Hello world</h1>\n    </div>\n  );\n}\n",
      "/src/index.js":
        "import React, { StrictMode } from \"react\";\n" +
        "import { createRoot } from \"react-dom/client\";\n" +
        "import \"./index.css\";\n" +
        "import App from \"./App\";\n\n" +
        "const root = createRoot(document.getElementById(\"root\"));\n" +
        "root.render(\n" +
        "  <StrictMode>\n" +
        "    <App />\n" +
        "  </StrictMode>\n" +
        ");\n",
    },
    activeFile: "/src/App.js",
    visibleFiles: ["/src/App.js", "/public/index.html"],
    defaultProjectName: "my-react-app",
  },
  {
    id: "react-ts",
    label: "React + TypeScript",
    description: "React with real TS type-checking in the editor.",
    sandpackTemplate: "react-ts",
    files: {
      "/App.tsx": { code: "", hidden: true },
      "/index.tsx": { code: "", hidden: true },
      "/styles.css": { code: "", hidden: true },
      "/src/index.css": INDEX_CSS,
      "/src/App.css": APP_CSS,
      "/src/App.tsx":
        "import \"./App.css\";\n\nexport default function App(): JSX.Element {\n  return (\n    <div className=\"app\">\n      <h1>Hello world</h1>\n    </div>\n  );\n}\n",
      "/src/index.tsx":
        "import React, { StrictMode } from \"react\";\n" +
        "import { createRoot } from \"react-dom/client\";\n" +
        "import \"./index.css\";\n" +
        "import App from \"./App\";\n\n" +
        "const root = createRoot(document.getElementById(\"root\") as HTMLElement);\n" +
        "root.render(\n" +
        "  <StrictMode>\n" +
        "    <App />\n" +
        "  </StrictMode>\n" +
        ");\n",
    },
    activeFile: "/src/App.tsx",
    visibleFiles: ["/src/App.tsx", "/public/index.html"],
    defaultProjectName: "my-react-ts-app",
  },
  {
    id: "vite-react",
    label: "Vite + React",
    description: "Real Vite config, real esbuild pipeline, React fast refresh.",
    sandpackTemplate: "vite-react",
    files: {
      "/App.jsx": { code: "", hidden: true },
      "/index.jsx": { code: "", hidden: true },
      "/styles.css": { code: "", hidden: true },
      "/public/vite.svg": PLACEHOLDER_SVG,
      "/src/index.css": INDEX_CSS,
      "/src/App.css": APP_CSS,
      "/src/assets/react.svg": PLACEHOLDER_SVG,
      "/src/App.jsx": "import \"./App.css\";\n\nexport default function App() {\n  return (\n    <div className=\"app\">\n      <h1>Hello world</h1>\n    </div>\n  );\n}\n",
      "/src/main.jsx":
        "import { StrictMode } from \"react\";\n" +
        "import { createRoot } from \"react-dom/client\";\n" +
        "import \"./index.css\";\n" +
        "import App from \"./App\";\n\n" +
        "const root = createRoot(document.getElementById(\"root\"));\n" +
        "root.render(\n" +
        "  <StrictMode>\n" +
        "    <App />\n" +
        "  </StrictMode>\n" +
        ");\n",
      "/index.html":
        "<!DOCTYPE html>\n" +
        '<html lang="en">\n' +
        "  <head>\n" +
        '    <meta charset="UTF-8" />\n' +
        '    <link rel="icon" type="image/svg+xml" href="/vite.svg" />\n' +
        '    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n' +
        "    <title>Vite + React</title>\n" +
        "  </head>\n" +
        "  <body>\n" +
        '    <div id="root"></div>\n' +
        '    <script type="module" src="/src/main.jsx"></script>\n' +
        "  </body>\n" +
        "</html>\n",
    },
    activeFile: "/src/App.jsx",
    visibleFiles: ["/src/App.jsx", "/index.html", "/vite.config.js"],
    defaultProjectName: "vite-react-app",
  },
  {
    id: "vite-react-ts",
    label: "Vite + React + TypeScript",
    description: "Vite + React with real TypeScript checking end to end.",
    sandpackTemplate: "vite-react-ts",
    files: {
      "/App.tsx": { code: "", hidden: true },
      "/index.tsx": { code: "", hidden: true },
      "/styles.css": { code: "", hidden: true },
      "/vite-env.d.ts": { code: "", hidden: true },
      "/public/vite.svg": PLACEHOLDER_SVG,
      "/src/vite-env.d.ts": '/// <reference types="vite/client" />\n',
      "/src/index.css": INDEX_CSS,
      "/src/App.css": APP_CSS,
      "/src/assets/react.svg": PLACEHOLDER_SVG,
      "/src/App.tsx":
        "export default function App() {\n  return (\n    <div className=\"app\">\n      <h1>Hello world</h1>\n    </div>\n  );\n}\n",
      "/src/main.tsx":
        "import { StrictMode } from \"react\";\n" +
        "import { createRoot } from \"react-dom/client\";\n" +
        "import \"./index.css\";\n" +
        "import App from \"./App\";\n\n" +
        "createRoot(document.getElementById(\"root\") as HTMLElement).render(\n" +
        "  <StrictMode>\n" +
        "    <App />\n" +
        "  </StrictMode>\n" +
        ");\n",
      "/index.html":
        "<!DOCTYPE html>\n" +
        '<html lang="en">\n' +
        "  <head>\n" +
        '    <meta charset="UTF-8" />\n' +
        '    <link rel="icon" type="image/svg+xml" href="/vite.svg" />\n' +
        '    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n' +
        "    <title>Vite + React + TS</title>\n" +
        "  </head>\n" +
        "  <body>\n" +
        '    <div id="root"></div>\n' +
        '    <script type="module" src="/src/main.tsx"></script>\n' +
        "  </body>\n" +
        "</html>\n",
    },
    activeFile: "/src/App.tsx",
    visibleFiles: ["/src/App.tsx", "/index.html", "/vite.config.ts"],
    defaultProjectName: "vite-react-ts-app",
  },
  {
    id: "vue",
    label: "Vue 3",
    description: "Single-file components, real Vue compiler.",
    sandpackTemplate: "vue",
    activeFile: "/src/App.vue",
    visibleFiles: ["/src/App.vue"],
    defaultProjectName: "my-vue-app",
  },
  {
    id: "mern",
    label: "MERN Stack",
    description: "React frontend (runs live here) + an Express/Mongoose API scaffold alongside it.",
    // Sandpack's in-browser bundler (for the React half) and its in-browser
    // Node runtime (for the Express half) are two different execution
    // engines and can't run together as one live project — see the
    // "Node API (Express)" template and the README for why. This template
    // is honest about that: the React app in src/ runs for real in the
    // Preview panel, and server/ is a real, working Express + Mongoose
    // scaffold you copy out and run with `node` once you have a MongoDB
    // URI — not a live-connected backend inside this tab.
    sandpackTemplate: "react",
    files: {
      "/App.js": { code: "", hidden: true },
      "/index.js": { code: "", hidden: true },
      "/styles.css": { code: "", hidden: true },
      "/src/index.css": INDEX_CSS,
      "/src/App.css": APP_CSS,
      "/src/App.js":
        "import { useEffect, useState } from \"react\";\n" +
        "import \"./App.css\";\n\n" +
        "// Swap this for your deployed/local API origin — this sandbox's bundler\n" +
        "// can't reach the Express server in server/ (see server/README.md).\n" +
        "const API_BASE = \"http://localhost:4000\";\n\n" +
        "export default function App() {\n" +
        "  const [todos, setTodos] = useState([]);\n" +
        "  const [error, setError] = useState(null);\n\n" +
        "  useEffect(() => {\n" +
        "    fetch(`${API_BASE}/todos`)\n" +
        "      .then((res) => res.json())\n" +
        "      .then(setTodos)\n" +
        "      .catch(() => setError(\"Couldn't reach the API — run the server in server/ locally, see server/README.md.\"));\n" +
        "  }, []);\n\n" +
        "  return (\n" +
        "    <div className=\"app\">\n" +
        "      <h1>MERN Todos</h1>\n" +
        "      {error && <p style={{ color: \"#e0977e\" }}>{error}</p>}\n" +
        "      <ul style={{ textAlign: \"left\" }}>\n" +
        "        {todos.map((t) => (\n" +
        "          <li key={t._id ?? t.id}>{t.text}</li>\n" +
        "        ))}\n" +
        "      </ul>\n" +
        "    </div>\n" +
        "  );\n" +
        "}\n",
      "/src/index.js":
        "import React, { StrictMode } from \"react\";\n" +
        "import { createRoot } from \"react-dom/client\";\n" +
        "import \"./index.css\";\n" +
        "import App from \"./App\";\n\n" +
        "const root = createRoot(document.getElementById(\"root\"));\n" +
        "root.render(\n" +
        "  <StrictMode>\n" +
        "    <App />\n" +
        "  </StrictMode>\n" +
        ");\n",
      "/server/package.json": JSON.stringify(
        {
          name: "mern-server",
          version: "1.0.0",
          main: "index.js",
          scripts: { start: "node index.js" },
          dependencies: { express: "^4.19.2", mongoose: "^8.5.0", cors: "^2.8.5", dotenv: "^16.4.5" },
        },
        null,
        2
      ),
      "/server/index.js":
        "require(\"dotenv\").config();\n" +
        "const express = require(\"express\");\n" +
        "const cors = require(\"cors\");\n" +
        "const mongoose = require(\"mongoose\");\n\n" +
        "const app = express();\n" +
        "app.use(cors());\n" +
        "app.use(express.json());\n\n" +
        "const Todo = mongoose.model(\"Todo\", new mongoose.Schema({ text: String, done: { type: Boolean, default: false } }));\n\n" +
        "app.get(\"/todos\", async (req, res) => res.json(await Todo.find()));\n\n" +
        "app.post(\"/todos\", async (req, res) => {\n" +
        "  const todo = await Todo.create({ text: req.body.text });\n" +
        "  res.status(201).json(todo);\n" +
        "});\n\n" +
        "const PORT = process.env.PORT || 4000;\n" +
        "mongoose\n" +
        "  .connect(process.env.MONGODB_URI)\n" +
        "  .then(() => app.listen(PORT, () => console.log(`API listening on port ${PORT}`)))\n" +
        "  .catch((err) => console.error(\"MongoDB connection failed:\", err.message));\n",
      "/server/.env.example": "MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<db>\nPORT=4000\n",
      "/server/README.md":
        "# MERN server (run outside this sandbox)\n\n" +
        "This sandbox's bundler runs the React app in `src/` live in the Preview panel, " +
        "but it can't also run this Express server in the same tab — they're different " +
        "execution engines. To use this half for real:\n\n" +
        "1. Copy the `server/` folder out (or `npm run` **Download** in the top bar to get the whole project).\n" +
        "2. `cd server && npm install`\n" +
        "3. Copy `.env.example` to `.env` and fill in a real MongoDB Atlas connection string.\n" +
        "4. `npm start`, then point `API_BASE` in `src/App.js` at it (default `http://localhost:4000`).\n",
    },
    activeFile: "/src/App.js",
    visibleFiles: ["/src/App.js", "/server/index.js", "/public/index.html"],
    defaultProjectName: "my-mern-app",
  },
  {
    id: "express-api",
    label: "Node API (Express)",
    description: "A real Express server — the backend half of a MERN-style stack.",
    sandpackTemplate: "node",
    files: {
      "/package.json": JSON.stringify(
        {
          name: "express-api",
          version: "1.0.0",
          main: "index.js",
          scripts: { start: "node index.js" },
          dependencies: { express: "^4.19.2" },
        },
        null,
        2
      ),
      "/index.js":
        "const express = require(\"express\");\n" +
        "const app = express();\n" +
        "app.use(express.json());\n\n" +
        "// In-memory data — swap this for a real MongoDB connection (e.g. via\n" +
        "// Mongoose + your own MongoDB Atlas URI) once you're ready to persist data.\n" +
        "let todos = [{ id: 1, text: \"Learn Express\", done: false }];\n\n" +
        "app.get(\"/\", (req, res) => res.send(\"API is running. Try GET /todos\"));\n\n" +
        "app.get(\"/todos\", (req, res) => res.json(todos));\n\n" +
        "app.post(\"/todos\", (req, res) => {\n" +
        "  const todo = { id: Date.now(), text: req.body.text, done: false };\n" +
        "  todos.push(todo);\n" +
        "  res.status(201).json(todo);\n" +
        "});\n\n" +
        "const PORT = process.env.PORT || 3000;\n" +
        "app.listen(PORT, () => console.log(`API listening on port ${PORT}`));\n",
    },
    activeFile: "/index.js",
    visibleFiles: ["/index.js", "/package.json"],
    defaultProjectName: "express-api",
  },
  {
    id: "node",
    label: "Node.js",
    description: "A real Node script environment (console output only, no DOM).",
    sandpackTemplate: "node",
    activeFile: "/index.js",
    visibleFiles: ["/index.js"],
    defaultProjectName: "node-script",
  },
];

export function getTemplate(id: string): ProjectTemplate {
  return (
    PROJECT_TEMPLATES.find((t) => t.id === id) ?? PROJECT_TEMPLATES.find((t) => t.id === "react") ?? PROJECT_TEMPLATES[0]
  );
}
