import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import os, { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import { NATIVE_FILES as HELPERS, packageRelease } from "./package.mjs";

const repo = path.resolve(fileURLToPath(import.meta.url), "../..");

// A fresh clone has no helpers until "npm start" has built them. Asked inside a test, not at load time,
// because another test file builds the sandbox helper into its real folder during the run.
function skipWithoutHelpers(skip) {
  const missing = process.platform === "win32" && HELPERS.some((file) => !existsSync(path.join(repo, file)));
  skip(missing, 'the native helpers are not built. Run "npm start" once, stop it, then test again.');
}

// Every file under `dir` that holds one of `needles` as ASCII, UTF-16LE, or with forward slashes.
async function filesNaming(dir, needles) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true, recursive: true })) {
    if (!entry.isFile()) continue;
    const file = path.join(entry.parentPath ?? entry.path, entry.name);
    const bytes = await readFile(file);
    const hit = needles.some((needle) =>
      [Buffer.from(needle, "latin1"), Buffer.from(needle, "utf16le")].some((encoded) => bytes.includes(encoded)),
    );
    if (hit) found.push(path.relative(dir, file));
  }
  return found;
}

// The home folder and the build folder, and the user name inside them, in both slash styles.
function localPathNeedles() {
  const home = os.homedir();
  const names = [home, repo, os.userInfo().username].filter((name) => name.length >= 3);
  return names.flatMap((name) => [name, name.replaceAll("\\", "/")]);
}

test("the unpacked release serves the app with nothing else installed", async () => {
  const work = await mkdtemp(path.join(tmpdir(), "scs-package-"));
  try {
    const out = path.join(work, "out");
    await mkdir(out);
    await writeFile(path.join(out, "index.html"), "<h1>built app</h1>");
    // Serving needs no native helper, so this test does not depend on the helper having been built.
    const { folder, archive } = await packageRelease({ out, dist: path.join(work, "dist"), native: false });
    expect(existsSync(archive)).toBe(true);
    for (const file of ["Start.cmd", "start.sh", "READ ME.txt"]) expect(existsSync(path.join(folder, file)), file).toBe(true);
    expect(await readFile(path.join(folder, "LICENSE"), "utf8")).toBe(await readFile(path.join(repo, "LICENSE"), "utf8"));
    const readme = await readFile(path.join(folder, "READ ME.txt"), "utf8");
    expect(readme).toMatch(/Node\.js 22 or later/);
    expect(readme).toMatch(/JDK/);
    expect(readme.replace(/\s+/g, " ")).toContain("Without them, C, C++ and C# run in the browser.");

    const server = spawn(process.execPath, [path.join(folder, "launcher", "start.mjs")], {
      cwd: work,
      env: { ...process.env, SCODES_PORT: "47391" },
    });
    try {
      await new Promise((ready, failed) => {
        server.stdout.once("data", ready);
        server.once("exit", (code) => failed(new Error(`The launcher stopped with ${code}.`)));
      });
      expect(await (await fetch("http://127.0.0.1:47391/")).text()).toBe("<h1>built app</h1>");
    } finally {
      server.kill();
    }
  } finally {
    await rm(work, { recursive: true, force: true, maxRetries: 3 });
  }
}, 30_000);

const NATIVE_FILES = [
  "launcher/sandbox/bin/scs-sandbox.exe",
  "launcher/sandbox/bin/probe.exe",
  "runtimes/csharp-native/bin/host.dll",
  "runtimes/csharp-native/bin/ref",
];

test.skipIf(process.platform !== "win32")("the release carries the sandbox helper and the C# host where the launcher looks", async ({ skip }) => {
  skipWithoutHelpers(skip);
  const work = await mkdtemp(path.join(tmpdir(), "scs-package-"));
  try {
    const out = path.join(work, "out");
    await mkdir(out);
    await writeFile(path.join(out, "index.html"), "<h1>built app</h1>");
    const { folder } = await packageRelease({ out, dist: path.join(work, "dist") });
    for (const file of NATIVE_FILES) expect(existsSync(path.join(folder, file)), file).toBe(true);
    expect(existsSync(path.join(folder, "runtimes", "csharp-native", "bin", "host.pdb"))).toBe(false);
  } finally {
    await rm(work, { recursive: true, force: true, maxRetries: 3 });
  }
}, 120_000);

test.skipIf(process.platform !== "win32")("packaging refuses to ship without the sandbox helper", async () => {
  const work = await mkdtemp(path.join(tmpdir(), "scs-package-"));
  try {
    const out = path.join(work, "out");
    const root = path.join(work, "root");
    await mkdir(out);
    await mkdir(root);
    await writeFile(path.join(out, "index.html"), "<h1>built app</h1>");
    await writeFile(path.join(root, "package.json"), JSON.stringify({ version: "0.1.0" }));
    await expect(packageRelease({ out, root, dist: path.join(work, "dist") })).rejects.toThrow(/npm start/);
    expect(existsSync(path.join(work, "dist"))).toBe(false);
  } finally {
    await rm(work, { recursive: true, force: true, maxRetries: 3 });
  }
});

test.skipIf(process.platform !== "win32" || !existsSync(path.join(repo, "out", "index.html")))(
  "no shipped file names the home folder, the user or the build folder",
  async ({ skip }) => {
    skipWithoutHelpers(skip);
    const work = await mkdtemp(path.join(tmpdir(), "scs-package-"));
    try {
      const { folder } = await packageRelease({ dist: path.join(work, "dist") });
      expect(await filesNaming(folder, localPathNeedles())).toEqual([]);
    } finally {
      await rm(work, { recursive: true, force: true, maxRetries: 3 });
    }
  },
  600_000,
);
