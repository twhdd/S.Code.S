// Compiles and runs learner code with the PC's compilers, only ever inside the sandbox helper.
import { execFile, spawn } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { copyFile, cp, lstat, mkdir, mkdtemp, open, readdir, readFile, realpath, rename, rm, statfs, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { StringDecoder } from "node:string_decoder";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export const NATIVE_LANGUAGES = ["java", "csharp", "cpp", "c"];

const DEFAULT_LIMITS = {
  compileMs: 30_000,
  runMs: 5_000,
  memoryMb: 256,
  compileMemoryMb: 1024,
  diskMb: 64,
  files: 10_000,
  /** Free space kept on the disk. It also counts what a file's size does not show. */
  freeMb: 1024,
  /** Jobs that may wait behind the one running. */
  waiting: 20,
};
const COMPILE_PROCESSES = 8;
const OUTPUT_LIMIT = 64 * 1024;
const REMEMBERED_STOPS = 1000;
const UNREADABLE_RECORD = "The list of granted folders could not be read. Details are in the launcher window.";
const DISK_POLL_MS = 200;
const DELETE_ATTEMPTS = 10;
/** The longest looking at folder permissions may take. */
const PERMISSION_MS = 30_000;
/** How long after the helper's own time limit it is ended from here. */
const HELPER_GRACE_MS = 10_000;

export class NativeError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "NativeError";
    this.status = status;
  }
}

/** Deletes a folder a program wrote in. A link or junction is removed, never followed. */
export async function removeFolder(folder) {
  // Tried again for a few seconds, as a scanner can hold a new file. Not rm's own maxRetries:
  // those multiply with each level of folders, and one stuck file would take minutes.
  for (let attempt = 1; ; attempt++) {
    try {
      return await rm(folder, { recursive: true, force: true });
    } catch (error) {
      if (attempt === DELETE_ATTEMPTS) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 100));
    }
  }
}

/**
 * Whether a run folder holds too much. Counting stops at the first limit passed, and a folder that
 * cannot be listed counts as over. Links are not followed.
 */
export async function overLimit(folder, { diskMb, files, freeMb }) {
  let bytes = 0;
  let entries = 0;
  async function within(current) {
    let list;
    try {
      list = await readdir(current, { withFileTypes: true });
    } catch (error) {
      // A folder can go while we look.
      return error.code === "ENOENT";
    }
    for (const entry of list) {
      if (++entries > files) return false;
      const target = path.join(current, entry.name);
      if (entry.isDirectory()) {
        if (!(await within(target))) return false;
      } else if (entry.isFile()) {
        bytes += (await lstat(target).catch(() => null))?.size ?? 0;
        if (bytes > diskMb * 1024 * 1024) return false;
      }
    }
    return true;
  }
  if (!(await within(folder))) return true;
  // A program can delete its own folder. What cannot be measured counts as over.
  const disk = await statfs(folder).catch(() => null);
  return !disk || disk.bavail * disk.bsize < freeMb * 1024 * 1024;
}

/** The first 64 KB of both streams together, as the browser runners keep it. */
function createOutput() {
  const decoders = { stdout: new StringDecoder("utf8"), stderr: new StringDecoder("utf8") };
  const text = { stdout: "", stderr: "" };
  let size = 0;
  let truncated = false;
  return {
    write(stream, bytes) {
      // Kept reading after the limit, so the program never blocks on a full pipe.
      if (truncated) return;
      const chunk = decoders[stream].write(bytes);
      const kept = chunk.slice(0, OUTPUT_LIMIT - size);
      truncated = kept.length < chunk.length;
      size += kept.length;
      text[stream] += kept;
    },
    read: () => ({
      stdout: text.stdout.replaceAll("\r\n", "\n"),
      stderr: text.stderr.replaceAll("\r\n", "\n"),
      truncated,
    }),
  };
}

const result = (status, extra) => ({
  status,
  stdout: "",
  stderr: "",
  diagnostics: [],
  truncated: false,
  durationMs: 0,
  ...extra,
});

function isAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === "EPERM";
  }
}

/**
 * Windows keeps a folder for the sandbox's own profile ("scodes.runner"), and a program can write there
 * by its full path. It is emptied before each program, so one program cannot read what an earlier left.
 */
function sandboxProfile() {
  const local = process.env.LOCALAPPDATA;
  // The tests run programs in parallel and must not empty the PC's real profile (vitest.config.ts).
  return local && !process.env.SCODES_NO_PROFILE_CLEAR ? path.join(local, "Packages", "scodes.runner", "AC") : null;
}

