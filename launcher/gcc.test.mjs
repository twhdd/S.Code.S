// The PC's GCC, found and run through the real sandbox. The real tests need GCC at MSYS2's default place.
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import os, { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { buildSandbox } from "../tools/build-sandbox.mjs";
import { createGcc, isToolchainRoot, parseDiagnostics, parseVersion } from "./gcc.mjs";
import { createNative } from "./native.mjs";

const GCC_BIN = "C:\\msys64\\ucrt64\\bin";
const HAS_GCC = process.platform === "win32" && existsSync(path.join(GCC_BIN, "g++.exe"));

let workspace;
let bin;
let empty;

beforeAll(async () => {
  if (!HAS_GCC) return;
  workspace = await mkdtemp(path.join(tmpdir(), "scs-gcc-test-"));
  bin = path.join(workspace, "bin");
  buildSandbox(bin);
  empty = path.join(workspace, "empty");
  await mkdir(empty);
}, 120_000);

afterAll(async () => {
  if (workspace) await rm(workspace, { recursive: true, force: true, maxRetries: 5 });
});

describe("what the sandbox may read", () => {
  test("accepts a compiler's own root and refuses a drive root, a home folder and an empty folder", async () => {
    expect(await isToolchainRoot(path.dirname(GCC_BIN))).toBe(HAS_GCC);
    expect(await isToolchainRoot(path.parse(process.cwd()).root)).toBe(false);
    expect(await isToolchainRoot(os.homedir())).toBe(false);
    expect(await isToolchainRoot(path.join(os.tmpdir(), "no-such-compiler-root"))).toBe(false);
  });
});

describe("reading GCC's output", () => {
  test("takes the version from the first line of --version", () => {
    expect(parseVersion("g++.exe (Rev3, Built by MSYS2 project) 16.2.0\nCopyright (C) 2026\n")).toBe("16.2.0");
    expect(parseVersion("something else")).toBeNull();
  });

  test("turns GCC's messages into diagnostics for the learner's file and ignores the rest", () => {
    const text = [
      "main.cpp:3:9: error: expected ';' before '}' token",
      "main.cpp:7:1: warning: control reaches end of non-void function [-Wreturn-type]",
      "In file included from main.cpp:1:",
      "main.cpp:1:10: fatal error: nope.h: No such file or directory",
      "ld.exe: undefined reference to `main'",
    ].join("\r\n");

    expect(parseDiagnostics(text)).toEqual([
      { file: "main.cpp", line: 3, column: 9, severity: "error", message: "expected ';' before '}' token" },
      {
        file: "main.cpp",
        line: 7,
        column: 1,
        severity: "warning",
        message: "control reaches end of non-void function [-Wreturn-type]",
      },
      { file: "main.cpp", line: 1, column: 10, severity: "error", message: "nope.h: No such file or directory" },
    ]);
  });
});

describe.skipIf(!HAS_GCC)("finding GCC", { timeout: 60_000 }, () => {
  test("finds GCC in its folder, with its version and the folder the sandbox would read", async () => {
    const info = await createGcc({ folders: [GCC_BIN] }).detect();

    expect(info).toMatchObject({
      found: true,
      version: expect.stringMatching(/^\d+\.\d+/),
      path: path.join(GCC_BIN, "g++.exe"),
      folder: path.dirname(GCC_BIN),
      needsAgreement: true,
    });
  });

  test("says it is not found when no folder has GCC", async () => {
    const info = await createGcc({ folders: [empty] }).detect();

    expect(info.found).toBe(false);
    expect(info.reason).toMatch(/GCC/);
  });

  test("refuses a GCC older than the minimum, with the version it found", async () => {
    const info = await createGcc({ folders: [GCC_BIN], minimum: 999 }).detect();

    expect(info.found).toBe(false);
    expect(info.reason).toMatch(/\d+\.\d+/);
    expect(info.reason).toContain("999");
  });

  test("reads the compiler folder only after the learner agrees", async () => {
    const gcc = createGcc({ folders: [GCC_BIN] });
    expect(() => gcc.compile(empty)).toThrow(/agree/);

    await gcc.allow();

    expect((await gcc.detect()).needsAgreement).toBe(false);
    expect(gcc.compile(empty).read).toEqual([path.dirname(GCC_BIN)]);
  });
});

describe.skipIf(!HAS_GCC)("compiling with GCC in the sandbox", { timeout: 180_000 }, () => {
  let native;

  beforeAll(async () => {
    const gcc = createGcc({ folders: [GCC_BIN] });
    native = createNative({ bin, temp: workspace, toolchains: { cpp: gcc } });
    await native.allow("cpp");
  }, 120_000);

  afterAll(async () => {
    await native?.close();
  });

  let lastId = 0;
  const cpp = (code, input = "") => ({ language: "cpp", code, input, id: `gcc-run-${++lastId}`.padEnd(12, "0") });

  test("compiles a statically linked program that runs with no DLLs beside it", async () => {
    const result = await native.run(cpp('#include <iostream>\nint main() { std::cout << "hi\\n"; }'));

    expect(result).toMatchObject({ status: "ok", stdout: "hi\n", stderr: "" });
  });

  test("reports the learner's compile error with its line", async () => {
    const result = await native.run(cpp("int main() {\n  int x = ;\n}"));

    expect(result.status).toBe("compile-error");
    expect(result.diagnostics).toContainEqual(expect.objectContaining({ file: "main.cpp", line: 2, severity: "error" }));
  });

  test("passes the program its input", async () => {
    const code = '#include <iostream>\n#include <string>\nint main() { std::string name; std::getline(std::cin, name); std::cout << "hi " << name << "\\n"; }';

    await expect(native.run(cpp(code, "Sam\n"))).resolves.toMatchObject({ status: "ok", stdout: "hi Sam\n" });
  });
});
