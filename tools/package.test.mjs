import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, test } from "vitest";
import { packageRelease } from "./package.mjs";

test("the unpacked release serves the app with nothing else installed", async () => {
  const work = await mkdtemp(path.join(tmpdir(), "scs-package-"));
  try {
    const out = path.join(work, "out");
    await mkdir(out);
    await writeFile(path.join(out, "index.html"), "<h1>built app</h1>");
    const { folder, archive } = await packageRelease({ out, dist: path.join(work, "dist") });
    expect(existsSync(archive)).toBe(true);
    for (const file of ["Start.cmd", "start.sh", "READ ME.txt"]) expect(existsSync(path.join(folder, file)), file).toBe(true);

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
