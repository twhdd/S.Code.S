// Fails when something the app ships has no licence notice in public/licenses.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { describe, expect, test } from "vitest";
import { EDITOR_ENTRIES, EDITOR_WORKER_ENTRIES, RUNNER_ENTRIES } from "./entries.mjs";

const root = path.resolve(fileURLToPath(import.meta.url), "../..");
const read = async (file) => (await readFile(path.join(root, file), "utf8")).replace(/\r\n/g, "\n");
const thirdParty = await read("public/licenses/third-party.txt");
const cpp = await read("public/licenses/cpp.txt");

// A section is a title between two bars of "=". cpp.txt also numbers its titles.
const BAR = "=".repeat(80);
const dotnet = await read("public/licenses/dotnet.txt");
const titles = [thirdParty, cpp, dotnet].flatMap((text) =>
  [...text.matchAll(new RegExp(`^${BAR}\\n(?:\\d+\\. )?(.+)\\n${BAR}$`, "gm"))].map((match) => match[1]),
);
const section = (name) => titles.find((title) => title === name || title.startsWith(`${name} `));

// Licence files that must be copied in word for word.
const FILES = {
  "monaco-editor": ["LICENSE", "ThirdPartyNotices.txt"],
  "@vscode/diff": ["LICENSE"],
  dompurify: ["LICENSE"],
  acorn: ["LICENSE"],
  "big-integer": ["LICENSE"],
  "node-sql-parser": ["LICENSE"],
  "sql.js": ["LICENSE"],
  idb: ["LICENSE"],
  zod: ["LICENSE"],
  next: ["license.md"],
  react: ["LICENSE"],
  "react-dom": ["LICENSE"],
  scheduler: ["LICENSE"],
  "@swc/helpers": ["LICENSE"],
  tailwindcss: ["LICENSE"],
  "@fontsource-variable/atkinson-hyperlegible-next": ["LICENSE"],
  "@fontsource-variable/bricolage-grotesque": ["LICENSE"],
  "@fontsource/commit-mono": ["LICENSE"],
};

// Shipped, but seen by neither the bundle check nor package.json.
const OTHERS = [
  "@yowasp/clang",
  "scheduler",
  "@swc/helpers",
  "tailwindcss",
  "react-server-dom-turbopack",
  "process",
  "core-js",
  "dompurify",
  "regenerator-runtime",
  "CPython",
  "Emscripten",
  "SQLite",
  "LLVM:",
  "wasi-libc",
  "codicons",
  "hiwire",
  "liblzma",
  "HACL*",
  "stackframe",
  "error-stack-parser",
  ".NET runtime",
  "Roslyn",
];

// Used only while the pages are built.
const BUILD_ONLY = ["react-markdown", "remark-gfm"];

async function bundled(entryPoints, format) {
  const { metafile } = await build({
    absWorkingDir: root,
    entryPoints,
    bundle: true,
    write: false,
    metafile: true,
    format,
    platform: "browser",
    outdir: "unused",
    loader: { ".ttf": "file" },
    logLevel: "error",
  });
  return Object.values(metafile.outputs)
    .flatMap((output) => Object.entries(output.inputs))
    .filter(([, input]) => input.bytesInOutput > 0)
    .map(([file]) => [...file.matchAll(/node_modules\/((?:@[^/]+\/)?[^/]+)/g)].pop()?.[1])
    .filter(Boolean);
}

describe("licence notices", () => {
  test("cover every package in the editor and runner bundles", async () => {
    const names = new Set([
      ...(await bundled(EDITOR_ENTRIES, "esm")),
      ...(await bundled(EDITOR_WORKER_ENTRIES, "iife")),
      ...(await bundled(RUNNER_ENTRIES, "iife")),
    ]);
    expect(names).toContain("monaco-editor");
    expect([...names].filter((name) => !section(name))).toEqual([]);
  }, 60_000);

  test("cover every runtime dependency and the other shipped parts", async () => {
    const { dependencies } = JSON.parse(await read("package.json"));
    const names = [...Object.keys(dependencies).filter((name) => !BUILD_ONLY.includes(name)), ...OTHERS];
    expect(names.filter((name) => !section(name))).toEqual([]);
  });

  test.each(Object.entries(FILES))("copy the licence of the installed %s", async (name, files) => {
    const { version } = JSON.parse(await read(`node_modules/${name}/package.json`));
    expect(titles).toContain(`${name} ${version}`);
    for (const file of files) {
      expect(thirdParty.includes((await read(`node_modules/${name}/${file}`)).trim()), file).toBe(true);
    }
  });

  // Pyodide 314.0.8 builds xz 5.2.2, and Next.js ships core-js 3.38.1.
  test("give the licences of the shipped core-js and liblzma versions", () => {
    expect(thirdParty).toContain("Copyright (c) 2014-2024 Denis Pushkarev\n");
    expect(thirdParty).toContain("liblzma is in the public domain.");
    expect(thirdParty).not.toContain("COPYING.0BSD");
  });

  // Emscripten 5.0.3, which builds Pyodide, ports bzip2 1.0.6.
  test("give the licence of the shipped bzip2 version", () => {
    expect(thirdParty).toContain("bzip2/libbzip2 version 1.0.6 of 6 September 2010");
    expect(thirdParty).not.toContain("bzip2/libbzip2 version 1.0.8");
  });

  test("have the text of every section", () => {
    expect(titles.filter((title) => title.includes("missing"))).toEqual([]);
    expect(thirdParty).not.toContain("TEXT NOT AVAILABLE");
  });
});
