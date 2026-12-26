import type { loadPyodide as LoadPyodide } from "pyodide";
import { createPython } from "../adapters/python";
import { serve } from "./serve";

declare const BASE: string;

serve(async () => {
  // Pyodide supports module workers only, but Chromium will not start one in the sandbox.
  // It tells them apart by calling importScripts, which throws in a module worker.
  Object.assign(self, {
    importScripts: () => {
      throw new TypeError("This worker loads modules only.");
    },
  });
  const url = `${BASE}python/pyodide.mjs`;
  const { loadPyodide }: { loadPyodide: typeof LoadPyodide } = await import(url);
  return createPython(await loadPyodide({ indexURL: `${BASE}python/` }));
});
