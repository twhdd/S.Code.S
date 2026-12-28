import { createReadStream } from "node:fs";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { request } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, test, vi } from "vitest";
import { runnerPolicy } from "./policy.mjs";
import { PortInUseError, startServer } from "./server.mjs";

// Lets a test see whether the files the server opened were closed again.
vi.mock("node:fs", async (original) => {
  const fs = await original();
  return { ...fs, createReadStream: vi.fn(fs.createReadStream) };
});

// Lets a test hold a file lookup until the browser has gone.
const lookup = vi.hoisted(() => ({ wait: async () => {} }));
vi.mock("node:fs/promises", async (original) => {
  const fs = await original();
  return { ...fs, stat: async (target) => (await lookup.wait(target), fs.stat(target)) };
});

let workspace;
let app;

// node:http rather than fetch, because fetch tidies "../" and forbids setting Host.
function send(requestPath, { method = "GET", headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const req = request(
      { host: "127.0.0.1", port: app.port, path: requestPath, method, headers },
      (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () =>
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks).toString("utf8"),
          }),
        );
      },
    );
    req.on("error", reject);
    req.end();
  });
}

beforeAll(async () => {
  workspace = await mkdtemp(path.join(tmpdir(), "scodes-launcher-"));
  const root = path.join(workspace, "out");
  await mkdir(path.join(root, "courses"), { recursive: true });
  await writeFile(path.join(root, "index.html"), "home page");
  await writeFile(path.join(root, "404.html"), "missing page");
  await writeFile(path.join(root, "courses", "index.html"), "courses page");
  await writeFile(path.join(root, "runtime.wasm"), "wasm");
  await mkdir(path.join(root, "runner"));
  await writeFile(path.join(root, "runner", "frame.js"), "frame");
  await writeFile(path.join(workspace, "secret.txt"), "secret");
  app = await startServer({ root, port: 0 });
});

afterAll(async () => {
  await app?.close();
  await rm(workspace, { recursive: true, force: true });
});

describe("serving the build", () => {
  test("serves the home page", async () => {
    const res = await send("/");
    expect(res.status).toBe(200);
    expect(res.body).toBe("home page");
    expect(res.headers["content-type"]).toBe("text/html; charset=utf-8");
  });

  test("serves a folder's index page and ignores the query string", async () => {
    const res = await send("/courses/?topic=python");
    expect(res.body).toBe("courses page");
  });

  test("redirects a folder without a trailing slash and keeps the query", async () => {
    const res = await send("/courses?topic=python");
    expect(res.status).toBe(308);
    expect(res.headers.location).toBe("/courses/?topic=python");
  });

  test("uses the type browsers need for streaming WebAssembly", async () => {
    const res = await send("/runtime.wasm");
    expect(res.headers["content-type"]).toBe("application/wasm");
  });

  test("shows the app's own page for unknown addresses", async () => {
    const res = await send("/nope/");
    expect(res.status).toBe(404);
    expect(res.body).toBe("missing page");
  });

  test("answers HEAD without a body", async () => {
    const res = await send("/", { method: "HEAD" });
    expect(res.status).toBe(200);
    expect(res.body).toBe("");
  });
});

describe("serving the code runner", () => {
  test("gives runner files their own policy, naming this address", async () => {
    const res = await send("/runner/frame.js");
    expect(res.headers["content-security-policy"]).toBe(
      `${runnerPolicy(`http://127.0.0.1:${app.port}/runner/`)}; frame-ancestors 'self'`,
    );
  });

  test("lets the sandbox, which has no origin, read runner files", async () => {
    const res = await send("/runner/frame.js");
    expect(res.headers["access-control-allow-origin"]).toBe("*");
  });

  test.each(["/", "/runtime.wasm", "/nope/", "/runner/../index.html"])(
    "keeps the rest of the app closed: %s",
    async (requestPath) => {
      const res = await send(requestPath);
      expect(res.headers["access-control-allow-origin"]).toBeUndefined();
      expect(res.headers["content-security-policy"]).not.toContain("unsafe-eval");
    },
  );

  test("sends localhost to 127.0.0.1, so progress is saved under one address", async () => {
    const res = await send("/courses/?topic=sql", { headers: { Host: `localhost:${app.port}` } });
    expect(res.status).toBe(308);
    expect(res.headers.location).toBe(`http://127.0.0.1:${app.port}/courses/?topic=sql`);
  });
});

describe("protecting the learner's computer", () => {
  test.each(["/../secret.txt", "/%2e%2e/secret.txt", "/..%5csecret.txt", "/courses/../../secret.txt"])(
    "does not serve files outside the build: %s",
    async (requestPath) => {
      const res = await send(requestPath);
      expect(res.status).toBe(404);
      expect(res.body).not.toContain("secret");
    },
  );

  test("does not redirect to another site when the path starts with two slashes", async () => {
    const res = await send("//courses");
    expect(res.headers.location ?? "").not.toMatch(/^\/\//);
  });

  test("rejects a malformed address without crashing", async () => {
    expect((await send("/%")).status).toBe(400);
    expect((await send("/")).status).toBe(200);
  });

  test("rejects methods that are not reads", async () => {
    const res = await send("/", { method: "POST" });
    expect(res.status).toBe(405);
  });

  test("rejects other host names, which blocks DNS rebinding", async () => {
    const res = await send("/", { headers: { Host: "evil.example" } });
    expect(res.status).toBe(403);
  });

  test("listens on this computer only", () => {
    expect(app.address).toBe("127.0.0.1");
  });

  test("tells the browser not to contact other sites", async () => {
    const policy = (await send("/")).headers["content-security-policy"];
    expect(policy).toContain("default-src 'self'");
    expect(policy).toContain("connect-src 'self'");
    expect(policy).not.toContain("http");
  });
});

test("closes the file when the browser stops a download halfway", async () => {
  await writeFile(path.join(workspace, "out", "big.bin"), Buffer.alloc(20_000_000));
  await new Promise((resolve) => {
    const req = request({ host: "127.0.0.1", port: app.port, path: "/big.bin" }, (res) =>
      res.once("data", () => {
        req.destroy();
        resolve();
      }),
    );
    req.on("error", () => {});
    req.end();
  });
  const file = vi.mocked(createReadStream).mock.results.at(-1).value;
  await vi.waitFor(() => expect(file.closed).toBe(true));
});

test("opens no file for a browser that left before sending started", async () => {
  let looking;
  const asked = new Promise((resolve) => (looking = resolve));
  let release;
  const gone = new Promise((resolve) => (release = resolve));
  lookup.wait = async (target) => {
    if (!target.endsWith("runtime.wasm")) return;
    looking();
    await gone;
  };
  const errors = vi.spyOn(console, "error").mockImplementation(() => {});
  const opened = vi.mocked(createReadStream).mock.calls.length;
  const req = request({ host: "127.0.0.1", port: app.port, path: "/runtime.wasm" });
  req.on("error", () => {});
  req.end();
  await asked;
  req.destroy();
  // Gives the server time to notice.
  await new Promise((resolve) => setTimeout(resolve, 100));
  release();
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(vi.mocked(createReadStream).mock.calls).toHaveLength(opened);
  expect(errors).not.toHaveBeenCalled();
  errors.mockRestore();
  lookup.wait = async () => {};
});

test("reports a busy port instead of moving, because progress is tied to the address", async () => {
  await expect(startServer({ root: workspace, port: app.port })).rejects.toBeInstanceOf(PortInUseError);
});
