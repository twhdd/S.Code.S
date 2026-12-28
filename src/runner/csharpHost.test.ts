/**
 * The C# runner's host, compiled and run on the desktop .NET that is already here. The browser build
 * needs the .NET SDK, so nothing here says it works in a browser. Skipped unless SCS_CSC and
 * SCS_DOTNET_REFS are set, as for the draft courses.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeAll, describe, expect, test } from "vitest";

const { SCS_CSC, SCS_DOTNET_REFS } = process.env;

describe.skipIf(!SCS_CSC || !SCS_DOTNET_REFS)("the C# host", () => {
  let directory: string;

  beforeAll(() => {
    directory = mkdtempSync(path.join(tmpdir(), "scs-host-"));
    const roslyn = path.dirname(SCS_CSC!);
    const libraries = ["Microsoft.CodeAnalysis.dll", "Microsoft.CodeAnalysis.CSharp.dll", "System.Collections.Immutable.dll", "System.Reflection.Metadata.dll"];
    for (const name of libraries) copyFileSync(path.join(roslyn, name), path.join(directory, name));
    const own = new Set(libraries);
    const framework = readdirSync(SCS_DOTNET_REFS!)
      .filter((name) => /^(System\..*|netstandard|mscorlib)\.dll$/.test(name) && !name.includes(".Native") && !own.has(name))
      .map((name) => path.join(SCS_DOTNET_REFS!, name));
    const version = path.basename(SCS_DOTNET_REFS!);
    writeFileSync(
      path.join(directory, "host.runtimeconfig.json"),
      JSON.stringify({ runtimeOptions: { framework: { name: "Microsoft.NETCore.App", version } } }),
    );
    // Roslyn wants a newer collections library than this .NET has; listing the copies makes dotnet use them.
    const name = ".NETCoreApp,Version=v8.0";
    const beside = Object.fromEntries(libraries.map((file) => [file, { assemblyVersion: "99.0.0.0", fileVersion: "99.0.0.0" }]));
    writeFileSync(
      path.join(directory, "host.deps.json"),
      JSON.stringify({
        runtimeTarget: { name },
        targets: { [name]: { "host/1.0.0": { runtime: { "host.dll": {}, ...beside } } } },
        libraries: { "host/1.0.0": { type: "project", serviceable: false, sha512: "" } },
      }),
    );
    const references = [...framework, ...libraries.map((name) => path.join(directory, name))];
    writeFileSync(path.join(directory, "csc.rsp"), ["-nologo", "-nostdlib", "-nullable:enable", "-out:host.dll", ...references.map((file) => `-r:"${file}"`)].join("\n"));
    execFileSync(SCS_CSC!, ["-noconfig", "@csc.rsp", path.resolve("runtimes/csharp/Host.cs"), path.resolve("runtimes/csharp/DesktopHarness.cs")], { cwd: directory });
  }, 120_000);

  /** Runs each program in turn in one process, as a worker that stays alive would. */
  function run(...jobs: { source: string; stdin?: string; culture?: string }[]) {
    const printed = execFileSync("dotnet", ["host.dll"], { cwd: directory, input: JSON.stringify(jobs), encoding: "utf8" });
    return JSON.parse(printed) as { status: string; stdout: string; stderr: string; started: boolean; diagnostics: { line: number; column: number; message: string }[] }[];
  }

  test("compiles in memory, feeds input and captures output", () => {
    const [result] = run({ source: 'using System;\nConsole.WriteLine("Hi " + Console.ReadLine());', stdin: "Ada\n" });
    expect(result).toMatchObject({ status: "ok", stdout: "Hi Ada\n", stderr: "" });
  }, 60_000);

  test("reports a compile error with its line and column", () => {
    const [result] = run({ source: 'using System;\nint x = "text";' });
    expect(result.status).toBe("compile-error");
    expect(result.diagnostics[0]).toMatchObject({ line: 2, column: 9, message: expect.stringContaining("CS0029") });
  }, 60_000);

  test("reports an exception the program did not catch, keeping what it had printed", () => {
    const [result] = run({ source: 'using System;\nConsole.WriteLine("one");\nthrow new InvalidOperationException("boom");' });
    expect(result).toMatchObject({ status: "error", stdout: "one\n", stderr: expect.stringContaining("boom") });
  }, 60_000);

  test("starts each run afresh: static fields and input do not carry over", () => {
    const source = "using System;\nCounter.Next++;\nConsole.WriteLine(Counter.Next + \" \" + (Console.ReadLine() ?? \"none\"));\nstatic class Counter { public static int Next; }";
    const results = run({ source, stdin: "a\nleft over\n" }, { source });
    expect(results.map((result) => result.stdout)).toEqual(["1 a\n", "1 none\n"]);
  }, 60_000);

  test("says plainly that there is nothing to run, as in an untouched starter", () => {
    const [result] = run({ source: "using System;\n// Write here." });
    expect(result.status).toBe("compile-error");
    expect(result.diagnostics[0].message).toBe("CS5001: There is nothing to run yet. Add a statement.");
  }, 60_000);

  test("says when compiling is over, so each step gets its own time limit", () => {
    const results = run({ source: "return 0;" }, { source: "return 0;" }, { source: "int x = y;" });
    expect(results.map((result) => result.started)).toEqual([true, true, false]);
  }, 60_000);

  test("prints numbers the same way whatever the machine's language, ending lines with \\n", () => {
    const [result] = run({ source: "using System;\nConsole.WriteLine(2.5);\nConsole.WriteLine(5);\nConsole.WriteLine();", culture: "de-DE" });
    expect(result.stdout).toBe("2.5\n5\n\n");
  }, 60_000);

  test("gives each run an empty folder, so no file is left for the next", () => {
    const source = 'using System;\nusing System.IO;\nConsole.WriteLine(File.Exists("notes.txt"));\nFile.WriteAllText("notes.txt", "x");';
    const results = run({ source }, { source });
    expect(results.map((result) => result.stdout)).toEqual(["False\n", "False\n"]);
  }, 60_000);

  test("gives a non-zero exit code as an error", () => {
    const [result] = run({ source: "return 3;" });
    expect(result).toMatchObject({ status: "error", stderr: "The program ended with code 3.\n" });
  }, 60_000);
});
