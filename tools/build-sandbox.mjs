// Compiles the Windows sandbox helper and its test probe with the C# compiler that Windows includes.
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const source = fileURLToPath(new URL("../launcher/sandbox", import.meta.url));

export function buildSandbox(out = path.join(source, "bin")) {
  const csc = path.join(process.env.SystemRoot, "Microsoft.NET/Framework64/v4.0.30319/csc.exe");
  mkdirSync(out, { recursive: true });
  const compile = (name, files) => {
    const target = path.join(out, name);
    const inputs = files.map((file) => path.join(source, file));
    try {
      execFileSync(csc, ["/nologo", "/warnaserror", "/optimize", `/out:${target}`, ...inputs]);
    } catch (error) {
      throw new Error(`${name} did not compile:\n${error.stdout}`, { cause: error });
    }
    return target;
  };
  return {
    helper: compile("scs-sandbox.exe", ["Sandbox.cs", "Win32.cs", "Container.cs"]),
    probe: compile("probe.exe", ["Probe.cs"]),
  };
}

// `npm start` runs this first. Without the helper the app still starts, with native compilers off.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url) && process.platform === "win32") {
  try {
    buildSandbox();
  } catch (error) {
    console.error(`The sandbox helper was not built, so native compilers stay off. ${error.message}`);
  }
}
