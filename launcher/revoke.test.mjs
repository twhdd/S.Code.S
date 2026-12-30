// Taking the sandbox's folder permission back. Temp folders only: never revoke from a real compiler here.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { copyFile, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { request } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, test } from "vitest";
import { allowCompiler, chooseRunner, revokeCompiler } from "../src/runner/choice.ts";
import { buildSandbox } from "../tools/build-sandbox.mjs";
import { createDotnet } from "./dotnet.mjs";
import { createGcc } from "./gcc.mjs";
import { createNative } from "./native.mjs";
import { probeToolchain } from "./probeToolchain.fixture.mjs";
import { startServer } from "./server.mjs";

/** The sandbox's own SID, as icacls shows it: the long form only an AppContainer profile has. */
const OURS = /S-1-15-2-\d{5,}(?:-\d+){6}/;
const OTHER_APP = "S-1-15-2-11111-2-3-4-5-6-7";

let workspace;
let bin;
let helper;
let count = 0;

const icacls = (...args) => execFileSync("icacls", args, { encoding: "utf8" });
const permissions = (mode, ...folders) => execFileSync(helper, [mode, ...folders], { encoding: "utf8" }).trim();

/** A compiler folder: the probe, and a file already below it. */
async function compilerFolder() {
  const folder = path.join(workspace, `compiler-${++count}`);
  await mkdir(path.join(folder, "nested"), { recursive: true });
  await copyFile(path.join(bin, "probe.exe"), path.join(folder, "probe.exe"));
  await writeFile(path.join(folder, "nested", "old.txt"), "old");
  return folder;
}

/** Grants a folder the way a run does, through the real sandbox. */
async function grant(folder) {
  const work = path.join(workspace, `work-${++count}`);
  await mkdir(work);
  execFileSync(helper, [
    "--report", `${work}.txt`, "--work", work, "--read", folder, "--timeout-ms", "20000", "--memory-mb", "256",
    "--processes", "1", "--", path.join(folder, "probe.exe"), "echo",
  ]);
}

/** A stand-in language that needs agreement, as the real ones do, and runs in the real sandbox. */
function agreeing(folder) {
  let agreed = false;
  const base = probeToolchain(folder);
  return {
    ...base,
    detect: async () => ({ ...(await base.detect()), folder, needsAgreement: !agreed }),
    allow: async () => void (agreed = true),
    forget: () => void (agreed = false),
    grantable: async () => [folder],
  };
}

beforeAll(async () => {
  workspace = await mkdtemp(path.join(tmpdir(), "scs-revoke-test-"));
  if (process.platform !== "win32") return;
  bin = path.join(workspace, "bin");
  helper = buildSandbox(bin).helper;
}, 120_000);

afterAll(async () => {
  if (workspace) await rm(workspace, { recursive: true, force: true, maxRetries: 5 });
});

describe.skipIf(process.platform !== "win32")("the helper", { timeout: 60_000 }, () => {
  test("removes its own entry from the folder and everything below it, and nobody else's", async () => {
    const folder = await compilerFolder();
    icacls(folder, "/grant", "*S-1-1-0:(OI)(CI)(R)", `*${OTHER_APP}:(OI)(CI)(R)`);
    await grant(folder);
    await writeFile(path.join(folder, "nested", "new.txt"), "new");
    const places = [folder, path.join(folder, "nested", "old.txt"), path.join(folder, "nested", "new.txt")];
    const ours = OURS.exec(icacls(folder).replaceAll(OTHER_APP, ""))[0];
    for (const place of places) expect(icacls(place)).toContain(ours);
    expect(permissions("--granted", folder)).toBe("1");
    const others = () =>
      icacls(folder)
        .split(/\r?\n/)
        .filter((line) => line.includes("(") && !line.includes(ours))
        .map((line) => line.replace(folder, "").trim());
    const before = others();

    permissions("--revoke", folder);

    for (const place of places) expect(icacls(place)).not.toContain(ours);
    expect(others()).toEqual(before);
    expect(permissions("--granted", folder)).toBe("0");
  });

  test("answers for several folders at once, and ignores one that is not there", async () => {
    const granted = await compilerFolder();
    const plain = await compilerFolder();
    await grant(granted);

    expect(permissions("--granted", plain, granted, path.join(workspace, "no-such"))).toBe("010");
  });

  // The copy a child inherits from its parent goes when the parent's entry does, so the check comes after all the changes.
  test("revokes a folder and the one above it in either order, without reporting a failure", async () => {
    const parent = await compilerFolder();
    const child = path.join(parent, "nested");
    await grant(parent);
    const sid = OURS.exec(icacls(parent))[0];
    icacls(child, "/grant", `*${sid}:(OI)(CI)(R)`);
    expect(permissions("--granted", child)).toBe("1");

    expect(permissions("--revoke", child, parent)).toBe("00");

    expect(icacls(child)).not.toContain(sid);
    expect(icacls(parent)).not.toContain(sid);
  });

  test("still reports a folder whose permission comes from a folder above it that stays granted", async () => {
    const parent = await compilerFolder();
    const child = path.join(parent, "nested");
    await grant(parent);
    const sid = OURS.exec(icacls(parent))[0];
    icacls(child, "/grant", `*${sid}:(OI)(CI)(R)`);

    expect(() => permissions("--revoke", child)).toThrow(/still there/);
  });

  test("goes on to the other folders when one cannot be changed, and says so", async () => {
    const stuck = await compilerFolder();
    const fine = await compilerFolder();
    await grant(stuck);
    await grant(fine);
    // With this, the folder's owner may read its permissions but no longer change them.
    icacls(stuck, "/grant", "*S-1-3-4:(R)");
    icacls(stuck, "/deny", `${process.env.USERNAME}:(WDAC)`);

    expect(() => permissions("--revoke", stuck, fine)).toThrow();

    expect(permissions("--granted", stuck, fine)).toBe("10");
  });

  // Writing there needs an administrator, so this fails if anything is written.
  test.skipIf(!existsSync("C:\\Program Files\\dotnet"))("writes nothing where it has no entry", () => {
    expect(() => permissions("--revoke", "C:\\Program Files\\dotnet")).not.toThrow();
  });
});

