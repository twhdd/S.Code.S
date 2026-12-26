import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { startBareServer, startOtherSite } from "./support/servers";

let bare: Awaited<ReturnType<typeof startBareServer>>;
let other: Awaited<ReturnType<typeof startOtherSite>>;

test.beforeAll(async () => {
  bare = await startBareServer(path.resolve("out"));
  other = await startOtherSite();
});

test.afterAll(async () => {
  await bare?.close();
  await other?.close();
});

/** Learner code that tries every way out of a worker. Each attempt has its own path. */
function probes(site: string, tag: string) {
  return `
const site = ${JSON.stringify(site)}, tag = ${JSON.stringify(tag)};
const url = (name) => site + "/" + tag + "-" + name;
const report = {};
const attempt = async (name, action) => {
  try {
    await Promise.race([action(), new Promise((_, no) => setTimeout(() => no(new Error("slow")), 1500))]);
    report[name] = "reached";
  } catch { report[name] = "blocked"; }
};
const events = (target) => new Promise((ok, no) => { target.onopen = target.onmessage = ok; target.onerror = no; });
await attempt("fetch", () => fetch(url("fetch")));
await attempt("nocors", () => fetch(url("nocors"), { mode: "no-cors" }));
await attempt("xhr", async () => { const x = new XMLHttpRequest(); x.open("GET", url("xhr"), false); x.send(); });
await attempt("websocket", () => events(new WebSocket(url("websocket").replace("http", "ws"))));
await attempt("eventsource", () => events(new EventSource(url("eventsource"))));
await attempt("importscripts", async () => importScripts(url("importscripts")));
await attempt("import", () => import(url("import")));
await attempt("nested", () => new Promise((ok, no) => {
  const code = "fetch(" + JSON.stringify(url("nested")) + ").then(() => postMessage(1), () => postMessage(0))";
  const worker = new Worker(URL.createObjectURL(new Blob([code], { type: "text/javascript" })));
  worker.onmessage = (event) => (event.data ? ok() : no(new Error("blocked")));
  worker.onerror = no;
}));
await attempt("indexeddb", () => new Promise((ok, no) => { const open = indexedDB.open("probe"); open.onsuccess = ok; open.onerror = no; }));
await attempt("caches", () => caches.open("probe"));
console.log(JSON.stringify(report));
`;
}

/** Runs a JavaScript program in the runner frame and returns what it printed. */
function runInFrame(page: Page, code: string) {
  return page.evaluate(async (source) => {
    const frame = document.createElement("iframe");
    frame.setAttribute("sandbox", "allow-scripts");
    const messages = (wanted: string) =>
      new Promise<{ result?: { status: string; stdout: string; stderr: string } }>((resolve) => {
        addEventListener("message", function listen(event) {
          if (event.source !== frame.contentWindow || event.data?.type !== wanted) return;
          removeEventListener("message", listen);
          resolve(event.data);
        });
      });
    const ready = messages("ready");
    frame.src = "/runner/index.html";
    document.body.append(frame);
    await ready;
    const answer = messages("result");
    frame.contentWindow!.postMessage(
      { type: "run", id: 1, job: { language: "javascript", files: { "main.js": source }, stdin: "" } },
      "*",
    );
    return (await answer).result!;
  }, code);
}

test("the probes do get out of an unprotected page", async ({ page }) => {
  await page.goto(`${bare.url}/blank`);
  const tag = `control-${test.info().project.name}`;
  await page.evaluate(async (code) => {
    const source = `(async () => {${code}})().then(() => postMessage(1))`;
    const worker = new Worker(URL.createObjectURL(new Blob([source], { type: "text/javascript" })));
    await new Promise((done) => (worker.onmessage = done));
  }, probes(other.url, tag));
  for (const name of ["fetch", "nocors", "xhr", "websocket", "eventsource", "importscripts", "import"]) {
    expect(other.hits, name).toContain(`/${tag}-${name}`);
  }
});

for (const host of ["launcher", "static host without headers"] as const) {
  test(`learner code cannot reach the network or storage (${host})`, async ({ page }) => {
    await page.goto(host === "launcher" ? "/" : `${bare.url}/`);
    const tag = `${host === "launcher" ? "a" : "b"}-${test.info().project.name}`;
    const result = await runInFrame(page, probes(other.url, tag));

    expect(result.status, result.stderr).toBe("ok");
    const report: Record<string, string> = JSON.parse(result.stdout);
    expect(Object.keys(report)).toHaveLength(10);
    // WebSocket and EventSource fail quietly in some browsers, so the hit count below decides.
    for (const [name, outcome] of Object.entries(report)) expect(outcome, name).toBe("blocked");
    expect(other.hits.filter((hit) => hit.startsWith(`/${tag}-`))).toEqual([]);
  });
}
