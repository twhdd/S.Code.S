// The PC's GCC as the C++ toolchain. Learner programs are linked statically, so they need no DLLs.
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export const MINIMUM_GCC = 12;
const COMPILER = "g++.exe";
const MSYS2_FOLDERS = ["C:\\msys64\\ucrt64\\bin", "C:\\msys64\\mingw64\\bin"];
// The same language level and options as the browser's compiler (tools/cpp-headers.mjs), so a lesson
// means the same thing in both. -pipe keeps the steps' data out of temporary files, which a sandbox folder would not match.
const FLAGS = ["-std=c++20", "-O0", "-fno-exceptions", "-static", "-pipe", "-fno-diagnostics-color"];
const DIAGNOSTIC = /^(.+?):(\d+):(\d+): (?:fatal )?(error|warning): (.*?)\r?$/gm;

/** The first line of `g++ --version` ends with the version. */
export function parseVersion(text) {
  return /(\d+(?:\.\d+)+)\s*$/m.exec(text.split(/\r?\n/)[0])?.[1] ?? null;
}

export function parseDiagnostics(text) {
  return [...text.matchAll(DIAGNOSTIC)].map(([, file, line, column, severity, message]) => ({
    file,
    line: Number(line),
    column: Number(column),
    severity,
    message,
  }));
}

/** Where to look: every PATH folder first, then the usual MSYS2 places. */
const defaultFolders = () => [...(process.env.PATH ?? "").split(path.delimiter).filter(Boolean), ...MSYS2_FOLDERS];

/**
 * The folder the sandbox may read is a compiler's own root: it holds include and lib. A drive root or
 * a home folder would widen the grant to the learner's files, so neither is ever granted.
 */
export async function isToolchainRoot(folder) {
  if (folder === path.parse(folder).root || path.resolve(folder) === path.resolve(os.homedir())) return false;
  return existsSync(path.join(folder, "include")) && existsSync(path.join(folder, "lib"));
}

/** Read once per compiler per launch, so a page asking again does not run the compiler again. */
const versions = new Map();
function versionOf(compiler) {
  if (!versions.has(compiler)) {
    versions.set(
      compiler,
      execFileAsync(compiler, ["--version"], { windowsHide: true, timeout: 10_000 }).then(
        ({ stdout }) => parseVersion(stdout),
        () => null,
      ),
    );
  }
  return versions.get(compiler);
}

/**
 * The first usable GCC wins. Its folder above `bin` is what the sandbox may read, and only after
 * the learner agrees: `allow()` is the only way to agree, and it lasts until the launcher stops.
 */
export function createGcc({ folders = defaultFolders(), minimum = MINIMUM_GCC } = {}) {
  const agreed = new Set();
  let found;

  async function detect() {
    let reason = `No GCC was found. Install GCC ${minimum} or later.`;
    for (const bin of folders) {
      const compiler = path.join(bin, COMPILER);
      if (!existsSync(compiler)) continue;
      const version = await versionOf(compiler);
      if (!version) continue;
      if (Number(version.split(".")[0]) < minimum) {
        reason = `GCC ${version} was found at ${bin}, but S.Code.S needs GCC ${minimum} or later.`;
        continue;
      }
      const folder = path.dirname(bin);
      if (!(await isToolchainRoot(folder))) {
        reason = `GCC was found at ${bin}, but its folder has no include and lib folders, so S.Code.S will not read it.`;
        continue;
      }
      found = { found: true, version, path: compiler, folder, needsAgreement: !agreed.has(folder) };
      return found;
    }
    found = undefined;
    return { found: false, reason };
  }

  return {
    source: "main.cpp",
    detect,
    async allow() {
      const info = await detect();
      if (info.found) agreed.add(info.folder);
    },
    /** Takes the agreement back. */
    forget() {
      agreed.clear();
      found = undefined;
    },
    /** Every folder of a GCC that could hold the sandbox's permission, whether or not it is usable now. */
    async grantable() {
      const roots = [...new Set(folders.filter((bin) => path.isAbsolute(bin)).map((bin) => path.dirname(bin)))];
      const own = await Promise.all(roots.map(isToolchainRoot));
      return roots.filter((_, index) => own[index]);
    },
    compile() {
      if (!found || found.needsAgreement) throw new Error("The learner has not agreed to read the compiler folder.");
      return {
        program: found.path,
        args: [...FLAGS, "main.cpp", "-o", "program.exe"],
        read: [found.folder],
        tools: [path.dirname(found.path)],
      };
    },
    run: (folder) => ({ program: path.join(folder, "program.exe"), args: [] }),
    diagnostics: parseDiagnostics,
  };
}
