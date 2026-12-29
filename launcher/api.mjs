// The /api requests: the only way a page can ask this PC to run code, so every one is checked.
import { NATIVE_LANGUAGES, NativeError } from "./native.mjs";

const BODY_LIMIT = 1024 * 1024;
const RUN_ID = /^[A-Za-z0-9-]{8,64}$/;

const METHODS = { "/api/compilers": "GET", "/api/run": "POST", "/api/stop": "POST", "/api/allow": "POST", "/api/revoke": "POST" };

const isText = (value) => typeof value === "string";
const isRunId = (value) => isText(value) && RUN_ID.test(value);
const isLanguage = (value) => NATIVE_LANGUAGES.includes(value);

function reply(res, status, body, headers = {}) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...headers,
  });
  res.end(JSON.stringify(body));
}

/** Read to the end even when too big, so the browser gets the answer; only the limit is kept. */
async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size <= BODY_LIMIT) chunks.push(chunk);
  }
  if (size > BODY_LIMIT) throw new NativeError(413, "The request is too large.");
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8")) ?? {};
  } catch {
    throw new NativeError(400, "The request is not valid.");
  }
}

function check(ok) {
  if (!ok) throw new NativeError(400, "The request is not valid.");
}

/** Only these fields are read: a page never names a path, a program or an option. */
async function answer(native, pathname, body, signal) {
  if (pathname === "/api/compilers") return { compilers: await native.compilers() };
  if (pathname === "/api/run") {
    const { language, code, input, id } = body;
    check(isLanguage(language) && isText(code) && isText(input) && isRunId(id));
    return native.run({ language, code, input, id }, signal);
  }
  if (pathname === "/api/stop") {
    check(isRunId(body.id));
    native.stop(body.id);
    return {};
  }
  check(isLanguage(body.language));
  if (pathname === "/api/revoke") await native.revoke(body.language);
  else await native.allow(body.language);
  return {};
}

/** Expects the Host header to have been checked already. */
export async function handleApi(native, req, res) {
  const pathname = req.url.split("?")[0];
  const gone = new AbortController();
  res.on("close", () => {
    if (!res.writableEnded) gone.abort();
  });

  try {
    const own = `127.0.0.1:${req.socket.localPort}`;
    if (req.headers.host !== own) throw new NativeError(403, "This address is not allowed.");
    // A GET runs the compiler too, so a page from another site must not be able to make one.
    const site = req.headers["sec-fetch-site"];
    if (site !== undefined && site !== "same-origin" && site !== "none") {
      throw new NativeError(403, "This origin is not allowed.");
    }
    const method = Object.hasOwn(METHODS, pathname) ? METHODS[pathname] : null;
    if (!method) throw new NativeError(404, "Not found.");
    if (req.method !== method) return reply(res, 405, { message: "Not allowed." }, { Allow: method });

    let body = {};
    if (method === "POST") {
      // Another site's page, or a sandboxed frame ("null"), can send a request but not this origin.
      if (req.headers.origin !== `http://${own}`) throw new NativeError(403, "This origin is not allowed.");
      const type = (req.headers["content-type"] ?? "").split(";")[0].trim().toLowerCase();
      if (type !== "application/json") throw new NativeError(415, "Only JSON is accepted.");
      body = await readJson(req);
    }
    reply(res, 200, await answer(native, pathname, body, gone.signal));
  } catch (error) {
    if (res.destroyed) return;
    if (error instanceof NativeError) return reply(res, error.status, { message: error.message });
    console.error("Could not answer a request:", error);
    reply(res, 500, { message: "Something went wrong. Details are in the launcher window." });
  }
}
