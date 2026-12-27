// Builds the code runner into public/runner, which the static export then copies.
import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runLLVM } from "@yowasp/clang";
import { build } from "esbuild";
import { buildHeaders } from "./cpp-headers.mjs";

const root = path.resolve(fileURLToPath(import.meta.url), "../..");
const out = path.join(root, "public", "runner");

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

await build({
  absWorkingDir: root,
  entryPoints: {
    frame: "src/runner/frame.ts",
    "javascript.worker": "src/runner/workers/javascript.ts",
    "python.worker": "src/runner/workers/python.ts",
    "sql.worker": "src/runner/workers/sql.ts",
    "cpp.worker": "src/runner/workers/cpp.ts",
  },
  outdir: out,
  bundle: true,
  format: "iife",
  platform: "browser",
  target: "es2022",
  minify: true,
  legalComments: "linked",
});

await cp(path.join(root, "src/runner/index.html"), path.join(out, "index.html"));

// The language runtimes come from the pinned packages, never from a CDN.
const RUNTIMES = {
  python: ["pyodide", ["pyodide.mjs","pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"]],
  sql: ["sql.js/dist", ["sql-wasm.js", "sql-wasm.wasm"]],
};
for (const [folder, [source, files]] of Object.entries(RUNTIMES)) {
  for (const file of files) {
    await cp(path.join(root, "node_modules", source, file), path.join(out, folder, file));
  }
}

// The C++ toolchain, and the standard headers compiled once here so learners don't wait for them.
await cp(path.join(root, "node_modules/@yowasp/clang/gen"), path.join(out, "cpp"), { recursive: true });
const headers = await buildHeaders((args, files, options) => runLLVM(args, files, { fetchProgress: () => {}, ...options }));
for (const [name, bytes] of Object.entries(headers)) {
  await writeFile(path.join(out, "cpp", name), bytes);
}
