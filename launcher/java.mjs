// The PC's JDK as the Java toolchain. Learner code is compiled and run only inside the sandbox helper.
import { existsSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import os from "node:os";
import path from "node:path";

export const MINIMUM_JAVA = 17;
/** The language level learner code is compiled for, whichever newer JDK compiles it. */
const RELEASE = 17;
/**
 * Left to itself the JVM sizes its heap from the PC's RAM, which can pass the sandbox's memory limit before
 * the program starts. The serial collector needs the least memory beside the heap.
 */
const HEAP = {
  compile: ["-XX:+UseSerialGC", "-Xms16m", "-Xmx512m"],
  run: ["-XX:+UseSerialGC", "-Xms16m", "-Xmx128m"],
};
const COMPILER = "javac.exe";
const RUNTIME = "java.exe";
const SOURCE = "Main.java";
const MAIN_CLASS = "Main";
const DIAGNOSTIC = /^(Main\.java):(\d+): (error|warning): (.*?)\r?$/gm;
/** The folders JDK installers use under Program Files. */
const VENDOR_FOLDERS = ["Eclipse Adoptium", "Java", "Microsoft"];

/** JDK 9 and later write JAVA_VERSION in the `release` file at their root. JDK 8 has none. */
export function parseRelease(text) {
  return /^JAVA_VERSION="([^"]+)"/m.exec(text)?.[1] ?? null;
}

/** 25.0.5 gives 25. Java 8 calls itself 1.8.0_301, which gives 8. */
export function majorOf(version) {
  return Number(/^(?:1\.)?(\d+)/.exec(version)?.[1]) || null;
}

export function parseDiagnostics(text) {
  return [...text.matchAll(DIAGNOSTIC)].map(([, file, line, severity, message]) => ({
    file,
    line: Number(line),
    severity,
    message,
  }));
}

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
 * The folder the sandbox may read is a whole JDK. A drive root, a home folder, a folder around the home
 * folder, or one inside it would widen the grant to the learner's files, so none of them is ever granted.
 */
export function isJdkRoot(folder, home = os.homedir()) {
  const real = resolve(folder);
  // A network folder's permissions are not this PC's to change.
  if (!real || real.startsWith("\\\\") || real === path.parse(real).root) return false;
  const homeFolder = resolve(home) ?? home;
  if (isWithin(homeFolder, real) || isWithin(real, homeFolder)) return false;
  return [path.join("bin", COMPILER), path.join("bin", RUNTIME), "lib"].every((part) => existsSync(path.join(real, part)));
}

function childFolders(dir) {
  try {
    return readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => path.join(dir, entry.name));
  } catch {
    return [];
  }
}

/**
 * Where to look: JAVA_HOME, the parent of each PATH folder named bin, and the JDK installers' folders.
 * Read on each call, so a JDK installed after the app started is found by "Check again".
 */
const defaultFolders = () => {
  const programFiles = process.env.ProgramFiles ?? "C:\\Program Files";
  return [
    process.env.JAVA_HOME,
    ...(process.env.PATH ?? "")
      .split(path.delimiter)
      .filter((dir) => path.isAbsolute(dir) && path.basename(dir).toLowerCase() === "bin")
      .map((dir) => path.dirname(dir)),
    ...VENDOR_FOLDERS.flatMap((vendor) => childFolders(path.join(programFiles, vendor))),
  ].filter(Boolean);
};

function versionOf(folder) {
  try {
    return parseRelease(readFileSync(path.join(folder, "release"), "utf8"));
  } catch {
    return null;
  }
}

/**
 * The first usable JDK wins. Its folder is what the sandbox may read, and only after the learner agrees:
 * `allow()` is the only way to agree, and it lasts until the launcher stops.
 */
export function createJava({ folders, home = os.homedir() } = {}) {
  const agreed = new Set();
  let found;
  const candidates = () => folders ?? defaultFolders();

  async function detect() {
    let reason = "No Java compiler (JDK) was found. Install a JDK 17 or later. A runtime (JRE) alone is not enough.";
    // The folder the page showed comes first, so allowing it allows that folder and no other.
    for (const entry of [found?.folder, ...candidates()].filter((name) => name && path.isAbsolute(name))) {
      const folder = resolve(entry);
      // A folder with no javac is a runtime or nothing: it is skipped without a word.
      if (!folder || !existsSync(path.join(folder, "bin", COMPILER))) continue;
      if (!isJdkRoot(folder, home)) {
        reason = `Java was found at ${folder}, but that is not a folder S.Code.S will read. Install the JDK in its default folder.`;
        continue;
      }
      const version = versionOf(folder);
      if (!version) {
        reason = `Java was found at ${folder}, but its version could not be read.`;
        continue;
      }
      if (!(majorOf(version) >= MINIMUM_JAVA)) {
        reason = `Java ${version} was found at ${folder}, but S.Code.S needs Java ${MINIMUM_JAVA} or later.`;
        continue;
      }
      found = { found: true, version, path: path.join(folder, "bin", COMPILER), folder, needsAgreement: !agreed.has(folder) };
      return found;
    }
    found = undefined;
    return { found: false, reason };
  }

  /** One program of the JDK. It names the JDK folder only after the learner agreed, and checks it again. */
  function step(tool, args) {
    if (!found || found.needsAgreement) throw new Error("The learner has not agreed to read the Java folder.");
    // It may have been swapped for a junction since the learner agreed.
    if (resolve(found.folder) !== found.folder || !isJdkRoot(found.folder, home)) {
      throw new Error("The Java folder has changed. Restart S.Code.S.");
    }
    return { program: path.join(found.folder, "bin", tool), args, read: [found.folder] };
  }

  return {
    source: SOURCE,
    detect,
    async allow() {
      const info = await detect();
      if (!info.found) return;
      agreed.add(info.folder);
      // Looked at again, so the folder found now says the learner has agreed.
      await detect();
    },
    /** Takes the agreement back. */
    forget() {
      agreed.clear();
      found = undefined;
    },
    /** Every JDK folder that could hold the sandbox's permission, whether or not it is usable now. */
    async grantable() {
      const roots = [...new Set(candidates().filter((name) => path.isAbsolute(name)).map(resolve).filter(Boolean))];
      return roots.filter((folder) => isJdkRoot(folder, home));
    },
    // -J-Duser.language=en keeps javac's messages in English, which the diagnostics read. -classpath
    // stops javac from reading the learner's CLASSPATH. The -D flags keep text UTF-8 on the pipes (checked on JDK 25).
    compile: (work) =>
      // Not --release: it makes javac open lib\ct.sym, and closing that needs to list the drive root, which the
      // sandbox may not. So newer library methods are not refused, only newer language features.
      step(COMPILER, ["-J-Duser.language=en", ...HEAP.compile.map((flag) => `-J${flag}`), "-encoding", "UTF-8", "-proc:none", "-classpath", work, "-source", String(RELEASE), "-target", String(RELEASE), "-Xlint:-options", "-d", work, SOURCE]),
    run: (folder) =>
      step(RUNTIME, [...HEAP.run, "-Dfile.encoding=UTF-8","-Dstdout.encoding=UTF-8", "-Dstdin.encoding=UTF-8", "-cp", folder, MAIN_CLASS]),
    diagnostics: parseDiagnostics,
  };
}
