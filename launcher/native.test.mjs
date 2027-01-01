import { execFileSync, spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { copyFile, mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, test } from "vitest";
import { buildSandbox } from "../tools/build-sandbox.mjs";
import { createNative, overLimit, removeFolder } from "./native.mjs";
import { probeToolchain } from "./probeToolchain.fixture.mjs";

let workspace;
let bin;
let compiler;
let toolchain;
let native;

/** A program is the probe's arguments, one per line. */
const script = (...lines) => lines.join("\n");

let lastId = 0;
const nextId = () => `test-run-${++lastId}`.padEnd(12, "0");
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const run = (code, { signal, ...extra } = {}) =>
  native.run({ language: "cpp", code, input: "", id: nextId(), ...extra }, signal);

async function start(options = {}) {
  await native?.close();
  native = createNative({ bin, toolchains: { cpp: toolchain }, temp: workspace, ...options });
}

const runsRoot = () => path.join(workspace, `scodes-native-${process.pid}`);

beforeAll(async () => {
  if (process.platform !== "win32") return;
  workspace = await mkdtemp(path.join(tmpdir(), "scs-native-test-"));
  bin = path.join(workspace, "bin");
  buildSandbox(bin);
  compiler = path.join(workspace, "compiler");
  await mkdir(compiler);
  await copyFile(path.join(bin, "probe.exe"), path.join(compiler, "probe.exe"));
  toolchain = probeToolchain(compiler);
}, 120_000);

afterEach(async () => {
  await native?.close();
  native = undefined;
});

afterAll(async () => {
  if (workspace) await rm(workspace, { recursive: true, force: true, maxRetries: 5 });
});

describe.skipIf(process.platform !== "win32")("running natively", { timeout: 60_000 }, () => {
  test("compiles and runs a program, passing input and output through", async () => {
    await start();

    const result = await run(script("echo"), { input: "one\r\ntwo \u0645\n" });

    expect(result).toMatchObject({ status: "ok", stdout: "one\ntwo \u0645\n", stderr: "", truncated: false });
  });

  test("reports a compile error with the compiler's message and diagnostics", async () => {
    await start();

    const result = await run("bad");

    expect(result.status).toBe("compile-error");
    expect(result.stderr).toContain("bad code");
    expect(result.diagnostics).toEqual([{ file: "main.txt", line: 1, severity: "error", message: "bad code" }]);
  });

  test("reports a program that fails", async () => {
    await start();

    const result = await run(script("no-such-command"));

    expect(result).toMatchObject({ status: "error", stderr: "unknown command\n" });
  });

  test("runs a language that needs no compile step", async () => {
    const interpreted = {
      ...toolchain,
      compile: undefined,
      run: (folder) => ({ ...toolchain.run(folder), args: ["script", path.join(folder, "main.txt")] }),
    };
    await start({ toolchains: { cpp: interpreted } });

    await expect(run(script("echo"), { input: "hi" })).resolves.toMatchObject({ status: "ok", stdout: "hi" });
  });

  test("lists a language with a compiler as usable and one without as not found", async () => {
    await start();

    const list = await native.compilers();

    expect(list).toContainEqual(expect.objectContaining({ language: "cpp", found: true, usable: true }));
    expect(list).toContainEqual(expect.objectContaining({ language: "java", found: false, usable: false }));
  });

  test("runs nothing from a compiler folder until the learner has agreed", async () => {
    let agreed = false;
    const asking = {
      ...toolchain,
      detect: async () => ({ found: true, version: "1.0", path: compiler, needsAgreement: !agreed }),
      allow: async () => {
        agreed = true;
      },
    };
    await start({ toolchains: { cpp: asking } });

    expect(await native.compilers()).toContainEqual(
      expect.objectContaining({ language: "cpp", found: true, usable: false, needsAgreement: true }),
    );
    await expect(run(script("echo"), { input: "hi" })).rejects.toMatchObject({ status: 403 });

    await native.allow("cpp");

    await expect(run(script("echo"), { input: "hi" })).resolves.toMatchObject({ status: "ok", stdout: "hi" });
  });

  test("compiles once while the source is unchanged", async () => {
    let compiles = 0;
    const counting = { ...toolchain, compile: (folder) => (compiles++, toolchain.compile(folder)) };
    await start({ toolchains: { cpp: counting } });

    await run(script("echo"), { input: "a" });
    expect((await run(script("echo"), { input: "b" })).stdout).toBe("b");
    expect(compiles).toBe(1);
    await run(script("echo", ""));
    expect(compiles).toBe(2);
  });

  test("does not let the program change the build", async () => {
    let target;
    const writing = {
      ...toolchain,
      run: (folder) => {
        target = path.join(folder, "planted");
        return { ...toolchain.run(folder), args: ["write", target] };
      },
    };
    await start({ toolchains: { cpp: writing } });

    const result = await run(script("echo"));

    expect(result.status).toBe("error");
    expect(existsSync(path.dirname(target))).toBe(true);
    expect(existsSync(target)).toBe(false);
  });

  test("starts each run in an empty folder and deletes it afterwards", async () => {
    await start();

    await run(script("write", "left.txt"));
    const second = await run(script("read", "left.txt"));

    expect(second.status).toBe("error");
    // Only the build of the last source stays between runs.
    expect((await readdir(runsRoot())).map((name) => name.split("-")[0])).toEqual(["cache"]);
  });

  test("clears what an earlier program left in the sandbox's own profile folder, and keeps the folder", async () => {
    const profile = path.join(workspace, "profile");
    await mkdir(path.join(profile, "Temp"), { recursive: true });
    const left = path.join(profile, "Temp", "left.txt");
    await writeFile(left, "from an earlier program");
    await start({ profile });

    expect(await run(script("echo"), { input: "x\n" })).toMatchObject({ status: "ok" });

    expect(existsSync(left)).toBe(false);
    expect(existsSync(profile)).toBe(true);
  });

  test("empties the sandbox profile when a program ends, not only before the next one", async () => {
    const profile = path.join(workspace, "profile-after");
    await mkdir(profile, { recursive: true });
    await start({ profile });
    // The first run also checks the sandbox, so it is done before the timed one.
    expect((await run(script("echo"), { input: "" })).status).toBe("ok");
    const left = path.join(profile, "left.txt");

    const running = run(script("sleep", "1500"));
    await sleep(800);
    await writeFile(left, "written while the program ran");

    expect((await running).status).toBe("ok");
    expect(existsSync(left)).toBe(false);
  });

  test("keeps the first 64 KB of both outputs together", async () => {
    await start();

    const result = await run(script("flood", "200"));

    expect(result).toMatchObject({ status: "ok", truncated: true });
    expect(result.stdout.length + result.stderr.length).toBe(64 * 1024);
  });

  test("ends a program that runs too long, keeping its output", async () => {
    await start({ limits: { runMs: 500 } });

    await expect(run(script("hang", "before"))).resolves.toMatchObject({ status: "timeout", stdout: "before" });
  });

  test("ends a program that fills the disk", async () => {
    await start({ limits: { diskMb: 8, runMs: 30_000 } });
    const started = Date.now();

    const result = await run(script("fill", "32"));

    expect(result.status).toBe("error");
    expect(result.stderr).toContain("disk");
    expect(Date.now() - started).toBeLessThan(20_000);
  });

  test.each([
    ["makes too many files", { files: 50 }, ["many", "200"]],
    ["runs while the disk is nearly full", { freeMb: 1e12 }, ["hang", "x"]],
  ])("ends a program that %s", async (_what, limits, lines) => {
    await start({ limits: { ...limits, runMs: 30_000 } });
    await native.ready();
    const started = Date.now();

    // The compiler step is inside the same limits, so it may be the one that is refused.
    const result = await run(script(...lines));

    expect(result.status).toBe("error");
    expect(result.stderr).toContain("disk");
    expect(Date.now() - started).toBeLessThan(20_000);
  });

  test("survives a program that deletes its own run folder", async () => {
    await start({ limits: { freeMb: 1 } });

    await expect(run(script("vanish"))).resolves.toMatchObject({ status: "error", stdout: "gone" });
    await expect(run(script("echo"), { input: "after" })).resolves.toMatchObject({ stdout: "after" });
  });

  test("runs nothing when a folder left behind cannot be deleted", async () => {
    const dead = spawn(process.execPath, ["-e", ""]);
    await new Promise((resolve) => dead.on("exit", resolve));
    const stale = path.join(workspace, `scodes-native-${dead.pid}`);
    await mkdir(stale);
    await writeFile(path.join(stale, "kept.txt"), "x");
    const user = `${process.env.USERDOMAIN}\\${process.env.USERNAME}`;
    execFileSync("icacls", [stale, "/deny", `${user}:(OI)(CI)(DE,DC)`]);
    try {
      await start();

      await expect(run(script("echo"))).rejects.toMatchObject({
        status: 503,
        message: expect.stringContaining("could not be deleted"),
      });
    } finally {
      execFileSync("icacls", [stale, "/remove:d", user, "/t"]);
      await removeFolder(stale);
    }
  });

  test("counts a missing folder as over the limit, without failing", async () => {
    await expect(overLimit(path.join(workspace, "not-there"), { diskMb: 1, files: 1, freeMb: 0 })).resolves.toBe(true);
  });

  test("counts a folder it cannot list as over the limit", async () => {
    const folder = await mkdtemp(path.join(workspace, "hidden-"));
    const inner = path.join(folder, "inner");
    await mkdir(inner);
    const user = `${process.env.USERDOMAIN}\\${process.env.USERNAME}`;
    execFileSync("icacls", [inner, "/deny", `${user}:(RD)`]);
    try {
      expect(await overLimit(folder, { diskMb: 64, files: 100, freeMb: 0 })).toBe(true);
    } finally {
      execFileSync("icacls", [inner, "/remove:d", user]);
    }
    expect(await overLimit(folder, { diskMb: 64, files: 100, freeMb: 0 })).toBe(false);
  });

  test("refuses more memory than the limit", async () => {
    await start({ limits: { memoryMb: 128 } });

    expect((await run(script("alloc", "512"))).status).toBe("error");
  });

  test("stops a running program and keeps its output", async () => {
    await start({ limits: { runMs: 30_000 } });
    await native.ready();
    const id = nextId();
    const running = run(script("hang", "so far"), { id });
    await sleep(2000);

    native.stop(id);

    await expect(running).resolves.toMatchObject({ status: "stopped", stdout: "so far" });
  });

  test("stops a waiting job at once, and the next one still runs", async () => {
    await start({ limits: { runMs: 3000 } });
    await native.ready();
    const first = run(script("hang", "x"));
    const id = nextId();
    const waiting = run(script("echo"), { id, input: "never" });
    const third = run(script("echo"), { input: "third" });

    native.stop(id);

    await expect(Promise.race([waiting, first.then(() => "late")])).resolves.toMatchObject({ status: "stopped" });
    await expect(third).resolves.toMatchObject({ stdout: "third" });
  });

  test("honours a stop that arrives before its run", async () => {
    await start();
    const id = nextId();

    native.stop(id);

    await expect(run(script("echo"), { id, input: "never" })).resolves.toMatchObject({ status: "stopped", stdout: "" });
  });

  test("ends the program when the caller goes away", async () => {
    await start({ limits: { runMs: 30_000 } });
    await native.ready();
    const gone = new AbortController();
    const running = run(script("hang", "x"), { signal: gone.signal });
    await sleep(2000);
    const stopped = Date.now();

    gone.abort();

    await expect(running).resolves.toMatchObject({ status: "stopped" });
    expect(Date.now() - stopped).toBeLessThan(5000);
  });

  test("closing ends what is running and removes the folders", async () => {
    await start({ limits: { runMs: 30_000 } });
    await native.ready();
    const running = run(script("hang", "x"));
    await sleep(2000);

    await native.close();

    await expect(running).resolves.toMatchObject({ status: "stopped" });
    expect(existsSync(runsRoot())).toBe(false);
  });

  test("ends the program when the launcher itself is killed", async () => {
    // Its own name, so it can be found among the other tests' probes.
    const program = path.join(compiler, `killed-${process.pid}.exe`);
    await copyFile(path.join(bin, "probe.exe"), program);
    const running = () =>
      execFileSync("tasklist", ["/nh", "/fi", `imagename eq ${path.basename(program)}`], { encoding: "utf8" })
        .includes(path.basename(program));
    const here = (file) => JSON.stringify(new URL(file, import.meta.url).href);
    const launcher = spawn(process.execPath, [
      "--input-type=module",
      "-e",
      `import { createNative } from ${here("./native.mjs")};
       const toolchain = { source: "main.txt", detect: async () => ({ found: true }),
         run: () => ({ program: ${JSON.stringify(program)}, args: ["sleep", "60000"], read: [${JSON.stringify(compiler)}] }) };
       await createNative({ bin: ${JSON.stringify(bin)}, temp: ${JSON.stringify(workspace)},
         toolchains: { cpp: toolchain }, limits: { runMs: 60000 } })
         .run({ language: "cpp", code: "", input: "", id: "killed-run-1" });`,
    ]);
    await expect.poll(running, { timeout: 30_000 }).toBe(true);

    launcher.kill();

    await expect.poll(running, { timeout: 10_000 }).toBe(false);
  });

  test("refuses a job when too many are waiting", async () => {
    await start({ limits: { waiting: 1, runMs: 1000 } });
    await native.ready();
    const jobs = [run(script("hang", "a")), run(script("hang", "b"))];

    await expect(run(script("echo"))).rejects.toMatchObject({ status: 429 });
    await Promise.all(jobs);
  });

  test("removes what a launcher that is gone left behind, but not a live one's", async () => {
    const dead = spawn(process.execPath, ["-e", ""]);
    await new Promise((resolve) => dead.on("exit", resolve));
    const stale = path.join(workspace, `scodes-native-${dead.pid}`);
    const live = path.join(workspace, `scodes-native-${process.ppid}`);
    await mkdir(path.join(stale, "run-1"), { recursive: true });
    await mkdir(live, { recursive: true });
    await start();

    await run(script("echo"));

    expect(existsSync(stale)).toBe(false);
    expect(existsSync(live)).toBe(true);
  });

  test("does not follow a link when it deletes a folder", async () => {
    const outside = await mkdtemp(path.join(workspace, "outside-"));
    await writeFile(path.join(outside, "keep.txt"), "mine");
    const folder = await mkdtemp(path.join(workspace, "doomed-"));
    await symlink(outside, path.join(folder, "link"), "junction");

    await removeFolder(folder);

    expect(existsSync(folder)).toBe(false);
    expect(await readFile(path.join(outside, "keep.txt"), "utf8")).toBe("mine");
  });
});

describe.skipIf(process.platform !== "win32")("when the sandbox cannot be trusted", { timeout: 60_000 }, () => {
  /** A real helper that runs the program with no sandbox at all, reporting as the real one does. */
  const unsafeHelper = async () => {
    const folder = await mkdtemp(path.join(workspace, "unsafe-"));
    const source = path.join(folder, "Unsafe.cs");
    await writeFile(
      source,
      `using System; using System.Diagnostics; using System.IO; using System.Linq;
class Unsafe {
  static int Main(string[] a) {
    int at = Array.IndexOf(a, "--");
    var start = new ProcessStartInfo(a[at + 1], string.Join(" ", a.Skip(at + 2).Select(x => "\\"" + x + "\\"")));
    start.UseShellExecute = false;
    start.WorkingDirectory = a[Array.IndexOf(a, "--work") + 1];
    var child = Process.Start(start); child.WaitForExit();
    File.WriteAllText(a[1], "exit " + child.ExitCode);
    return 0;
  }
}`,
    );
    const csc = path.join(process.env.SystemRoot, "Microsoft.NET/Framework64/v4.0.30319/csc.exe");
    execFileSync(csc, ["/nologo", `/out:${path.join(folder, "scs-sandbox.exe")}`, source]);
    await copyFile(path.join(bin, "probe.exe"), path.join(folder, "probe.exe"));
    return folder;
  };

  test("runs nothing when the probe gets through", async () => {
    await start({ bin: await unsafeHelper() });

    await expect(run(script("echo"))).rejects.toMatchObject({ status: 503 });
    expect(await native.compilers()).toContainEqual(
      expect.objectContaining({ language: "cpp", found: true, usable: false, reason: expect.stringContaining("sandbox") }),
    );
  });

  test("runs nothing when the helper is missing", async () => {
    await start({ bin: path.join(workspace, "nowhere") });

    await expect(run(script("echo"))).rejects.toMatchObject({ status: 503 });
  });

  test("says a language with no compiler is unavailable", async () => {
    await start();

    await expect(native.run({ language: "java", code: "", input: "", id: nextId() })).rejects.toMatchObject({
      status: 503,
    });
  });
});

describe.skipIf(process.platform !== "win32")("the sandbox check at launch", { timeout: 60_000 }, () => {
  /** A helper that writes one line per call and reports a clean exit, so the probe stops at its first check. */
  const countingHelper = async () => {
    const folder = await mkdtemp(path.join(workspace, "counting-"));
    const source = path.join(folder, "Counting.cs");
    await writeFile(
      source,
      `using System; using System.IO;
class Counting {
  static int Main(string[] a) {
    File.AppendAllText(Environment.GetEnvironmentVariable("SCS_CALLS"), "call\\n");
    File.WriteAllText(a[1], "exit 0");
    return 0;
  }
}`,
    );
    const csc = path.join(process.env.SystemRoot, "Microsoft.NET/Framework64/v4.0.30319/csc.exe");
    execFileSync(csc, ["/nologo", `/out:${path.join(folder, "scs-sandbox.exe")}`, source]);
    await copyFile(path.join(bin, "probe.exe"), path.join(folder, "probe.exe"));
    return folder;
  };

  test("runs no sandbox probe when no compiler is found", async () => {
    const none = { detect: async () => ({ found: false, reason: "No compiler was found." }) };
    native = createNative({ bin, toolchains: { cpp: none }, temp: workspace });

    await native.compilers();

    expect(existsSync(runsRoot())).toBe(false);
  });

  test("shares one probe between first requests that arrive together", async () => {
    const calls = path.join(workspace, "calls.txt");
    process.env.SCS_CALLS = calls;
    try {
      await start({ bin: await countingHelper() });
      await native.compilers();
      const single = (await readFile(calls, "utf8")).split("\n").filter(Boolean).length;
      await rm(calls, { force: true });

      await start({ bin: await countingHelper() });
      await Promise.all([native.compilers(), native.compilers(), native.compilers()]);
      const together = (await readFile(calls, "utf8")).split("\n").filter(Boolean).length;

      expect(single).toBeGreaterThan(0);
      expect(together).toBe(single);
    } finally {
      delete process.env.SCS_CALLS;
    }
  });
});
