// The browser bundles esbuild makes. Shared with the notices test, which checks what goes into them.
export const RUNNER_ENTRIES = {
  frame: "src/runner/frame.ts",
  "javascript.worker": "src/runner/workers/javascript.ts",
  "python.worker": "src/runner/workers/python.ts",
  "sql.worker": "src/runner/workers/sql.ts",
  "cpp.worker": "src/runner/workers/cpp.ts",
  "c.worker": "src/runner/workers/c.ts",
  "csharp.worker": "src/runner/workers/csharp.ts",
};
export const EDITOR_ENTRIES = { editor: "src/features/editor/monaco.ts" };
export const EDITOR_WORKER_ENTRIES = { "editor.worker": "node_modules/monaco-editor/esm/vs/editor/editor.worker.js" };
