// Builds Monaco into public/editor, outside the app bundle, so it loads only on lesson pages.
import { rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = path.resolve(fileURLToPath(import.meta.url), "../..");
const out = path.join(root, "public", "editor");
const shared = {
  absWorkingDir: root,
  outdir: out,
  bundle: true,
  platform: "browser",
  target: "es2022",
  minify: true,
  legalComments: "linked",
  loader: { ".ttf": "file" },
};

await rm(out, { recursive: true, force: true });
await build({ ...shared, entryPoints: { editor: "src/features/editor/monaco.ts" }, format: "esm" });
await build({
  ...shared,
  entryPoints: { "editor.worker": "node_modules/monaco-editor/esm/vs/editor/editor.worker.js" },
  format: "iife",
});
