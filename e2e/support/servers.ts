import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer, type Server } from "node:http";
import path from "node:path";

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".wasm": "application/wasm",
  ".json": "application/json",
};

function listen(server: Server): Promise<string> {
  return new Promise((resolve) =>
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      resolve(`http://127.0.0.1:${typeof address === "object" ? address?.port : ""}`);
    }),
  );
}

function close(server: Server) {
  return new Promise<void>((resolve) => {
    server.close(() => resolve());
    server.closeAllConnections();
  });
}

/** A static host like GitHub Pages: open cross-origin reads and no security policy. */
export async function startBareServer(root: string) {
  const server = createServer((req, res) => {
    const urlPath = decodeURIComponent((req.url ?? "/").split("?")[0]);
    let file = path.join(root, urlPath);
    if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, "index.html");
    const headers = { "Access-Control-Allow-Origin": "*" };
    if (urlPath === "/blank" || !file.startsWith(root) || !existsSync(file)) {
      res.writeHead(urlPath === "/blank" ? 200 : 404, { ...headers, "Content-Type": TYPES[".html"] });
      return res.end("<!doctype html><title>blank</title>");
    }
    res.writeHead(200, { ...headers, "Content-Type": TYPES[path.extname(file)] ?? "application/octet-stream" });
    createReadStream(file).pipe(res);
  });
  return { url: await listen(server), close: () => close(server) };
}

/** Stands for "another website". Records every request that reaches it. */
export async function startOtherSite() {
  const hits: string[] = [];
  const server = createServer((req, res) => {
    hits.push(req.url ?? "");
    res.writeHead(200, { "Access-Control-Allow-Origin": "*", "Content-Type": TYPES[".js"] });
    res.end("");
  });
  server.on("upgrade", (req, socket) => {
    hits.push(req.url ?? "");
    socket.destroy();
  });
  return { url: await listen(server), hits, close: () => close(server) };
}
