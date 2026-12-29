// Builds the C# host that the launcher runs with the PC's .NET. Needs the .NET 10 SDK.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const folder = fileURLToPath(new URL("../runtimes/csharp-native", import.meta.url));

export function buildCSharpHost(out = path.join(folder, "bin")) {
  const args = ["build", path.join(folder, "CSharpNative.csproj"), "-c", "Release", "-o", out];
  // Kept beside the output, so two builds into different folders do not share their working files.
  args.push("--artifacts-path", `${out}.obj`, "--nologo", "-v", "quiet");
  // Only this project's own settings: a file in a folder above the app must not add steps to the build.
  args.push("-p:ImportDirectoryBuildProps=false", "-p:ImportDirectoryBuildTargets=false", "-p:ImportDirectoryPackagesProps=false");
  const installed = path.join(process.env.ProgramFiles ?? "", "dotnet", "dotnet.exe");
  try {
    execFileSync(existsSync(installed) ? installed : "dotnet", args, { stdio: "pipe" });
  } catch (error) {
    throw new Error(`The C# host did not build. It needs the .NET 10 SDK.\n${error.stdout ?? error.message}`, { cause: error });
  }
  return out;
}

// `npm start` runs this first. Without the host the app still starts, and C# runs in the browser.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url) && process.platform === "win32") {
  try {
    buildCSharpHost();
  } catch (error) {
    console.error(`C# will run in the browser. ${error.message}`);
  }
}