export function createNative({
  toolchains = {},
  bin = fileURLToPath(new URL("./sandbox/bin", import.meta.url)),
  temp = tmpdir(),
  limits: overrides = {},
  /** A file listing the folders granted, so they can be revoked after PATH or a compiler changes. */
  record,
  profile = sandboxProfile(),
} = {}) {
  const limits = { ...DEFAULT_LIMITS, ...overrides };
  const root = path.join(temp, `scodes-native-${process.pid}`);
  const jobs = new Map();
  const stops = new Set();
  let tail = Promise.resolve();
  let readiness;
  let cache;
  let broken;
  const supports = new Map();
  /** The removal in hand, which agreeing waits for. */
  let revoking = Promise.resolve();
  let closed = false;

  const folder = (prefix) => mkdtemp(path.join(root, `${prefix}-`));

  async function discard(target) {
    try {
      await removeFolder(target);
    } catch (error) {
      // The next program could read what stayed behind.
      console.error("Could not delete a run folder:", error);
      broken = "A run folder could not be deleted. Restart S.Code.S.";
    }
  }

  async function prepareRoot() {
    for (const name of await readdir(temp)) {
      const pid = Number(/^scodes-native-(\d+)$/.exec(name)?.[1]);
      if (pid && (pid === process.pid || !isAlive(pid))) await discard(path.join(temp, name));
    }
    await mkdir(root, { recursive: true });
  }

  /** Deletes what is inside the profile folder, and keeps the folder itself, which Windows made. */
  async function emptyProfile() {
    if (!profile) return;
    let names;
    try {
      names = await readdir(profile);
    } catch (error) {
      if (error.code !== "ENOENT") console.error("Could not read the sandbox profile folder:", error);
      return;
    }
    // Not `discard`: Windows may hold a file of its own here, which must not stop every program.
    for (const name of names) {
      await removeFolder(path.join(profile, name)).catch((error) => console.error("Could not clear the sandbox profile:", error));
    }
  }

  /** Runs one program through the helper, with `work` as the only folder it may write. */
  async function sandboxed(
    work,
    { program, args, read = [], tools = [], input = "", timeoutMs, memoryMb, processes, signal, watched = true },
  ) {
    await emptyProfile();
    const reports = await folder("report");
    const report = path.join(reports, "report.txt");
    const helperArgs = ["--report", report, "--work", work];
    for (const dir of read) helperArgs.push("--read", dir);
    for (const dir of tools) helperArgs.push("--path", dir);
    helperArgs.push("--timeout-ms", String(timeoutMs), "--memory-mb", String(memoryMb));
    helperArgs.push("--processes", String(processes), "--", program, ...args);

    const output = createOutput();
    let full = false;
    let exited = false;
    const started = Date.now();
    const child = spawn(path.join(bin, "scs-sandbox.exe"), helperArgs, { windowsHide: true });
    // Ending the helper closes its job, which ends the program and everything it started.
    const end = () => child.kill();
    signal?.addEventListener("abort", end);
    if (signal?.aborted) end();
    const overdue = setTimeout(end, timeoutMs + HELPER_GRACE_MS);
    let looking = Promise.resolve();
    let watch;
    const look = () => {
      watch = setTimeout(() => {
        // Nothing here may reject: an unhandled rejection would end the launcher.
        looking = overLimit(work, limits)
          .catch(() => true)
          .then((over) => {
            if (over) {
              full = true;
              end();
            } else if (!exited) look();
          });
      }, DISK_POLL_MS);
    };
    if (watched) look();

    try {
      // A program need not read its input.
      child.stdin.on("error", () => {});
      child.stdin.end(input);
      child.stdout.on("data", (bytes) => output.write("stdout", bytes));
      child.stderr.on("data", (bytes) => output.write("stderr", bytes));
      const status = await new Promise((resolve, reject) => {
        child.on("error", reject);
        child.on("close", resolve);
      });
      const durationMs = Date.now() - started;
      const said = (await readFile(report, "utf8").catch(() => "")).trim();
      full ||= watched && (await overLimit(work, limits));
      return { status, report: said, full, durationMs, stopped: Boolean(signal?.aborted), ...output.read() };
    } finally {
      exited = true;
      clearTimeout(overdue);
      clearTimeout(watch);
      signal?.removeEventListener("abort", end);
      await looking;
      await discard(reports);
      // What the program left in its profile stays on the PC otherwise, until the next program runs.
      await emptyProfile();
    }
  }

  /** Turns what the helper said into a result. A helper failure is never the learner's mistake. */
  function judge(run) {
    const { stdout, stderr, truncated, durationMs } = run;
    const kept = { stdout, stderr, truncated, durationMs };
    if (run.stopped) return result("stopped", kept);
    if (run.full) return result("error", { ...kept, stderr: `${stderr}The program wrote too much to disk, or the disk is nearly full.\n` });
    const code = run.status === 0 && /^(?:exit (\d+)|timeout)$/.exec(run.report);
    if (!code) throw new NativeError(503, `The sandbox could not run the program. ${run.report || stderr}`.trim());
    if (run.report === "timeout") return result("timeout", kept);
    return result(code[1] === "0" ? "ok" : "error", kept);
  }

  /**
   * The helper's "--granted" or "--revoke" for these folders. It starts no program, so it needs neither
   * the start-up probe nor a run folder, and a permission can be removed when those fail.
   */
  async function permissions(mode, folders) {
    if (!folders.length) return "";
    // Ending a removal part way could leave copies below a folder, so only looking has a time limit.
    const timeout = mode === "--revoke" ? 0 : PERMISSION_MS;
    const { stdout } = await execFileAsync(path.join(bin, "scs-sandbox.exe"), [mode, ...folders], { windowsHide: true, timeout });
    return stdout;
  }

  /** Whether the sandbox still holds a permission on a folder of this compiler, as read from the disk. */
  async function granted(language) {
    // Without the helper nothing was granted this launch, and removing says that it cannot.
    if (!existsSync(path.join(bin, "scs-sandbox.exe"))) return false;
    try {
      return (await permissions("--granted", await grantable(language))).includes("1");
    } catch (error) {
      console.error(`Could not read the ${language} folder's permissions:`, error);
      return false;
    }
  }

  /** Takes the learner's agreement back, and the permission the sandbox got for it. */
  function revoke(language) {
    const toolchain = toolchains[language];
    if (!toolchain?.forget) return Promise.resolve();
    // In turn with the jobs: a run in progress may still be reading the folder, or adding the permission.
    const done = tail.then(async () => {
      // First, so that nothing runs natively even if removing fails.
      toolchain.forget();
      try {
        await permissions("--revoke", await grantable(language));
        await inRecord(async () => {
          const { [language]: removed, ...others } = await readRecord();
          if (removed) await writeRecord(others);
        });
      } catch (error) {
        console.error(`Could not remove the ${language} permission:`, error);
        throw new NativeError(500, "The permission could not be removed. Details are in the launcher window.");
      }
    });
    tail = revoking = done.catch(() => {});
    return done;
  }

  /** Gives back why the sandbox cannot be used, or null when it blocks what it should. */
  async function probe() {
    if (process.platform !== "win32") return "Native compilers are only supported on Windows.";
    if (!existsSync(path.join(bin, "scs-sandbox.exe"))) return "The sandbox helper has not been built.";
    await prepareRoot();
    const work = await folder("probe");
    const outside = await folder("outside");
    let connections = 0;
    const listener = createServer((socket) => {
      connections += 1;
      socket.on("error", () => {}).end();
    });
    try {
      const program = path.join(work, "probe.exe");
      await copyFile(path.join(bin, "probe.exe"), program);
      const secret = path.join(outside, "secret.txt");
      await writeFile(secret, "outside-secret");
      await new Promise((resolve, reject) => {
        listener.once("error", reject);
        listener.listen(0, "127.0.0.1", resolve);
      });
      const attempt = (...args) =>
        // Our own program, so what it writes is not watched.
        sandboxed(work, { program, args, timeoutMs: 10_000, memoryMb: limits.memoryMb, processes: 1, watched: false });
      const refused = (run) => run.status === 0 && run.report === "exit 1";

      const inside = await attempt("write", path.join(work, "inside"));
      if (inside.report !== "exit 0" || !existsSync(path.join(work, "inside"))) {
        return `The sandbox could not start a program. ${inside.report} ${inside.stderr}`.trim();
      }
      const read = await attempt("read", secret);
      if (!refused(read) || read.stdout.includes("outside-secret")) return "The sandbox did not block reading files.";
      const written = path.join(outside, "written");
      if (!refused(await attempt("write", written)) || existsSync(written)) {
        return "The sandbox did not block writing files.";
      }
      const connected = await attempt("connect", "127.0.0.1", String(listener.address().port));
      if (!refused(connected) || connections) return "The sandbox did not block the network.";
      return null;
    } finally {
      listener.close();
      await discard(work);
      await discard(outside);
    }
  }

  function ready() {
    if (!Object.keys(toolchains).length) return Promise.resolve(null);
    readiness ??= probe().catch((error) => `The sandbox could not be set up. ${error.message}`);
    return readiness;
  }

  async function detect(language) {
    const toolchain = toolchains[language];
    if (!toolchain) return { found: false, reason: "Not supported yet." };
    try {
      return await toolchain.detect();
    } catch (error) {
      console.error(`Could not look for a ${language} compiler:`, error);
      return { found: false, reason: "The compiler could not be checked." };
    }
  }

  /** The toolchain to use, or an error that says why there is none. */
  async function usable(language) {
    const info = await detect(language);
    // A compiler that was found but cannot be used says why.
    if (!info.found || info.reason) throw new NativeError(503, info.reason ?? "No compiler was found.");
    if (info.needsAgreement) throw new NativeError(403, "Agree before S.Code.S reads the compiler folder.");
    // Looked at again after, because starting up can be what finds a folder that will not go.
    const reason = broken ?? (await ready()) ?? broken;
    if (reason) throw new NativeError(503, reason);
    return toolchains[language];
  }

  /** Record reads and writes in turn: Windows cannot rename over a file that is being read. */
  let recordTurn = Promise.resolve();
  function inRecord(work) {
    const done = recordTurn.then(work);
    recordTurn = done.catch(() => {});
    return done;
  }

  /** The record's lists. A missing record is empty; one that cannot be read is an error, never empty. */
  async function readRecord() {
    if (!record) return {};
    let list;
    try {
      list = JSON.parse(await readFile(record, "utf8"));
    } catch (error) {
      if (error.code === "ENOENT") return {};
      console.error("Could not read the list of granted folders:", error);
      throw new NativeError(500, UNREADABLE_RECORD);
    }
    if (typeof list !== "object" || list === null || Array.isArray(list)) {
      console.error("The list of granted folders is not an object:", list);
      throw new NativeError(500, UNREADABLE_RECORD);
    }
    return list;
  }

  async function writeRecord(list) {
    await mkdir(path.dirname(record), { recursive: true });
    // Written beside the record and renamed over it, so a write that stops part way leaves the old list whole.
    const temp = `${record}.${randomUUID()}.tmp`;
    try {
      const file = await open(temp, "w");
      try {
        // Flushed before the rename, so a crash cannot leave the new name on an empty file.
        await file.writeFile(JSON.stringify(list));
        await file.sync();
      } finally {
        await file.close();
      }
      await rename(temp, record);
    } catch (error) {
      await rm(temp, { force: true });
      throw error;
    }
  }

  /** Notes a compiler's folders before the sandbox is asked to read them. Our own run folders are not. */
  async function remember(language, folders) {
    if (!record) return;
    const theirs = folders.filter((dir) => !dir.startsWith(root));
    // Past any junction: that is where the permission lands.
    const real = await Promise.all(theirs.map((dir) => realpath(dir)));
    // Nothing is written unless the whole list was read, so other languages' folders are never lost.
    await inRecord(async () => {
      const list = await readRecord();
      const all = [...new Set([...(list[language] ?? []), ...real])];
      if (all.length > (list[language]?.length ?? 0)) await writeRecord({ ...list, [language]: all });
    });
  }

  /** Every folder that could hold this language's permission. */
  async function grantable(language) {
    const own = (await toolchains[language]?.grantable?.()) ?? [];
    const list = await inRecord(readRecord);
    return [...new Set([...(list[language] ?? []), ...own])];
  }

  /** A toolchain's own files, copied once to where a lasting permission on the app's folder is not needed. */
  async function supportFor(toolchain) {
    if (!toolchain.support) return undefined;
    if (!supports.has(toolchain)) {
      const copy = await folder("support");
      await cp(toolchain.support, copy, { recursive: true });
      supports.set(toolchain, copy);
    }
    return supports.get(toolchain);
  }

  async function build(toolchain, language, code, support, signal) {
    const key = createHash("sha256").update(`${language}\0${code}`).digest("hex");
    if (cache?.key === key) return { folder: cache.folder };
    if (cache) await discard(cache.folder);
    cache = undefined;

    const work = await folder("build");
    try {
      await writeFile(path.join(work, toolchain.source), code);
      const step = toolchain.compile(work, support);
      await remember(language, step.read ?? []);
      const run = await sandboxed(work, {
        processes: COMPILE_PROCESSES,
        ...step,
        timeoutMs: limits.compileMs,
        memoryMb: limits.compileMemoryMb,
        signal,
      });
      const outcome = judge(run);
      if (outcome.status === "timeout") return { failed: { ...outcome, stderr: "Compiling took too long.\n" } };
      // Over the disk limit is not a mistake in the code.
      if (outcome.status === "error" && !run.full) {
        const text = outcome.stderr + outcome.stdout;
        const diagnostics = toolchain.diagnostics?.(text) ?? [];
        return { failed: { ...outcome, status: "compile-error", stdout: "", stderr: text, diagnostics } };
      }
      if (outcome.status !== "ok") return { failed: outcome };
      // The sandbox may write the build folder, so programs get a copy it never could.
      const copy = await folder("cache");
      await cp(work, copy, { recursive: true, filter: async (from) => !(await lstat(from)).isSymbolicLink() });
      cache = { key, folder: copy };
      return { folder: copy };
    } finally {
      await discard(work);
    }
  }

  async function execute({ language, code, input }, signal) {
    const toolchain = await usable(language);
    const support = await supportFor(toolchain);
    let built;
    if (toolchain.compile) {
      built = await build(toolchain, language, code, support, signal);
      if (built.failed) return built.failed;
    }
    if (signal.aborted) return result("stopped");
    const work = await folder("run");
    try {
      if (!built) await writeFile(path.join(work, toolchain.source), code);
      // Compiling may have left a folder behind, which a program must not get to read.
      if (broken) throw new NativeError(503, broken);
      const step = toolchain.run(built?.folder ?? work, support);
      await remember(language, step.read ?? []);
      return judge(
        await sandboxed(work, {
          processes: 1,
          ...step,
          read: [...(built ? [built.folder] : []), ...(step.read ?? [])],
          input,
          timeoutMs: limits.runMs,
          memoryMb: limits.memoryMb,
          signal,
        }),
      );
    } finally {
      await discard(work);
    }
  }

  function stop(id) {
    jobs.get(id)?.abort();
    stops.add(id);
    if (stops.size > REMEMBERED_STOPS) stops.delete(stops.values().next().value);
  }

  /** One job at a time; `signal` ends this one when whoever asked has gone. */
  async function run(job, signal) {
    if (closed) throw new NativeError(503, "S.Code.S is closing.");
    if (stops.has(job.id) || signal?.aborted) return result("stopped");
    if (jobs.has(job.id)) throw new NativeError(409, "That run is already going.");
    if (jobs.size > limits.waiting) throw new NativeError(429, "Too many runs are waiting.");

    const controller = new AbortController();
    const end = () => controller.abort();
    signal?.addEventListener("abort", end);
    jobs.set(job.id, controller);
    const previous = tail;
    let finish;
    const mine = new Promise((resolve) => (finish = resolve));
    tail = previous.then(() => mine);
    try {
      await Promise.race([previous, new Promise((resolve) => controller.signal.addEventListener("abort", resolve))]);
      if (controller.signal.aborted) return result("stopped");
      return await execute(job, controller.signal);
    } finally {
      finish();
      jobs.delete(job.id);
      signal?.removeEventListener("abort", end);
    }
  }

  return {
    ready,
    run,
    stop,
    async compilers() {
      return Promise.all(
        NATIVE_LANGUAGES.map(async (language) => {
          const info = await detect(language);
          const reason = info.reason ?? (info.found ? (broken ?? (await ready())) : undefined);
          const usableNow = info.found && !info.needsAgreement && !reason;
          const held = (await granted(language)) ? { granted: true } : {};
          return { language, ...info, usable: usableNow, ...held, ...(reason ? { reason } : {}) };
        }),
      );
    },
    revoke,
    /** The learner agreed that the sandbox may read this language's compiler folder. */
    async allow(language) {
      // Or the removal would take this agreement away as well.
      await revoking;
      const info = await detect(language);
      if (!info.found || info.reason) throw new NativeError(503, info.reason ?? "No compiler was found.");
      const reason = broken ?? (await ready());
      if (reason) throw new NativeError(503, reason);
      await toolchains[language].allow?.();
    },
    async close() {
      closed = true;
      for (const controller of jobs.values()) controller.abort();
      await tail;
      await readiness;
      cache = undefined;
      await discard(root);
    },
  };
}
