// Publishes runtimes/csharp for the browser and copies what the worker loads. Needs the .NET 10 SDK.
import { execFileSync } from "node:child_process";
import { cp, mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const project = path.resolve(fileURLToPath(import.meta.url), "../../runtimes/csharp/CSharp.csproj");

export async function buildCSharp(out) {
  const published = await mkdtemp(path.join(tmpdir(), "scs-csharp-"));
  try {
    execFileSync("dotnet", ["publish", project, "-c", "Release", "-o", published, "--nologo", "-v", "quiet", "-nowarn:CA1416"], {
      stdio: "inherit",
    });
  } catch (error) {
    throw new Error("Could not build the C# runner. It needs the .NET 10 SDK (https://dot.net) and `dotnet workload install wasm-tools`.", { cause: error });
  }
  await cp(path.join(published, "wwwroot"), out, { recursive: true });
  // The worker cannot list a folder, so it is told the names.
  await writeFile(path.join(out, "ref", "index.json"), JSON.stringify(await readdir(path.join(out, "ref"))));
  await rm(published, { recursive: true, force: true });
}
