// Puts the built app and its launcher into one folder and a zip of it, in dist/. Run after "npm run build".
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(import.meta.url), "../..");

const READ_ME = `S.Code.S

1. Install Node.js 22 or later from https://nodejs.org
2. Unzip this folder.
3. Windows: double-click Start.cmd. macOS or Linux: run "sh start.sh".
4. Open http://127.0.0.1:4173/ in your browser.

Your progress is saved in that browser, at that address. Licence notices are linked at the foot of every page.
`;

export async function packageRelease({ out = path.join(root, "out"), dist = path.join(root, "dist") } = {}) {
  if (!existsSync(path.join(out, "index.html"))) throw new Error('Nothing to package. Run "npm run build" first.');
  const { version } = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
  const name = `scodes-${version}`;
  const folder = path.join(dist, name);
  const archive = `${folder}.zip`;
  await rm(folder, { recursive: true, force: true });
  await rm(archive, { force: true });
  await mkdir(folder, { recursive: true });

  await cp(out, path.join(folder, "out"), { recursive: true });
  for (const file of ["start.mjs", "server.mjs", "policy.mjs", "api.mjs", "native.mjs", "gcc.mjs", "dotnet.mjs", "java.mjs"]) {
    await cp(path.join(root, "launcher", file), path.join(folder, "launcher", file));
  }
  await writeFile(path.join(folder, "READ ME.txt"), READ_ME.replaceAll("\n", "\r\n"));
  await writeFile(path.join(folder, "Start.cmd"), '@echo off\r\nnode "%~dp0launcher\\start.mjs"\r\npause\r\n');
  await writeFile(path.join(folder, "start.sh"), '#!/bin/sh\nexec node "$(dirname "$0")/launcher/start.mjs"\n');

  // Windows has no zip command, but its own tar writes one. Git's tar on the PATH cannot.
  const [command, args] =
    process.platform === "win32"
      ? [path.join(process.env.SystemRoot, "System32", "tar.exe"), ["-a", "-c", "-f", archive, name]]
      : ["zip", ["-qr", archive, name]];
  execFileSync(command, args, { cwd: dist });
  return { folder, archive };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log((await packageRelease()).archive);