// A stand-in GCC in a temp folder, compiled by the real GCC: `--version` answers, a compile copies itself
// to the output named last, and a run with no arguments prints "ran". Nothing outside the temp folder is granted.
const GCC_BIN = "C:\\msys64\\ucrt64\\bin";
const STUB = `#include <stdio.h>
#include <string.h>
int main(int argc, char **argv) {
  if (argc == 2 && strcmp(argv[1], "--version") == 0) { puts("gcc (stub) 16.0.0"); return 0; }
  if (argc < 2) { puts("ran"); return 0; }
  FILE *from = fopen(argv[0], "rb");
  FILE *to = fopen(argv[argc - 1], "wb");
  if (!from || !to) return 2;
  char buffer[4096];
  size_t n;
  while ((n = fread(buffer, 1, sizeof buffer, from)) > 0) fwrite(buffer, 1, n, to);
  fclose(from);
  fclose(to);
  return 0;
}
`;

describe.skipIf(process.platform !== "win32" || !existsSync(path.join(GCC_BIN, "gcc.exe")))(
  "one agreement for C and C++ in the sandbox",
  { timeout: 180_000 },
  () => {
    let native;
    let root;

    beforeAll(async () => {
      root = path.join(workspace, "fake-gcc");
      await mkdir(path.join(root, "bin"), { recursive: true });
      await mkdir(path.join(root, "include"));
      await mkdir(path.join(root, "lib"));
      const source = path.join(workspace, "stub.c");
      await writeFile(source, STUB);
      const gcc = path.join(root, "bin", "gcc.exe");
      execFileSync(path.join(GCC_BIN, "gcc.exe"), ["-O0", "-static", source, "-o", gcc]);
      await copyFile(gcc, path.join(root, "bin", "g++.exe"));
      const agreed = new Set();
      const folders = [path.join(root, "bin")];
      native = createNative({
        bin,
        temp: workspace,
        toolchains: {
          c: createGcc({ language: "c", agreed, folders }),
          cpp: createGcc({ agreed, folders }),
        },
      });
    }, 120_000);

    afterAll(async () => {
      await native?.close();
    });

    const job = (language) => ({
      language,
      code: "int main(void) { return 0; }",
      input: "",
      id: `shared-${language}-${++count}`.padEnd(12, "0"),
    });
    const cppEntry = async () => (await native.compilers()).find((entry) => entry.language === "cpp");

    test("C++ needs the agreement C gives, and taking it back through C refuses both", async () => {
      await expect(native.run(job("cpp"))).rejects.toMatchObject({ status: 403 });

      await native.allow("c");
      await expect(native.run(job("cpp"))).resolves.toMatchObject({ status: "ok", stdout: "ran\n" });

      await native.revoke("c");
      await expect(native.run(job("cpp"))).rejects.toMatchObject({ status: 403 });
      await expect(native.run(job("c"))).rejects.toMatchObject({ status: 403 });
      expect(await cppEntry()).not.toHaveProperty("granted");
      expect(OURS.test(icacls(path.join(root, "bin")))).toBe(false);
    });
  },
);

