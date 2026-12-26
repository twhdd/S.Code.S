// Builds the code runner into public/runner, which the static export then copies.
import { cp, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = path.resolve(fileURLToPath(import.meta.url), "../..");
const out = path.join(root, "public", "runner");

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

await build({
  absWorkingDir: root,
  entryPoints: {
    frame: "src/runner/frame.ts",
    "javascript.worker": "src/runner/workers/javascript.ts",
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
