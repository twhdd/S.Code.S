import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createDotnet } from "./dotnet.mjs";
import { createGcc } from "./gcc.mjs";
import { createJava } from "./java.mjs";
import { createNative } from "./native.mjs";
import { PortInUseError, startServer } from "./server.mjs";

// Saved progress belongs to this exact address, so the port must stay the same.
const DEFAULT_PORT = 4173;

function readPort() {
  const value = process.env.SCODES_PORT;
  if (value === undefined) return DEFAULT_PORT;
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`SCODES_PORT must be a number from 1 to 65535, but it is "${value}".`);
  }
  return port;
}

async function main() {
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "out");
  if (!existsSync(path.join(root, "index.html"))) {
    throw new Error('The app has not been built yet. Run "npm run build", then try again.');
  }
  // C, C++, C# and Java use the PC's own compilers once the learner agrees. C and C++ read the same GCC folder,
  // so they share one agreement.
  const record = path.join(process.env.LOCALAPPDATA ?? os.homedir(), "SCodes", "granted-folders.json");
  const gccAgreed = new Set();
  const toolchains = {
    c: createGcc({ language: "c", agreed: gccAgreed }),
    cpp: createGcc({ agreed: gccAgreed }),
    csharp: createDotnet(),
    java: createJava(),
  };
  const native = createNative({ toolchains, record });
  const app = await startServer({ root, port: readPort(), native });
  console.log(`S.Code.S is running at ${app.url}`);
  console.log("Open that address in your browser. Press Ctrl+C here to stop.");
  // Started now so the first page to ask does not wait for the sandbox check. That page asks again and hears any error.
  native.compilers().catch(() => {});
}

main().catch((error) => {
  if (error instanceof PortInUseError) {
    console.error(`${error.message} S.Code.S may already be running: try http://127.0.0.1:${error.port}/`);
    console.error("Otherwise close the program using that port. Your progress is tied to this address,");
    console.error("so starting on a different port would show an empty copy of the app.");
  } else {
    console.error(error.message);
  }
  process.exitCode = 1;
});