describe.skipIf(process.platform !== "win32")("taking a permission back", { timeout: 60_000 }, () => {
  let native;
  let app;

  afterEach(async () => {
    await app?.close();
    await native?.close();
    app = native = undefined;
  });

  const start = (folder) => (native = createNative({ bin, temp: workspace, toolchains: { cpp: agreeing(folder) } }));
  const job = (code = "echo") => ({ language: "cpp", code, input: "", id: `revoke-run-${++count}`.padEnd(12, "0") });
  const listed = async () => (await native.compilers()).find((entry) => entry.language === "cpp");

  test("needs agreement again, and works after agreeing again", async () => {
    const folder = await compilerFolder();
    start(folder);
    await native.allow("cpp");
    expect((await native.run(job())).status).toBe("ok");
    expect(await listed()).toMatchObject({ granted: true, usable: true });

    await native.revoke("cpp");

    expect(icacls(folder)).not.toMatch(OURS);
    expect(await listed()).toMatchObject({ needsAgreement: true, usable: false });
    expect(await listed()).not.toHaveProperty("granted");
    await expect(native.run(job())).rejects.toMatchObject({ status: 403 });
    await native.allow("cpp");
    expect((await native.run(job())).status).toBe("ok");
  });

  test("works after a restart, when nothing is agreed but the entry is still on disk", async () => {
    const folder = await compilerFolder();
    await grant(folder);
    start(folder);
    expect(await listed()).toMatchObject({ granted: true, needsAgreement: true });

    await native.revoke("cpp");

    expect(icacls(folder)).not.toMatch(OURS);
  });

  test("waits for the run in progress", async () => {
    const folder = await compilerFolder();
    start(folder);
    await native.allow("cpp");
    const order = [];
    const running = native.run(job("sleep\n500")).then((result) => order.push(result.status));
    const revoking = native.revoke("cpp").then(() => order.push("revoked"));

    await Promise.all([running, revoking]);

    expect(order).toEqual(["ok", "revoked"]);
    expect(icacls(folder)).not.toMatch(OURS);
  });

  test("still finds the folder when the compiler no longer names it, after a restart", async () => {
    const folder = await compilerFolder();
    const record = path.join(workspace, `record-${++count}`, "granted.json");
    const toolchains = () => ({ cpp: agreeing(folder) });
    native = createNative({ bin, temp: workspace, record, toolchains: toolchains() });
    await native.allow("cpp");
    await native.run(job());
    await native.close();
    // As when its folder has left PATH.
    native = createNative({ bin, temp: workspace, record, toolchains: { cpp: { ...agreeing(folder), grantable: async () => [] } } });
    expect(await listed()).toMatchObject({ granted: true });

    await native.revoke("cpp");

    expect(icacls(folder)).not.toMatch(OURS);
    expect(await listed()).not.toHaveProperty("granted");
  });

  // The record is written beside itself and renamed into place, so only the finished list is ever seen.
  test("writes the granted folders whole, and leaves no temporary file beside them", async () => {
    const folder = await compilerFolder();
    const dir = path.join(workspace, `record-${++count}`);
    native = createNative({ bin, temp: workspace, record: path.join(dir, "granted.json"), toolchains: { cpp: agreeing(folder) } });
    await native.allow("cpp");
    await native.run(job());
    expect(JSON.parse(await readFile(path.join(dir, "granted.json"), "utf8")).cpp).toEqual([expect.any(String)]);
    expect(await readdir(dir)).toEqual(["granted.json"]);
  });

  // Noting a folder must not replace a record it could not read: that would erase the other languages' folders.
  test("runs nothing, and writes nothing, when the record cannot be read before a run", async () => {
    const folder = await compilerFolder();
    const record = path.join(workspace, `record-${++count}`, "granted.json");
    await mkdir(path.dirname(record));
    const text = '{"java": ["C:\\\\jdk"]';
    await writeFile(record, text);
    native = createNative({ bin, temp: workspace, record, toolchains: { cpp: agreeing(folder) } });
    await native.allow("cpp");

    await expect(native.run(job())).rejects.toMatchObject({ status: 500 });
    expect(await readFile(record, "utf8")).toBe(text);
  });

  test("does not report success when it has no helper to remove the permission with", async () => {
    const folder = await compilerFolder();
    await grant(folder);
    native = createNative({ bin: path.join(workspace, "no-bin"), temp: workspace, toolchains: { cpp: agreeing(folder) } });

    await expect(native.revoke("cpp")).rejects.toMatchObject({ status: 500 });
    expect(icacls(folder)).toMatch(OURS);
  });

  test("agreeing while a removal waits takes effect after it", async () => {
    const folder = await compilerFolder();
    start(folder);
    await native.allow("cpp");
    const running = native.run(job("sleep\n500"));
    const revoking = native.revoke("cpp");
    const allowing = native.allow("cpp");

    await Promise.all([running, revoking, allowing]);

    expect(await listed()).toMatchObject({ usable: true });
    expect(icacls(folder)).not.toMatch(OURS);
  });

  test("is asked for by the page with a language only, under the same checks as allowing", async () => {
    const folder = await compilerFolder();
    start(folder);
    const root = path.join(workspace, `out-${++count}`);
    await mkdir(root);
    await writeFile(path.join(root, "index.html"), "home");
    app = await startServer({ root, port: 0, native });
    const own = new URL(app.url).origin;
    const send = (url, init = {}) => fetch(new URL(url, own), { ...init, headers: { Origin: own, ...init.headers } });
    await allowCompiler("cpp", send);
    await native.run(job());

    const post = (headers) => fetch(`${own}/api/revoke`, { method: "POST", headers, body: '{"language":"cpp"}' });
    expect((await post({ Origin: "http://evil.example", "Content-Type": "application/json" })).status).toBe(403);
    expect((await post({ Origin: own, "Content-Type": "text/plain" })).status).toBe(415);
    const wrongHost = await new Promise((resolve, reject) => {
      const headers = { Host: "evil.example", Origin: own, "Content-Type": "application/json" };
      request(`${own}/api/revoke`, { method: "POST", headers }, (res) => resolve(res.resume().statusCode))
        .on("error", reject)
        .end('{"language":"cpp"}');
    });
    expect(wrongHost).toBe(403);
    expect(icacls(folder)).toMatch(OURS);

    await revokeCompiler("cpp", send);

    expect(icacls(folder)).not.toMatch(OURS);
    await expect(chooseRunner("cpp", send)).resolves.toMatchObject({ via: "browser", compiler: { needsAgreement: true } });
  });
});

