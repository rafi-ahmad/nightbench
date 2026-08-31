import { create } from "zustand";
import type { TerminalLine } from "../types";

let lineId = 0;
const nextLineId = () => `line-${lineId++}`;
let sessionId = 0;
const nextSessionId = () => `term-${sessionId++}`;

export interface TerminalSession {
  id: string;
  name: string;
  lines: TerminalLine[];
  cwd: string;
}

function makeWelcomeSession(text: string): TerminalSession {
  return {
    id: nextSessionId(),
    name: "1: bash",
    cwd: "/",
    lines: [{ id: nextLineId(), kind: "output", text }],
  };
}

interface TerminalState {
  sessions: TerminalSession[];
  activeSessionId: string;
  open: boolean;
  toggle: () => void;

  addSession: () => void;
  closeSession: (id: string) => void;
  setActiveSession: (id: string) => void;

  setCwd: (sessionId: string, path: string) => void;
  push: (sessionId: string, kind: TerminalLine["kind"], text: string) => void;
  clear: (sessionId: string) => void;
  reset: (welcomeText: string) => void;
}

const WELCOME_TEXT = "Nightbench terminal — real file system, real bundler. Type `help` to see commands.";

export const useTerminalStore = create<TerminalState>((set) => {
  const initial = makeWelcomeSession(WELCOME_TEXT);
  return {
    sessions: [initial],
    activeSessionId: initial.id,
    open: true,
    toggle: () => set((state) => ({ open: !state.open })),

    addSession: () =>
      set((state) => {
        const session = makeWelcomeSession(WELCOME_TEXT);
        session.name = `${state.sessions.length + 1}: bash`;
        return { sessions: [...state.sessions, session], activeSessionId: session.id, open: true };
      }),

    closeSession: (id) =>
      set((state) => {
        if (state.sessions.length === 1) return state; // always keep at least one
        const remaining = state.sessions.filter((s) => s.id !== id);
        const activeSessionId =
          state.activeSessionId === id ? remaining[remaining.length - 1].id : state.activeSessionId;
        return { sessions: remaining, activeSessionId };
      }),

    setActiveSession: (id) => set({ activeSessionId: id }),

    setCwd: (id, path) =>
      set((state) => ({
        sessions: state.sessions.map((s) => (s.id === id ? { ...s, cwd: path } : s)),
      })),

    push: (id, kind, text) =>
      set((state) => ({
        sessions: state.sessions.map((s) =>
          s.id === id ? { ...s, lines: [...s.lines, { id: nextLineId(), kind, text }] } : s
        ),
      })),

    clear: (id) =>
      set((state) => ({
        sessions: state.sessions.map((s) => (s.id === id ? { ...s, lines: [] } : s)),
      })),

    reset: (welcomeText) => {
      const session = makeWelcomeSession(welcomeText);
      set({ sessions: [session], activeSessionId: session.id });
    },
  };
});
