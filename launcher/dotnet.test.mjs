// The PC's .NET, found and run through the real sandbox. The real tests need .NET 10 in Program Files.
import { existsSync, readdirSync, realpathSync } from "node:fs";
import { mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import os, { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { buildCSharpHost } from "../tools/build-csharp-host.mjs";
import { buildSandbox } from "../tools/build-sandbox.mjs";
import { createDotnet, isDotnetRoot, parseDiagnostics } from "./dotnet.mjs";
import { createNative } from "./native.mjs";

const DOTNET = path.join(process.env.ProgramFiles ?? "C:\\Program Files", "dotnet");
const RUNTIMES = path.join(DOTNET, "shared", "Microsoft.NETCore.App");
const HAS_DOTNET = process.platform === "win32" && existsSync(RUNTIMES) && readdirSync(RUNTIMES).some((name) => name.startsWith("10."));

let workspace;
let host;
/** A stand-in home folder: the temp folder these tests write in is itself inside the real one. */
let home;

/** A folder laid out as a .NET install, with these runtime versions. Nothing in it is ever run. */
async function install(name, versions) {
  const folder = path.join(workspace, name, "dotnet");
  await mkdir(path.join(folder, "host", "fxr"), { recursive: true });
  for (const version of versions) await mkdir(path.join(folder, "shared", "Microsoft.NETCore.App", version), { recursive: true });
  await writeFile(path.join(folder, "dotnet.exe"), "");
  return folder;
}

beforeAll(async () => {
  workspace = realpathSync.native(await mkdtemp(path.join(tmpdir(), "scs-dotnet-test-")));
  home = path.join(workspace, "home");
  await mkdir(home);
  host = path.join(workspace, "host");
  await mkdir(host);
  await writeFile(path.join(host, "host.dll"), "");
});

afterAll(async () => {
  if (workspace) await rm(workspace, { recursive: true, force: true, maxRetries: 5 });
});

describe("what the sandbox may read", () => {
  test("accepts .NET's own folder only", async () => {
    const good = await install("good", ["10.0.1"]);
    expect(isDotnetRoot(good, home)).toBe(true);

    expect(isDotnetRoot(path.dirname(good))).toBe(false);
    expect(isDotnetRoot(path.parse(good).root)).toBe(false);
    expect(isDotnetRoot(os.homedir())).toBe(false);
    expect(isDotnetRoot(path.dirname(os.homedir()))).toBe(false);
    expect(isDotnetRoot(path.join(workspace, "no-such", "dotnet"))).toBe(false);
  });

  test("inside the home folder, accepts only where .NET itself installs for one person", async () => {
    expect(isDotnetRoot(await install("home/Documents", ["10.0.1"]), home)).toBe(false);
    expect(isDotnetRoot(await install("home/AppData/Local/Microsoft", ["10.0.1"]), home)).toBe(true);

    const own = await install("home/spare", ["10.0.1"]);
    await symlink(own, path.join(home, ".dotnet"), "junction");
    // A junction is judged by where it leads.
    expect(isDotnetRoot(path.join(home, ".dotnet"), home)).toBe(false);
  });

  test("refuses a network folder", () => {
    expect(isDotnetRoot("\\\\localhost\\c$\\Program Files\\dotnet", home)).toBe(false);
  });
});

describe("finding .NET", () => {
  const find = (folders) => createDotnet({ folders, host, home }).detect();

  test("takes the newest patch of the oldest usable version, and needs the learner to agree", async () => {
    const folder = await install("several", ["8.0.28", "10.0.2", "10.0.10", "11.0.0", "12.0.0-preview.1"]);

    await expect(find([folder])).resolves.toEqual({
      found: true,
      version: "10.0.10",
      path: path.join(folder, "dotnet.exe"),
      folder,
      needsAgreement: true,
    });
  });

  test("refuses a PC with only an older runtime, with the version it found", async () => {
    const info = await find([await install("old", ["8.0.28"])]);

    expect(info.found).toBe(false);
    expect(info.reason).toContain("8.0.28");
    expect(info.reason).toContain("10");
  });

  test("says it is not found when no folder has .NET, or only a relative one is given", async () => {
    await expect(find([workspace, "dotnet"])).resolves.toMatchObject({ found: false, reason: expect.stringMatching(/\.NET/) });
  });

  test("refuses a folder that is not .NET's own, even with a dotnet.exe in it", async () => {
    const folder = path.join(workspace, "mixed");
    await mkdir(path.join(folder, "host", "fxr"), { recursive: true });
    await mkdir(path.join(folder, "shared", "Microsoft.NETCore.App", "10.0.1"), { recursive: true });
    await writeFile(path.join(folder, "dotnet.exe"), "");

    await expect(find([folder])).resolves.toMatchObject({ found: false, reason: expect.stringContaining(folder) });
  });

  test("says .NET is there but unusable when S.Code.S's own C# part has not been built", async () => {
    const folder = await install("unbuilt", ["10.0.1"]);
    const dotnet = createDotnet({ folders: [folder], host: path.join(workspace, "nowhere"), home });
    const reason = expect.stringMatching(/built/);

    const info = await dotnet.detect();

    // Not "not found": the page would ask the learner to install the .NET they already have.
    expect(info).toEqual({ found: true, version: "10.0.1", path: path.join(folder, "dotnet.exe"), folder, reason });

    // Its own empty bin: another test file rebuilds the helper in the default one while this runs.
    const native = createNative({ bin: path.join(workspace, "no-bin"), temp: workspace, toolchains: { csharp: dotnet } });
    const listed = (await native.compilers()).find((entry) => entry.language === "csharp");
    expect(listed).toMatchObject({ found: true, usable: false, reason });
    await expect(native.allow("csharp")).rejects.toMatchObject({ status: 503, message: reason });
    const job = { language: "csharp", code: "", input: "", id: "unbuilt-run-1" };
    await expect(native.run(job)).rejects.toMatchObject({ status: 503, message: reason });
    expect(() => dotnet.run(workspace, "copy")).toThrow(/agree/);
    await native.close();
  });

  test("names no folder to the sandbox before the learner agrees, and never the parent", async () => {
    const folder = await install("agree", ["10.0.1"]);
    const dotnet = createDotnet({ folders: [folder], host, home });
    await dotnet.detect();
    expect(() => dotnet.compile(workspace, host)).toThrow(/agree/);
    expect(() => dotnet.run(workspace, host)).toThrow(/agree/);

    await dotnet.allow();

    expect((await dotnet.detect()).needsAgreement).toBe(false);
    expect(dotnet.compile(workspace, "copy").read).toEqual([folder, "copy"]);
    expect(dotnet.run(workspace, "copy").read).toEqual([folder, "copy"]);
  });

  test("shows and names the folder a junction leads to, and stops if the junction is later put in its place", async () => {
    const folder = await install("real", ["10.0.1"]);
    const link = path.join(workspace, "linked", "dotnet");
    await mkdir(path.dirname(link));
    await symlink(folder, link, "junction");
    const dotnet = createDotnet({ folders: [link], host, home });
    expect((await dotnet.detect()).folder).toBe(folder);
    await dotnet.allow();
    expect(dotnet.run(workspace, "copy").read).toEqual([folder, "copy"]);

    await rm(folder, { recursive: true });
    await symlink(await install("elsewhere", ["10.0.1"]), folder, "junction");

    expect(() => dotnet.run(workspace, "copy")).toThrow(/changed/);
  });

  test("keeps to the .NET the page was shown when another one appears", async () => {
    const shown = await install("shown", ["10.0.1"]);
    const sooner = path.join(workspace, "sooner", "dotnet");
    const dotnet = createDotnet({ folders: [sooner, shown], host, home });
    await dotnet.detect();
    await install("sooner", ["10.0.1"]);

    await dotnet.allow();

    expect(dotnet.run(workspace, "copy").read).toEqual([shown, "copy"]);
  });

  test("turns the compiler's messages into the diagnostics the browser gives", () => {
    const text = "Program.cs(2,9): error CS0029: Cannot implicitly convert type 'string' to 'int'\r\nStack overflow.\r\n";

    expect(parseDiagnostics(text)).toEqual([
      { file: "Program.cs", line: 2, column: 9, severity: "error", message: "CS0029: Cannot implicitly convert type 'string' to 'int'" },
    ]);
  });
});

describe.skipIf(!HAS_DOTNET)("C# in the sandbox", { timeout: 180_000 }, () => {
  let native;
  let secret;

  beforeAll(async () => {
    const bin = path.join(workspace, "bin");
    buildSandbox(bin);
    const built = path.join(workspace, "csharp");
    buildCSharpHost(built);
    secret = path.join(workspace, "secret.txt");
    await writeFile(secret, "outside-secret");
    native = createNative({ bin, temp: workspace, toolchains: { csharp: createDotnet({ folders: [DOTNET], host: built }) } });
  }, 240_000);

  afterAll(async () => {
    await native?.close();
  });

  let lastId = 0;
  const csharp = (code, input = "") => native.run({ language: "csharp", code, input, id: `cs-run-${++lastId}`.padEnd(12, "0") });

  test("refuses to run before the learner agrees", async () => {
    await expect(csharp("return 0;")).rejects.toMatchObject({ status: 403 });
    await native.allow("csharp");
  });

  test("passes input and output through, in any language", async () => {
    const result = await csharp('using System;\nConsole.WriteLine("Hi " + Console.ReadLine() + " \u00e9");\nConsole.WriteLine(2.5);', "Ad\u0101 \u0645\n");

    expect(result).toMatchObject({ status: "ok", stdout: "Hi Ad\u0101 \u0645 \u00e9\n2.5\n", stderr: "" });
  });

  test("reports a compile error with its line and column", async () => {
    const result = await csharp('using System;\nint x = "text";');

    expect(result).toMatchObject({ status: "compile-error", stdout: "" });
    expect(result.diagnostics).toEqual([expect.objectContaining({ file: "Program.cs", line: 2, column: 9, message: expect.stringContaining("CS0029") })]);
  });

  test("says plainly that there is nothing to run", async () => {
    const result = await csharp("using System;\n// Write here.");

    expect(result.diagnostics[0].message).toBe("CS5001: There is nothing to run yet. Add a statement.");
  });

  test("compiles against the same parts of .NET as the browser", async () => {
    const result = await csharp("using System.Net.Http;\nvar client = new HttpClient();");

    expect(result.status).toBe("compile-error");
  });

  test("reports an uncaught exception and a non-zero exit as errors, keeping the output", async () => {
    await expect(csharp('using System;\nConsole.WriteLine("one");\nthrow new InvalidOperationException("boom");')).resolves.toMatchObject({
      status: "error",
      stdout: "one\n",
      stderr: expect.stringContaining("boom"),
    });
    await expect(csharp("return 3;")).resolves.toMatchObject({ status: "error", stderr: "The program ended with code 3.\n" });
    await expect(csharp('System.Console.Write("bye");\nSystem.Environment.Exit(2);')).resolves.toMatchObject({ status: "error", stdout: "bye" });
  });

  test("keeps what a program printed before it ran out of time", async () => {
    const result = await csharp('System.Console.WriteLine("started");\nwhile (true) { }');

    expect(result).toMatchObject({ status: "timeout", stdout: "started\n" });
  });

  test("starts each run afresh", async () => {
    const source = "using System;\nCounter.Next++;\nConsole.WriteLine(Counter.Next);\nstatic class Counter { public static int Next; }";

    await csharp(source);
    await expect(csharp(source)).resolves.toMatchObject({ stdout: "1\n" });
  });

  test("cannot read a file outside its own folder", async () => {
    const result = await csharp(`System.Console.WriteLine(System.IO.File.ReadAllText(@"${secret}"));`);

    expect(result.status).toBe("error");
    expect(result.stdout).not.toContain("outside-secret");
    expect(result.stderr).toContain("UnauthorizedAccessException");
  });
});