describe("each compiler", () => {
  test("GCC names every root of its own that could hold an entry, and forgets the agreement", async () => {
    const folder = path.join(workspace, "gcc-root");
    for (const part of ["bin", "include", "lib"]) await mkdir(path.join(folder, part), { recursive: true });
    const gcc = createGcc({ folders: [path.join(folder, "bin"), path.join(folder, "bin"), tmpdir()] });

    await expect(gcc.grantable()).resolves.toEqual([folder]);
    gcc.forget();
    expect(() => gcc.compile(folder)).toThrow(/agree/);
  });

  test(".NET names its own folders and forgets the agreement", async () => {
    const base = await mkdtemp(path.join(workspace, "net-"));
    const folder = path.join(base, "dotnet");
    await mkdir(path.join(folder, "host", "fxr"), { recursive: true });
    await mkdir(path.join(folder, "shared", "Microsoft.NETCore.App", "10.0.1"), { recursive: true });
    await writeFile(path.join(folder, "dotnet.exe"), "");
    await writeFile(path.join(base, "host.dll"), "");
    const dotnet = createDotnet({ folders: [folder, base], host: base, home: path.join(base, "home") });

    const [named, ...more] = await dotnet.grantable();
    expect([path.basename(named), more]).toEqual(["dotnet", []]);
    await dotnet.allow();
    dotnet.forget();

    expect(() => dotnet.run(base, "copy")).toThrow(/agree/);
    expect((await dotnet.detect()).needsAgreement).toBe(true);
  });
});

// The record is only read and written here: no helper runs, because no folder is granted.
describe("the record of granted folders when it cannot be read", () => {
  const unreadable = [
    ["is cut short", '{"java": ["C:\\\\jdk"], "cpp": ["C:\\\\gcc"]'],
    ["is empty", ""],
    ["is not an object", "[]"],
    ["is null", "null"],
  ];

  test.each(unreadable)("a revoke fails and writes nothing when the record %s", async (_, text) => {
    const dir = path.join(workspace, `record-${++count}`);
    const record = path.join(dir, "granted.json");
    await mkdir(dir);
    await writeFile(record, text);
    const native = createNative({
      bin: path.join(workspace, "no-bin"),
      temp: workspace,
      record,
      toolchains: { cpp: { forget() {}, grantable: async () => [] } },
    });

    await expect(native.revoke("cpp")).rejects.toMatchObject({ status: 500 });
    expect(await readFile(record, "utf8")).toBe(text);
    await native.close();
  });

  test("a revoke of a language with no record entry still succeeds when no record exists yet", async () => {
    const record = path.join(workspace, `record-${++count}`, "granted.json");
    const native = createNative({
      bin: path.join(workspace, "no-bin"),
      temp: workspace,
      record,
      toolchains: { cpp: { forget() {}, grantable: async () => [] } },
    });

    await expect(native.revoke("cpp")).resolves.toBeUndefined();
    expect(existsSync(record)).toBe(false);
    await native.close();
  });
});
