// The PC's GCC, found and run through the real sandbox. The real tests need GCC at MSYS2's default place.
import { existsSync } from "node:fs";
import { copyFile, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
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

  test("never reads a compiler folder given as a relative PATH entry", async () => {
    // A copy of this program stands in for g++: it answers --version, and its folder has include and lib.
    const root = await mkdtemp(path.join(tmpdir(), "scs-gcc-relative-"));
    await mkdir(path.join(root, "include"));
    await mkdir(path.join(root, "lib"));
    await mkdir(path.join(root, "bin"));
    await copyFile(process.execPath, path.join(root, "bin", "g++.exe"));
    const before = process.cwd();
    process.chdir(root);
    try {
      const info = await createGcc({ folders: ["bin"] }).detect();
      expect(info.found).toBe(false);
    } finally {
      process.chdir(before);
      await rm(root, { recursive: true, force: true, maxRetries: 5 });
    }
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

// C uses the same GCC folder, folder rules and agreement as C++; only its program and flags differ.
describe.skipIf(!HAS_GCC)("C beside C++ in gcc.mjs", { timeout: 180_000 }, () => {
  test("gives C its own program and arguments: gcc.exe, C17 and main.c, none of C++'s", async () => {
    const c = createGcc({ language: "c", folders: [GCC_BIN] });
    await c.allow();

    const step = c.compile(empty);

    expect(step.program).toBe(path.join(GCC_BIN, "gcc.exe"));
    expect(step.args).toEqual(expect.arrayContaining(["-std=c17", "main.c", "-o", "program.exe"]));
    expect(step.args).not.toContain("-fno-exceptions");
    expect(step.args).not.toContain("-std=c++20");
  });

  test("allowing through C lets C++ go on, and taking it back through C stops both", async () => {
    const agreed = new Set();
    const c = createGcc({ language: "c", agreed, folders: [GCC_BIN] });
    const cpp = createGcc({ agreed, folders: [GCC_BIN] });

    await c.allow();
    expect((await cpp.detect()).needsAgreement).toBe(false);

    c.forget();
    // No detect() here: the answer C++ gave before must not still count.
    expect(() => cpp.compile(empty)).toThrow(/agree/);
    expect((await c.detect()).needsAgreement).toBe(true);
    expect((await cpp.detect()).needsAgreement).toBe(true);
  });
});

describe.skipIf(!HAS_GCC)("compiling C with GCC in the sandbox", { timeout: 180_000 }, () => {
  let native;
  let secret;

  beforeAll(async () => {
    const outside = path.join(workspace, "outside");
    await mkdir(outside, { recursive: true });
    secret = path.join(outside, "secret.txt");
    await writeFile(secret, "outside");
    native = createNative({
      bin,
      temp: workspace,
      toolchains: { cpp: createGcc({ folders: [GCC_BIN] }), c: createGcc({ language: "c", folders: [GCC_BIN] }) },
    });
    await native.allow("c");
  }, 120_000);

  afterAll(async () => {
    await native?.close();
  });

  let lastId = 0;
  const c = (code, input = "") => ({ language: "c", code, input, id: `gcc-c-${++lastId}`.padEnd(12, "0") });

  test("compiles and runs a C program that reads its input", async () => {
    const code = '#include <stdio.h>\nint main(void) { char name[32]; scanf("%31s", name); printf("hi %s\\n", name); return 0; }';

    await expect(native.run(c(code, "Sam\n"))).resolves.toMatchObject({ status: "ok", stdout: "hi Sam\n" });
  });

  test("reports the learner's compile error on main.c with its line", async () => {
    const result = await native.run(c("int main(void) {\n  int x = ;\n  return 0;\n}"));

    expect(result.status).toBe("compile-error");
    expect(result.diagnostics).toContainEqual(expect.objectContaining({ file: "main.c", line: 2, severity: "error" }));
  });

  test("cannot open a file outside its folder", async () => {
    const code = `#include <errno.h>\n#include <stdio.h>\nint main(void) { FILE *f = fopen(${JSON.stringify(secret)}, "r"); if (f) { puts("read"); fclose(f); } else printf("denied %d\\n", errno); return 0; }`;

    const result = await native.run(c(code));

    expect(result).toMatchObject({ status: "ok", stdout: "denied 13\n" });
  });

  test("cannot connect to the network, even by loading the socket library itself", async () => {
    let connections = 0;
    const listener = createServer((socket) => {
      connections += 1;
      socket.on("error", () => {}).end();
    });
    await new Promise((resolve) => listener.listen(0, "127.0.0.1", resolve));
    const port = listener.address().port;
    const code = `#include <stdio.h>
#include <windows.h>
typedef int (WINAPI *Startup)(WORD, void *);
typedef unsigned long long Sock;
typedef Sock (WINAPI *Make)(int, int, int);
typedef int (WINAPI *Join)(Sock, const void *, int);
int main(void) {
  HMODULE dll = LoadLibraryA("ws2_32.dll");
  if (!dll) { puts("no socket library"); return 0; }
  char data[512] = {0};
  ((Startup)GetProcAddress(dll, "WSAStartup"))(0x0202, data);
  Sock s = ((Make)GetProcAddress(dll, "socket"))(2, 1, 6);
  printf("socket %d\\n", s != (Sock)-1); fflush(stdout);
  unsigned char addr[16] = {0};
  addr[0] = 2; addr[2] = ${port} >> 8; addr[3] = ${port} & 255; addr[4] = 127; addr[7] = 1;
  printf("connect %d\\n", ((Join)GetProcAddress(dll, "connect"))(s, addr, 16));
  return 0;
}`;
    try {
      const result = await native.run(c(code));

      // The sandbox holds the connect call instead of failing it, so the time limit ends the run.
      // What matters is that nothing reached the listener.
      expect(result.status).toBe("timeout");
      expect(result.stdout).toMatch(/^socket \d+\n$/);
      expect(result.stdout).not.toContain("connect 0");
      expect(connections).toBe(0);
    } finally {
      await new Promise((resolve) => listener.close(resolve));
    }
  });
});
