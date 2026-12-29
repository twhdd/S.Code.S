// The PC's .NET as the C# toolchain. Our own host (runtimes/csharp-native) compiles and runs with it.
import { existsSync, readdirSync, realpathSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const MINIMUM_DOTNET = 10;
const PROGRAM = "dotnet.exe";
/** The names .NET's installers and its install script give its folder. */
const FOLDER_NAMES = ["dotnet", ".dotnet"];
/** Where .NET installs itself for one person: the only folders accepted inside a home folder. */
const OWN_INSTALLS = ["AppData/Local/Microsoft/dotnet", ".dotnet"];
const HOST = fileURLToPath(new URL("../runtimes/csharp-native/bin", import.meta.url));
const DIAGNOSTIC = /^(Program\.cs)\((\d+),(\d+)\): (error) (.*?)\r?$/gm;

export function parseDiagnostics(text) {
  return [...text.matchAll(DIAGNOSTIC)].map(([, file, line, column, severity, message]) => ({
    file,
    line: Number(line),
    column: Number(column),
    severity,
    message,
  }));
}

/** Where to look. Nothing found here is run outside the sandbox. */
const defaultFolders = () =>
  [
    process.env.DOTNET_ROOT,
    ...(process.env.PATH ?? "").split(path.delimiter),
    process.env.ProgramFiles && path.join(process.env.ProgramFiles, "dotnet"),
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "Microsoft", "dotnet"),
  ].filter(Boolean);

/** The folder a path leads to, past any junction, or null when it leads nowhere. */
function resolve(folder) {
  try {
    return realpathSync.native(folder);
  } catch {
    return null;
  }
}

const isWithin = (folder, outer) => {
  const from = path.relative(outer, folder);
  return !from.startsWith("..") && !path.isAbsolute(from);
};

/**
 * The folder the sandbox may read is .NET's own. A drive root, a home folder or any folder around it,
 * or a folder that only happens to hold a dotnet.exe, would widen the grant to the learner's files.
 */
export function isDotnetRoot(folder, home = os.homedir()) {
  const real = resolve(folder);
  // A network folder's permissions are not this PC's to change.
  if (!real || real.startsWith("\\\\") || real === path.parse(real).root) return false;
  const homeFolder = resolve(home) ?? home;
  if (isWithin(homeFolder, real)) return false;
  const own = () => OWN_INSTALLS.some((part) => path.relative(path.join(homeFolder, part), real) === "");
  if (isWithin(real, homeFolder) && !own()) return false;
  if (!FOLDER_NAMES.includes(path.basename(real).toLowerCase())) return false;
  return [PROGRAM, "host/fxr", "shared/Microsoft.NETCore.App"].every((part) => existsSync(path.join(real, part)));
}

/** The released runtimes in this folder, oldest first. */
function runtimes(folder) {
  try {
    return readdirSync(path.join(folder, "shared", "Microsoft.NETCore.App"))
      .filter((name) => /^\d+\.\d+\.\d+$/.test(name))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  } catch {
    return [];
  }
}

/** The one the host runs on: the newest patch of the oldest major version that will do. */
function chosen(versions) {
  const major = (version) => Number(version.split(".")[0]);
  const usable = versions.filter((version) => major(version) >= MINIMUM_DOTNET);
  return usable.findLast((version) => major(version) === major(usable[0]));
}

/**
 * The first usable .NET wins. The sandbox reads its folder only after the learner agrees: `allow()`
 * is the only way to agree, and it lasts until the launcher stops.
 */
export function createDotnet({ folders = defaultFolders(), host = HOST, home = os.homedir() } = {}) {
  const agreed = new Set();
  let found;

  function look() {
    let reason = `No .NET was found. Install .NET ${MINIMUM_DOTNET} or later.`;
    // A relative folder depends on where S.Code.S was started from.
    // The one found before comes first, so agreeing is about the folder the page showed.
    for (const entry of [found?.folder, ...folders].filter((name) => name && path.isAbsolute(name))) {
      // Past any junction, so the folder shown, agreed to and read is one and the same.
      const folder = resolve(entry);
      if (!folder) continue;
      const program = path.join(folder, PROGRAM);
      if (!existsSync(program)) continue;
      const versions = runtimes(folder);
      const version = chosen(versions);
      if (!version) {
        if (versions.length) {
          reason = `.NET ${versions.at(-1)} was found at ${folder}, but S.Code.S needs .NET ${MINIMUM_DOTNET} or later.`;
        }
        continue;
      }
      if (!isDotnetRoot(folder, home)) {
        reason = `.NET was found at ${folder}, but that is not a folder S.Code.S will read. Install .NET in its default folder.`;
        continue;
      }
      return { found: true, version, path: program, folder, needsAgreement: !agreed.has(folder) };
    }
    return { found: false, reason };
  }

  async function detect() {
    const info = look();
    // .NET is there, so the learner must not be asked to install it.
    if (info.found && !existsSync(path.join(host, "host.dll"))) {
      found = undefined;
      const { version, path: program, folder } = info;
      return { found: true, version, path: program, folder, reason: "The C# part of this copy of S.Code.S has not been built, so it cannot use .NET yet." };
    }
    found = info.found ? info : undefined;
    return info;
  }

  /** One run of the host. Both steps name the folders, so both need the learner's agreement. */
  function step(support, ...args) {
    if (!found || found.needsAgreement) throw new Error("The learner has not agreed to read the .NET folder.");
    // It may have been swapped for a junction since the learner agreed.
    if (resolve(found.folder) !== found.folder || !isDotnetRoot(found.folder, home)) {
      throw new Error("The .NET folder has changed. Restart S.Code.S.");
    }
    return { program: found.path, args: [path.join(support, "host.dll"), ...args], read: [found.folder, support], processes: 1 };
  }

  return {
    source: "Program.cs",
    /** Our own files, which the launcher copies to where the sandbox may read them. */
    support: host,
    detect,
    async allow() {
      const info = await detect();
      if (!info.found || info.reason) return;
      agreed.add(info.folder);
      await detect();
    },
    /** Takes the agreement back. */
    forget() {
      agreed.clear();
      found = undefined;
    },
    /** Every .NET folder that could hold the sandbox's permission, whether or not it is usable now. */
    async grantable() {
      const real = folders.filter((entry) => path.isAbsolute(entry)).map(resolve);
      return [...new Set(real)].filter((folder) => folder && isDotnetRoot(folder, home));
    },
    compile: (_work, support) => step(support, "compile", "Program.cs", "program.dll"),
    run: (folder, support) => step(support, "run", path.join(folder, "program.dll")),
    diagnostics: parseDiagnostics,
  };
}
