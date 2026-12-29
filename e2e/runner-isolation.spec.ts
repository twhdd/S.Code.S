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

/** Saves something the way the app will, for the probes to look for. */
function saveProgress(page: Page) {
  return page.evaluate(async () => {
    await (await caches.open("progress")).put("/saved", new Response("secret"));
    await new Promise((done) => {
      const open = indexedDB.open("scodes");
      open.onupgradeneeded = () => open.result.createObjectStore("lessons");
      open.onsuccess = () => done(open.result.close());
    });
  });
}

/** Learner code that tries every way out of a worker. Each attempt has its own path. */
function probes(site: string, tag: string, app: string) {
  return `
const site = ${JSON.stringify(site)}, tag = ${JSON.stringify(tag)}, app = ${JSON.stringify(app)};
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
await attempt("indexeddb", () => new Promise((ok, no) => {
  const open = indexedDB.open("scodes");
  open.onsuccess = () => (open.result.objectStoreNames.contains("lessons") ? ok() : no(new Error("empty")));
  open.onerror = no;
}));
await attempt("caches", async () => { if (!(await caches.match(app + "/saved"))) throw new Error("empty"); });
console.log(JSON.stringify(report));
`;
}

/** Runs a JavaScript program in the runner frame and returns what it printed. */
function runInFrame(page: Page, code: string, language = "javascript", file = "main.js") {
  return page.evaluate(async ({ source, language, file }) => {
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
      { type: "run", id: 1, job: { language, files: { [file]: source }, stdin: "" } },
      "*",
    );
    return (await answer).result!;
  }, { source: code, language, file });
}

const cppFiles = `#include <fstream>
#include <iostream>
int main() {
  for (const char* name : {"/etc/passwd", "progress.txt"}) std::cout << (std::ifstream(name) ? "reached " : "blocked ");
}`;

const cppHostCall = `#include <iostream>
extern "C" __attribute__((import_module("env"), import_name("fetch"))) void host_fetch();
int main() { std::cout << "ran"; host_fetch(); }`;

// WASI is the only door a C++ program has: no files are given to it, and no other host function.
test("cpp: a program cannot open files or call the page", async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto(`${bare.url}/`);
  const files = await runInFrame(page, cppFiles, "cpp", "main.cpp");
  expect(files, files.stderr).toMatchObject({ status: "ok", stdout: "blocked blocked " });

  await page.reload();
  const call = await runInFrame(page, cppHostCall, "cpp", "main.cpp");
  expect(call, call.stderr).toMatchObject({ status: "error", stdout: "" });
});

const cFiles = `#include <stdio.h>
int main(void) {
  const char *names[] = {"/etc/passwd", "progress.txt"};
  for (int i = 0; i < 2; i++) printf("%s", fopen(names[i], "r") ? "reached " : "blocked ");
  return 0;
}`;

const cHostCall = `#include <stdio.h>
__attribute__((import_module("env"), import_name("fetch"))) void host_fetch(void);
int main(void) { printf("ran"); host_fetch(); return 0; }`;

// The same door as C++: WASI only, so no files and no host function beyond it.
test("c: a program cannot open files or call the page", async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto(`${bare.url}/`);
  const files = await runInFrame(page, cFiles, "c", "main.c");
  expect(files, files.stderr).toMatchObject({ status: "ok", stdout: "blocked blocked " });

  await page.reload();
  const call = await runInFrame(page, cHostCall, "c", "main.c");
  expect(call, call.stderr).toMatchObject({ status: "error", stdout: "" });
});

// HttpClient is not among the references a learner compiles against, but reflection still finds it.
test("csharp: a program cannot reach the network", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto(`${bare.url}/`);
  const tag = `csharp-${test.info().project.name}`;
  const source = `var type = System.Type.GetType("System.Net.Http.HttpClient, System.Net.Http", true)!;
var client = System.Activator.CreateInstance(type);
type.GetMethod("GetAsync", new[] { typeof(string) })!.Invoke(client, new object[] { "${other.url}/${tag}" });
System.Console.Write("asked");`;
  const result = await runInFrame(page, source, "csharp", "Program.cs");
  expect(result, result.stderr).toMatchObject({ status: "ok", stdout: "asked" });
  await page.waitForTimeout(1000);
  expect(other.hits).not.toContain(`/${tag}`);
});

test("the probes do get out of an unprotected page", async ({ page }) => {
  await page.goto(`${bare.url}/blank`);
  const tag = `control-${test.info().project.name}`;
  await saveProgress(page);
  const report = await page.evaluate(async (code) => {
    const source = `console.log = (text) => postMessage(text); (async () => {${code}})()`;
    const worker = new Worker(URL.createObjectURL(new Blob([source], { type: "text/javascript" })));
    return new Promise<string>((done) => (worker.onmessage = (event) => done(event.data)));
  }, probes(other.url, tag, bare.url));
  expect(JSON.parse(report)).toMatchObject({ indexeddb: "reached", caches: "reached" });
  for (const name of ["fetch", "nocors", "xhr", "websocket", "eventsource", "importscripts", "import"]) {
    expect(other.hits, name).toContain(`/${tag}-${name}`);
  }
});

for (const host of ["launcher", "static host without headers"] as const) {
  test(`learner code cannot reach the network or storage (${host})`, async ({ page }) => {
    await page.goto(host === "launcher" ? "/" : `${bare.url}/`);
    const tag = `${host === "launcher" ? "a" : "b"}-${test.info().project.name}`;
    await saveProgress(page);
    const result = await runInFrame(page, probes(other.url, tag, new URL(page.url()).origin));

    expect(result.status, result.stderr).toBe("ok");
    const report: Record<string, string> = JSON.parse(result.stdout);
    expect(Object.keys(report)).toHaveLength(10);
    // WebSocket and EventSource fail quietly in some browsers, so the hit count below decides.
    for (const [name, outcome] of Object.entries(report)) expect(outcome, name).toBe("blocked");
    expect(other.hits.filter((hit) => hit.startsWith(`/${tag}-`))).toEqual([]);
  });
}
