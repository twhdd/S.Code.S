// What the app decides from the launcher's answer, against a real launcher with the real sandbox.
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { allowCompiler, chooseRunner } from "../src/runner/choice.ts";
import { buildSandbox } from "../tools/build-sandbox.mjs";
import { createDotnet } from "./dotnet.mjs";
import { createJava } from "./java.mjs";
import { createGcc } from "./gcc.mjs";
import { createNative } from "./native.mjs";
import { startServer } from "./server.mjs";

const GCC_BIN = "C:\\msys64\\ucrt64\\bin";
const HAS_GCC = process.platform === "win32" && existsSync(path.join(GCC_BIN, "g++.exe"));

let workspace;
let root;
let bin;
let empty;
let app;
let native;

/** What a browser does by itself: the page's address, and its Origin on a POST. */
const fromPage = (address) => (url, init = {}) =>
  fetch(new URL(url, address), { ...init, headers: { ...init.headers, Origin: new URL(address).origin } });

/** Starts the launcher with these toolchains, or without /api when none are given. */
async function serve(toolchains) {
  await app?.close();
  native = toolchains && createNative({ bin, temp: workspace, toolchains });
  app = await startServer({ root, port: 0, native });
  return fromPage(app.url);
}

beforeAll(async () => {
  if (!HAS_GCC) return;
  workspace = await mkdtemp(path.join(tmpdir(), "scs-choice-test-"));
  root = path.join(workspace, "out");
  await mkdir(root);
  await writeFile(path.join(root, "index.html"), "home");
  bin = path.join(workspace, "bin");
  buildSandbox(bin);
  empty = path.join(workspace, "empty");
  await mkdir(empty);
}, 120_000);

afterAll(async () => {
  await app?.close();
  await native?.close();
  if (workspace) await rm(workspace, { recursive: true, force: true, maxRetries: 5 });
});

describe.skipIf(!HAS_GCC)("choosing the runner", { timeout: 120_000 }, () => {
  test("uses the browser when there is no launcher, as the dev server and static hosts do", async () => {
    const send = await serve(undefined);

    await expect(chooseRunner("cpp", send)).resolves.toEqual({ via: "browser" });
  });

  test("uses the browser, with the reason, when no compiler is found", async () => {
    const send = await serve({ cpp: createGcc({ folders: [empty] }) });

    await expect(chooseRunner("cpp", send)).resolves.toEqual({
      via: "browser",
      compiler: expect.objectContaining({ language: "cpp", found: false, reason: expect.stringMatching(/GCC/) }),
    });
  });

  test("uses the browser until the learner agrees, then the PC's GCC", async () => {
    const send = await serve({ cpp: createGcc({ folders: [GCC_BIN] }) });

    await expect(chooseRunner("cpp", send)).resolves.toEqual({
      via: "browser",
      compiler: expect.objectContaining({
        language: "cpp",
        found: true,
        usable: false,
        needsAgreement: true,
        folder: path.dirname(GCC_BIN),
      }),
    });

    await allowCompiler("cpp", send);

    await expect(chooseRunner("cpp", send)).resolves.toEqual(expect.objectContaining({ via: "native" }));
  });

  test("asks about .NET for C# too, and stays in the browser until the learner agrees", async () => {
    const send = await serve({ csharp: createDotnet({ folders: [empty] }) });

    await expect(chooseRunner("csharp", send)).resolves.toEqual({
      via: "browser",
      compiler: expect.objectContaining({ language: "csharp", found: false, reason: expect.stringMatching(/\.NET/) }),
    });
  });

  test("asks about a JDK for Java, and with none the code cannot run in the browser either", async () => {
    const send = await serve({ java: createJava({ folders: [empty] }) });

    await expect(chooseRunner("java", send)).resolves.toEqual({
      via: "browser",
      compiler: expect.objectContaining({ language: "java", found: false, reason: expect.stringMatching(/JDK/) }),
    });
  });

  test("keeps languages without a native runner in the browser, whatever the launcher says", async () => {
    const send = await serve({ cpp: createGcc({ folders: [GCC_BIN] }) });

    await expect(chooseRunner("python", send)).resolves.toEqual({ via: "browser" });
  });
});
