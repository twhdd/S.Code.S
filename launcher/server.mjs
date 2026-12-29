import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { pipeline } from "node:stream";
import { handleApi } from "./api.mjs";
import { runnerPolicy } from "./policy.mjs";

const HOST = "127.0.0.1";

const CONTENT_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
  ".wasm": "application/wasm",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

const SECURITY_HEADERS = {
  // Next.js static pages start from inline scripts, so 'unsafe-inline' is needed.
  "Content-Security-Policy": [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'self'",
  ].join("; "),
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
};

export class PortInUseError extends Error {
  constructor(port) {
    super(`Port ${port} is already in use.`);
    this.name = "PortInUseError";
    this.port = port;
  }
}

async function statOrNull(target) {
  try {
    return await stat(target);
  } catch (error) {
    if (["ENOENT", "ENOTDIR", "ENAMETOOLONG"].includes(error.code)) return null;
    throw error;
  }
}

function decodePath(rawPath) {
  try {
    const decoded = decodeURIComponent(rawPath);
    return decoded.includes("\0") ? null : decoded;
  } catch {
    return null;
  }
}

function isAllowedHost(hostHeader, port) {
  return hostHeader === `${HOST}:${port}` || hostHeader === `localhost:${port}`;
}

/** Decides what to send for a path. Never returns a file outside `root`. */
async function resolveRequest(root, urlPath) {
  const target = path.resolve(root, `.${path.posix.sep}${urlPath}`);
  const isInside = target === root || target.startsWith(root + path.sep);
  if (!isInside) return { kind: "missing" };

  const info = await statOrNull(target);
  if (info?.isFile()) return { kind: "file", file: target };
  if (!info?.isDirectory()) return { kind: "missing" };
  if (!urlPath.endsWith("/")) return { kind: "redirect" };

  const index = path.join(target, "index.html");
  return (await statOrNull(index)) ? { kind: "file", file: index } : { kind: "missing" };
}

function sendText(res, status, message, headers = {}) {
  res.writeHead(status, { ...SECURITY_HEADERS, "Content-Type": CONTENT_TYPES[".txt"], ...headers });
  res.end(message);
}

/**
 * The sandboxed runner has no origin of its own, so its files must allow cross-origin reads
 * and carry a policy that names this address. They are public files with nothing private.
 */
function runnerHeaders(root, host, file) {
  if (!file.startsWith(path.join(root, "runner") + path.sep)) return {};
  return {
    "Content-Security-Policy": `${runnerPolicy(`http://${host}/runner/`)}; frame-ancestors 'self'`,
    "Access-Control-Allow-Origin": "*",
  };
}

function sendFile(req, res, status, file, headers = {}) {
  const type = CONTENT_TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream";
  res.writeHead(status, { ...SECURITY_HEADERS, "Content-Type": type, "Cache-Control": "no-cache", ...headers });
  // A browser that has already left gets nothing, so no file is opened for it.
  if (req.method === "HEAD" || res.destroyed) {
    res.end();
    return;
  }
  // pipeline, not pipe: it also closes the file when the browser stops halfway.
  pipeline(createReadStream(file), res, (error) => {
    if (error && error.code !== "ERR_STREAM_PREMATURE_CLOSE") console.error("Could not send a file:", error);
  });
}

async function handle(root, native, req, res) {
  if (!isAllowedHost(req.headers.host, req.socket.localPort)) {
    return sendText(res, 403, "This address is not allowed.");
  }
  if (native && /^\/api(?=[/?]|$)/.test(req.url)) return handleApi(native, req, res);
  if (req.method !== "GET" && req.method !== "HEAD") {
    return sendText(res, 405, "Only reading is allowed.", { Allow: "GET, HEAD" });
  }

  // Browsers save progress per address, so the app is only ever shown at one of the two.
  if (req.headers.host !== `${HOST}:${req.socket.localPort}`) {
    const location = `http://${HOST}:${req.socket.localPort}/${req.url.replace(/^[/\\]+/, "")}`;
    return sendText(res, 308, "Moved.", { Location: location });
  }

  const queryStart = req.url.indexOf("?");
  const rawPath = queryStart === -1 ? req.url : req.url.slice(0, queryStart);
  const query = queryStart === -1 ? "" : req.url.slice(queryStart);
  const urlPath = decodePath(rawPath);
  if (urlPath === null) return sendText(res, 400, "The address is not valid.");

  const result = await resolveRequest(root, urlPath);
  if (result.kind === "file") {
    return sendFile(req, res, 200, result.file, runnerHeaders(root, req.headers.host, result.file));
  }
  if (result.kind === "redirect") {
    // One leading slash only: "//name" would send the browser to another site.
    const location = `/${rawPath.replace(/^[/\\]+/, "")}/${query}`;
    return sendText(res, 308, "Moved.", { Location: location });
  }

  const notFoundPage = path.join(root, "404.html");
  if (await statOrNull(notFoundPage)) return sendFile(req, res, 404, notFoundPage);
  return sendText(res, 404, "Page not found.");
}

/** `native` adds the /api requests that run code; see native.mjs. */
export async function startServer({ root, port, native }) {
  const absoluteRoot = path.resolve(root);
  const server = createServer((req, res) => {
    handle(absoluteRoot, native, req, res).catch((error) => {
      console.error("Could not answer a request:", error);
      if (res.headersSent) res.destroy();
      else sendText(res, 500, "Something went wrong. Details are in the launcher window.");
    });
  });

  await new Promise((resolve, reject) => {
    server.once("error", (error) => {
      reject(error.code === "EADDRINUSE" ? new PortInUseError(port) : error);
    });
    server.listen(port, HOST, resolve);
  });

  const { address, port: actualPort } = server.address();
  return {
    address,
    port: actualPort,
    url: `http://${HOST}:${actualPort}/`,
    close: async () => {
      await new Promise((resolve) => {
        server.close(resolve);
        server.closeAllConnections();
      });
      await native?.close();
    },
  };
}
