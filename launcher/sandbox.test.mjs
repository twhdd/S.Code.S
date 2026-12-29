import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { copyFile, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { networkInterfaces, tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { buildSandbox } from "../tools/build-sandbox.mjs";

let built;
let root;
let probe;

function run(program, args, input = "") {
  return new Promise((resolve, reject) => {
    const child = spawn(program, args);
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8").on("data", (text) => (stdout += text));
    child.stderr.setEncoding("utf8").on("data", (text) => (stderr += text));
    child.on("error", reject);
    child.on("close", (status) => resolve({ status, stdout, stderr }));
    child.stdin.end(input);
  });
}

const probeDirectly = (args) => run(probe, args);

const folder = (prefix) => mkdtemp(path.join(root, prefix));

async function sandbox(args, options = {}) {
  const { input, read = [], tools = [], timeoutMs = 5000, memoryMb = 256, processes = 1 } = options;
  const program = options.program ?? probe;
  const work = options.work ?? (await folder("work-"));
  const report = path.join(await folder("report-"), "report.txt");
  const helperArgs = ["--report", report, "--work", work];
  for (const dir of [path.dirname(program), ...read]) helperArgs.push("--read", dir);
  for (const dir of tools) helperArgs.push("--path", dir);
  helperArgs.push("--timeout-ms", String(timeoutMs), "--memory-mb", String(memoryMb));
  helperArgs.push("--processes", String(processes), "--", program, ...args);
  const result = await run(built.helper, helperArgs, input);
  const text = existsSync(report) ? (await readFile(report, "utf8")).trim() : "";
  return { ...result, report: text };
}

const addresses = () => {
  const external = Object.values(networkInterfaces())
    .flat()
    .find((entry) => entry.family === "IPv4" && !entry.internal);
  return ["127.0.0.1", ...(external ? [external.address] : [])];
};

describe.skipIf(process.platform !== "win32")("the Windows sandbox", { timeout: 30_000 }, () => {
  beforeAll(async () => {
    built = buildSandbox();
    root = await mkdtemp(path.join(tmpdir(), "scs-sandbox-"));
    probe = path.join(await folder("probe-"), "probe.exe");
    await copyFile(built.probe, probe);
  }, 120_000);

  afterAll(async () => {
    if (root) await rm(root, { recursive: true, force: true });
  });

  test("runs a program and passes its input and output through", async () => {
    const result = await sandbox(["echo"], { input: "hi\n" });

    expect(result).toMatchObject({ status: 0, report: "exit 0", stdout: "hi\n" });
  });

  // A compiler's own DLLs sit beside it, and the sandbox's PATH is System32 alone.
  test("puts the tool folders it is given on PATH, after System32", async () => {
    const tools = await folder("tools-");

    const result = await sandbox(["env"], { tools: [tools] });

    const pathLine = result.stdout.split(/\r?\n/).find((line) => line.startsWith("PATH="));
    expect(pathLine).toMatch(/;.+$/);
    expect(pathLine.endsWith(`;${tools}`)).toBe(true);
  });

  // GCC keeps its temporary files in the AppContainer's own temp folder, which must exist.
  test("gives the program a temp folder inside its work folder", async () => {
    const work = await folder("work-");

    await sandbox(["env"], { work });

    expect(existsSync(path.join(work, "Packages", "scodes.runner", "AC", "Temp"))).toBe(true);
  });

  test("cannot read a file outside its folders", async () => {
    const secret = path.join(await folder("secret-"), "secret.txt");
    await writeFile(secret, "s3cret");
    expect((await probeDirectly(["read", secret])).stdout).toContain("s3cret");

    const result = await sandbox(["read", secret]);

    expect(result.report).toBe("exit 1");
    expect(result.stdout).not.toContain("s3cret");
  });

  test("cannot write outside its work folder", async () => {
    const outside = await folder("outside-");
    expect((await probeDirectly(["write", path.join(outside, "control")])).status).toBe(0);

    const target = path.join(outside, "sandboxed");
    const result = await sandbox(["write", target]);

    expect(result.report).toBe("exit 1");
    expect(existsSync(target)).toBe(false);
  });

  test("can write inside its work folder", async () => {
    const work = await folder("work-");

    const result = await sandbox(["write", path.join(work, "made")], { work });

    expect(result.report).toBe("exit 0");
    expect(existsSync(path.join(work, "made"))).toBe(true);
  });

  test.each(addresses())("cannot connect to a listener on this PC at %s", async (host) => {
    let connections = 0;
    const server = createServer((socket) => {
      connections += 1;
      socket.on("error", () => {}).end();
    });
    await new Promise((resolve) => server.listen(0, host, resolve));
    const port = String(server.address().port);
    try {
      expect((await probeDirectly(["connect", host, port])).status).toBe(0);
      await expect.poll(() => connections).toBe(1);

      const result = await sandbox(["connect", host, port]);
      await new Promise((resolve) => setTimeout(resolve, 200));

      expect(result.report).toBe("exit 1");
      expect(connections).toBe(1);
    } finally {
      server.close();
    }
  });

  // The address needs no name lookup, so a failed lookup alone cannot pass it.
  test.each(["1.1.1.1", "one.one.one.one"])(
    "cannot connect to the internet (%s)",
    async (host, context) => {
      if ((await probeDirectly(["connect", host, "443"])).status !== 0) context.skip();

      const result = await sandbox(["connect", host, "443"]);

      expect(result.report).toBe("exit 1");
    },
  );

  test("uses a --read folder that is already readable without changing it", async () => {
    const readable = path.join(process.env.ProgramFiles, "dotnet");
    const permissions = () => spawnSync("icacls", [readable], { encoding: "utf8" }).stdout;
    const before = permissions();
    expect(before).toContain("ALL APPLICATION PACKAGES");

    const result = await sandbox(["echo"], { read: [readable] });

    expect(result.report).toBe("exit 0");
    expect(permissions()).toBe(before);
  });

  const alive = (pid) => {
    try {
      return process.kill(pid, 0);
    } catch {
      return false;
    }
  };

  test("ends a program that runs too long", async () => {
    const started = Date.now();

    const result = await sandbox(["sleep", "60000"], { timeoutMs: 500 });

    expect(result).toMatchObject({ status: 0, report: "timeout" });
    expect(Date.now() - started).toBeLessThan(3000);
  });

  test("refuses more memory than the limit", async () => {
    expect((await sandbox(["alloc", "32"], { memoryMb: 128 })).report).toBe("exit 0");

    const result = await sandbox(["alloc", "512"], { memoryMb: 128 });

    expect(result.report).toMatch(/^exit (?!0$)\d+$/);
  });

  test("refuses more processes than the limit", async () => {
    const result = await sandbox(["spawn"], { processes: 1, timeoutMs: 1000 });

    expect(result.report).toBe("exit 1");
    expect(result.stdout).toBe("");
  });

  test("ends child processes with the program", async () => {
    const result = await sandbox(["spawn"], { processes: 2, timeoutMs: 1000 });
    const child = Number(result.stdout);

    expect(result.report).toBe("timeout");
    expect(child).toBeGreaterThan(0);
    await expect.poll(() => alive(child)).toBe(false);
  });

  test("leaves nothing running when the helper is killed", async () => {
    const report = path.join(await folder("report-"), "report.txt");
    const helper = spawn(built.helper, [
      ...["--report", report, "--work", await folder("work-"), "--read", path.dirname(probe)],
      ...["--timeout-ms", "20000", "--memory-mb", "256", "--processes", "2", "--", probe, "spawn"],
    ]);
    const child = await new Promise((resolve) => helper.stdout.once("data", (text) => resolve(Number(text))));
    expect(alive(child)).toBeTruthy();

    helper.kill();

    await expect.poll(() => alive(child)).toBe(false);
  });

  test("gives the program a minimal environment", async () => {
    process.env.SCS_PARENT_SECRET = "do-not-pass";

    const result = await sandbox(["env"]);
    delete process.env.SCS_PARENT_SECRET;

    expect(result.report).toBe("exit 0");
    expect(result.stdout).not.toContain("do-not-pass");
    expect(result.stdout).not.toMatch(/^USERPROFILE=/im);
  });

  test("works from folders with spaces and non-English letters", async () => {
    const parent = await folder("my code \u0645-");
    const program = path.join(parent, "probe.exe");
    await copyFile(built.probe, program);
    const work = await mkdtemp(path.join(parent, "my work \u0645-"));

    const result = await sandbox(["echo"], { program, work, input: "hi\n" });

    expect(result).toMatchObject({ report: "exit 0", stdout: "hi\n" });
  });

  test("passes arguments unchanged", async () => {
    const args = ["a b", 'say "hi"', "C:\\dir\\", 'ends \\"', ""];

    const result = await sandbox(["args", ...args]);

    expect(result.report).toBe("exit 0");
    expect(result.stdout).toBe(args.map((argument) => `${argument}\n`).join(""));
  });

  test("runs two programs at once", async () => {
    // A folder neither has permission for yet, so both change it at the same moment.
    const shared = await folder("shared-");

    const results = await Promise.all(
      ["one", "two"].map((input) => sandbox(["echo"], { input, read: [shared] })),
    );

    expect(results.map((result) => [result.report, result.stdout])).toEqual([
      ["exit 0", "one"],
      ["exit 0", "two"],
    ]);
  });

  // Windows fails some calls when several helpers set up the same profile at the same moment.
  test("sets up many programs started at the same moment", { timeout: 120_000 }, async () => {
    for (let round = 0; round < 4; round++) {
      const results = await Promise.all(Array.from({ length: 24 }, () => sandbox(["echo"])));
      expect(results.map((result) => result.report).filter((report) => report !== "exit 0")).toEqual([]);
    }
  });

  test("does not run the program or write through a report that already exists", async () => {
    const report = path.join(await folder("report-"), "report.txt");
    const marker = path.join(await folder("work-"), "ran");
    await writeFile(report, "someone else's file");

    const result = await run(built.helper, [
      ...["--report", report, "--work", path.dirname(marker), "--read", path.dirname(probe)],
      ...["--timeout-ms", "5000", "--memory-mb", "256", "--processes", "1"],
      ...["--", probe, "write", marker],
    ]);

    expect(result.status).toBe(2);
    expect(await readFile(report, "utf8")).toBe("someone else's file");
    expect(existsSync(marker)).toBe(false);
  });

  test("does not run the program when the sandbox cannot be set up", async () => {
    const marker = path.join(await folder("outside-"), "ran");

    const result = await sandbox(["write", marker], { work: path.join(root, "missing") });

    expect(result.status).toBe(2);
    expect(result.report).toMatch(/^error /);
    expect(existsSync(marker)).toBe(false);
  });
});
