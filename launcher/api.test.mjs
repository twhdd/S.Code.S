import { copyFile, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { request } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { buildSandbox } from "../tools/build-sandbox.mjs";
import { createNative } from "./native.mjs";
import { probeToolchain } from "./probeToolchain.fixture.mjs";
import { startServer } from "./server.mjs";

let workspace;
let root;
let bin;
let app;
let native;
let toolchain;
let compiles = 0;
let allowed = 0;

/** node:http, because fetch forbids setting Host. */
function send(requestPath, { method = "POST", headers = {}, body, signal, port = app.port } = {}) {
  const own = `127.0.0.1:${port}`;
  const all = { Host: own, Origin: `http://${own}`, "Content-Type": "application/json", ...headers };
  for (const [name, value] of Object.entries(all)) if (value === undefined) delete all[name];
  return new Promise((resolve, reject) => {
    const req = request({ host: "127.0.0.1", port, path: requestPath, method, headers: all, signal }, (res) => {
      const chunks = [];
      res.on("data", (chunk) => chunks.push(chunk));
      res.on("end", () => {
        const text = Buffer.concat(chunks).toString("utf8");
        const json = res.headers["content-type"]?.startsWith("application/json") ? JSON.parse(text) : undefined;
        resolve({ status: res.statusCode, headers: res.headers, body: json ?? text });
      });
    });
    req.on("error", reject);
    req.end(body === undefined || typeof body === "string" ? body : JSON.stringify(body));
  });
}

let lastId = 0;
const job = (extra = {}) => ({ language: "cpp", code: "echo", input: "hi", id: `api-run-${++lastId}-00`, ...extra });
const hang = () => job({ code: "hang\nx" });
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function serve(options) {
  native = createNative({ bin, temp: workspace, toolchains: { cpp: toolchain }, ...options });
  app = await startServer({ root, port: 0, native });
  await native.ready();
}

beforeAll(async () => {
  workspace = await mkdtemp(path.join(tmpdir(), "scs-api-test-"));
  root = path.join(workspace, "out");
  await mkdir(root);
  await writeFile(path.join(root, "index.html"), "home");
  if (process.platform !== "win32") return;
  bin = path.join(workspace, "bin");
  buildSandbox(bin);
  const compiler = path.join(workspace, "compiler");
  await mkdir(compiler);
  await copyFile(path.join(bin, "probe.exe"), path.join(compiler, "probe.exe"));
  const real = probeToolchain(compiler);
  toolchain = {
    ...real,
    compile: (folder) => (compiles++, real.compile(folder)),
    allow: async () => void allowed++,
  };
  await serve({ limits: { runMs: 30_000 } });
}, 120_000);

afterAll(async () => {
  await app?.close();
  if (workspace) await rm(workspace, { recursive: true, force: true, maxRetries: 5 });
});

describe.skipIf(process.platform !== "win32")("the /api requests", { timeout: 60_000 }, () => {
  test("lists the compilers", async () => {
    const res = await send("/api/compilers", { method: "GET", headers: { Origin: undefined } });

    expect(res.status).toBe(200);
    expect(res.headers["cache-control"]).toBe("no-store");
    expect(res.body.compilers.map((c) => [c.language, c.usable])).toEqual([
      ["java", false],
      ["csharp", false],
      ["cpp", true],
      ["c", false],
    ]);
  });

  test("runs a program", async () => {
    const res = await send("/api/run", { body: job() });

    expect(res).toMatchObject({ status: 200, body: { status: "ok", stdout: "hi", truncated: false } });
    expect(res.headers).not.toHaveProperty("access-control-allow-origin");
  });

  test.each([
    ["another site", { Origin: "http://evil.example" }, 403],
    ["a sandboxed frame", { Origin: "null" }, 403],
    ["no origin", { Origin: undefined }, 403],
    ["the other name of this PC", { Origin: "http://localhost:1" }, 403],
    ["a form", { "Content-Type": "text/plain" }, 415],
    ["no content type", { "Content-Type": undefined }, 415],
    ["another host name", { Host: "evil.example" }, 403],
  ])("runs nothing for %s", async (_who, headers, status) => {
    const before = compiles;

    const res = await send("/api/run", { headers, body: job({ code: `echo\n${status}` }) });

    expect(res.status).toBe(status);
    expect(compiles).toBe(before);
  });

  test("does not answer a GET from another site, which would run the compiler", async () => {
    const res = await send("/api/compilers", { method: "GET", headers: { Origin: undefined, "Sec-Fetch-Site": "cross-site" } });

    expect(res.status).toBe(403);
  });

  test("refuses the app's other address, even with a matching origin", async () => {
    const host = `localhost:${app.port}`;

    const res = await send("/api/run", { headers: { Host: host, Origin: `http://${host}` }, body: job() });

    expect(res.status).toBe(403);
  });

  test.each([
    ["GET", "/api/run", 405],
    ["POST", "/api/compilers", 405],
    ["OPTIONS", "/api/run", 405],
    ["GET", "/api", 404],
    ["GET", "/api/files", 404],
  ])("answers %s %s with %s and no CORS headers", async (method, requestPath, status) => {
    const res = await send(requestPath, { method });

    expect(res.status).toBe(status);
    expect(Object.keys(res.headers).filter((name) => name.startsWith("access-control"))).toEqual([]);
  });

  test("still refuses a POST outside /api", async () => {
    expect((await send("/index.html", { body: {} })).status).toBe(405);
  });

  test.each([
    ["not JSON", "{"],
    ["not an object", "null"],
    ["an unknown language", job({ language: "python" })],
    ["a name from the object's insides", job({ language: "toString" })],
    ["no source", job({ code: undefined })],
    ["input that is not text", job({ input: 5 })],
    ["a short run ID", job({ id: "1" })],
    ["a run ID with a path", job({ id: "..\\..\\secret-file" })],
  ])("refuses %s", async (_what, body) => {
    expect((await send("/api/run", { body })).status).toBe(400);
  });

  test("refuses a request over 1 MB, counting what arrives", async () => {
    const body = JSON.stringify(job({ input: "x".repeat(1024 * 1024) }));

    const res = await send("/api/run", { body, headers: { "Transfer-Encoding": "chunked" } });

    expect(res.status).toBe(413);
  });

  test("says why a language cannot run", async () => {
    const res = await send("/api/run", { body: job({ language: "java" }) });

    expect(res).toMatchObject({ status: 503, body: { message: "Not supported yet." } });
  });

  test("stops a run, which answers with what it had printed", async () => {
    const body = hang();
    const running = send("/api/run", { body });
    // A full run starts many sandboxed programs at once, so the first one can take several seconds to print.
    await sleep(10_000);

    expect((await send("/api/stop", { body: { id: body.id } })).status).toBe(200);

    expect((await running).body).toMatchObject({ status: "stopped", stdout: "x" });
  });

  test("ends the program when the request drops", async () => {
    const tab = new AbortController();
    const dropped = send("/api/run", { body: hang(), signal: tab.signal }).catch((error) => error.name);
    await sleep(2000);
    const started = Date.now();

    tab.abort();
    expect(await dropped).toBe("AbortError");

    // It would wait 30 s behind the program if that were still running.
    expect((await send("/api/run", { body: job() })).body.status).toBe("ok");
    expect(Date.now() - started).toBeLessThan(15_000);
  });

  test("lets the sandbox read a compiler folder when asked", async () => {
    expect((await send("/api/allow", { body: { language: "cpp" } })).status).toBe(200);
    expect(allowed).toBe(1);
    expect((await send("/api/allow", { body: { language: "java" } })).status).toBe(503);
    expect((await send("/api/allow", { body: { language: "c:\\" } })).status).toBe(400);
  });

  test("closing the launcher ends the running program", async () => {
    await app.close();
    await serve({ limits: { runMs: 30_000 } });
    const running = send("/api/run", { body: hang() }).catch(() => "dropped");
    await sleep(2000);
    const started = Date.now();

    await app.close();

    await running;
    expect(Date.now() - started).toBeLessThan(10_000);
    await serve({ limits: { runMs: 30_000 } });
  });
});

describe("without native compilers", () => {
  test("the launcher answers /api as it always did", async () => {
    const plain = await startServer({ root, port: 0 });
    try {
      expect((await send("/api/run", { body: {}, port: plain.port })).status).toBe(405);
      expect((await send("/api/compilers", { method: "GET", port: plain.port })).status).toBe(404);
    } finally {
      await plain.close();
    }
  });
});
