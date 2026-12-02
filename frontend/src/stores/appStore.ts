import { create } from 'zustand';
import type { JvmSnapshot, CompilationResult, ExecutionResult } from '../types';

export interface ProjectFile {
  path: string;
  content: string;
}

const INITIAL_MAIN = `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, JVM Explorer!");\n    }\n}`;

interface AppState {
  snapshot: JvmSnapshot | null;
  compilationResult: CompilationResult | null;
  executionResult: ExecutionResult | null;
  code: string;
  files: ProjectFile[];
  activePath: string;
  connected: boolean;

  setSnapshot: (snapshot: JvmSnapshot) => void;
  setCompilationResult: (result: CompilationResult) => void;
  setExecutionResult: (result: ExecutionResult) => void;
  setCode: (code: string) => void;
  openFile: (path: string) => void;
  addClass: (qualifiedName: string) => string | null;
  setConnected: (connected: boolean) => void;
  clearData: () => void;
}

export const useStore = create<AppState>((set) => ({
  snapshot: null,
  compilationResult: null,
  executionResult: null,
  code: INITIAL_MAIN,
  files: [{ path: 'src/Main.java', content: INITIAL_MAIN }],
  activePath: 'src/Main.java',
  connected: false,

  setSnapshot: (snapshot) => set({ snapshot }),
  setCompilationResult: (result) => set({ compilationResult: result }),
  setExecutionResult: (result) => set({ executionResult: result }),
  setCode: (code) =>
    set((state) => ({
      code,
      files: state.files.map((file) =>
        file.path === state.activePath ? { ...file, content: code } : file,
      ),
    })),
  openFile: (path) =>
    set((state) => {
      const file = state.files.find((item) => item.path === path);
      if (!file) return state;
      return { activePath: path, code: file.content };
    }),
  addClass: (qualifiedName) => {
    const segments = qualifiedName.trim().split('.').filter(Boolean);
    const valid = segments.every((segment) => /^[A-Za-z_][A-Za-z0-9_]*$/.test(segment));
    if (!valid || segments.length === 0) return 'Use a class name like demo.Point';
    const className = segments[segments.length - 1];
    const path = `src/${segments.join('/')}.java`;
    let error: string | null = null;
    set((state) => {
      if (state.files.some((file) => file.path === path)) {
        error = `${path} already exists`;
        return state;
      }
      const content =
        segments.length === 1
          ? `public class ${className} {\n    \n}\n`
          : `package ${segments.slice(0, -1).join('.')};\n\npublic class ${className} {\n    \n}\n`;
      return {
        files: [...state.files, { path, content }].sort((a, b) => a.path.localeCompare(b.path)),
        activePath: path,
        code: content,
      };
    });
    return error;
  },
  setConnected: (connected) => set({ connected }),
  clearData: () => set({ snapshot: null, compilationResult: null, executionResult: null }),
}));
