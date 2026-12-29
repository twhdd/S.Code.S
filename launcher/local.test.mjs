// The app's side and the launcher's side together: createRunner over localChannel, real sandbox.
import { copyFile, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { createRunner, localChannel, RunnerUnavailableError } from "../src/runner/client.ts";
import { buildSandbox } from "../tools/build-sandbox.mjs";
import { createNative } from "./native.mjs";
import { probeToolchain } from "./probeToolchain.fixture.mjs";
import { startServer } from "./server.mjs";

let workspace;
let app;
let native;

/** What a browser does by itself: the page's address, and its Origin on a POST. */
const fromPage = (address) => (url, init) =>
  fetch(new URL(url, address), { ...init, headers: { ...init.headers, Origin: new URL(address).origin } });

const runner = () => createRunner(localChannel(fromPage(app.url)));
const cpp = (code, stdin) => ({ language: "cpp", files: { "main.cpp": code }, stdin });
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

beforeAll(async () => {
  if (process.platform !== "win32") return;
  workspace = await mkdtemp(path.join(tmpdir(), "scs-local-test-"));
  const root = path.join(workspace, "out");
  await mkdir(root);
  await writeFile(path.join(root, "index.html"), "home");
  const bin = path.join(workspace, "bin");
  buildSandbox(bin);
  const compiler = path.join(workspace, "compiler");
  await mkdir(compiler);
  await copyFile(path.join(bin, "probe.exe"), path.join(compiler, "probe.exe"));
  native = createNative({ bin, temp: workspace, toolchains: { cpp: probeToolchain(compiler) }, limits: { runMs: 30_000 } });
  app = await startServer({ root, port: 0, native });
  await native.ready();
}, 120_000);

afterAll(async () => {
  await app?.close();
  if (workspace) await rm(workspace, { recursive: true, force: true, maxRetries: 5 });
});

describe.skipIf(process.platform !== "win32")("the local channel", { timeout: 60_000 }, () => {
  test("runs the main file natively and gives back its result", async () => {
    await expect(runner().run(cpp("echo", "hi"))).resolves.toMatchObject({ status: "ok", stdout: "hi" });
  });

  test("checks printed output, as the course checks do", async () => {
    const report = await runner().check({
      language: "cpp",
      files: { "main.cpp": "echo" },
      checks: [
        { id: "a", type: "output", stdin: "one", expected: "one", message: "no" },
        { id: "b", type: "output", stdin: "two", expected: "two", message: "no" },
      ],
    });

    expect(report.passed).toBe(true);
  });

  test("stops the run in hand", async () => {
    const run = runner();
    const running = run.run(cpp("hang\nx"));
    // A full run starts many sandboxed programs at once, so the first one can take several seconds to print.
    await sleep(10_000);

    run.stop();

    await expect(running).resolves.toMatchObject({ status: "stopped", stdout: "x" });
  });

  test("ends the program when the runner is thrown away", async () => {
    const run = runner();
    const running = run.run(cpp("hang\nx"));
    await sleep(2000);
    const started = Date.now();

    run.dispose();

    await expect(running).resolves.toMatchObject({ status: "stopped" });
    // It would wait 30 s behind the program if that were still running.
    await expect(runner().run(cpp("echo", "next"))).resolves.toMatchObject({ stdout: "next" });
    expect(Date.now() - started).toBeLessThan(15_000);
  });

  test("says why a language cannot run", async () => {
    const running = runner().run({ language: "java", files: { "Main.java": "" } });

    await expect(running).rejects.toThrow(new RunnerUnavailableError("Not supported yet."));
  });

  test("says so when the launcher has gone", async () => {
    const lost = createRunner(localChannel(fromPage("http://127.0.0.1:1/")));

    await expect(lost.run(cpp("echo"))).rejects.toThrow("S.Code.S did not answer");
  });

  // The checks refuse a call check before any job is sent (checks.test.ts), so this posts the job itself.
  test("refuses a call job, which only the browser runners can answer", async () => {
    const channel = localChannel(fromPage(app.url));
    const answered = new Promise((resolve) => channel.subscribe((data) => data.type === "unavailable" && resolve(data)));

    channel.post({
      type: "run",
      id: 7,
      job: { language: "java", files: { "Main.java": "" }, stdin: "", call: { function: "f", args: [] } },
    });

    await expect(answered).resolves.toMatchObject({
      type: "unavailable",
      id: 7,
      message: "The compiler on this PC only runs programs.",
    });
  });
});
