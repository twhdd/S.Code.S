import { expect, test, type Page } from "@playwright/test";
import { build } from "esbuild";
import path from "node:path";
import { startBareServer, startOtherSite } from "./support/servers";
import type { Check, CheckReport } from "../src/runner/checks";
import type { Files, Language, RunResult } from "../src/runner/protocol";

type Runner = {
  run(input: { language: Language; files: Files; stdin?: string }): Promise<RunResult>;
  check(input: { language: Language; files: Files; checks: Check[] }): Promise<CheckReport>;
  stop(): void;
};
declare global {
  interface Window {
    runner: Runner;
  }
}

let client: string;
let bare: Awaited<ReturnType<typeof startBareServer>>;
let other: Awaited<ReturnType<typeof startOtherSite>>;

test.beforeAll(async () => {
  // The app's own client, so these tests cover both ends of the messages.
  const bundle = await build({
    stdin: {
      contents: `import { createRunner, frameChannel } from "./client";
        const frame = document.createElement("iframe");
        frame.setAttribute("sandbox", "allow-scripts");
        frame.style.cssText = "width:800px;height:600px";
        window.runner = createRunner(frameChannel(frame));
        frame.src = "/runner/index.html";
        document.body.append(frame);`,
      resolveDir: path.resolve("src/runner"),
      loader: "ts",
    },
    bundle: true,
    write: false,
    format: "iife",
  });
  client = bundle.outputFiles[0].text;
  bare = await startBareServer(path.resolve("out"));
  other = await startOtherSite();
});

test.afterAll(async () => {
  await bare?.close();
  await other?.close();
});

async function open(page: Page, url = "/") {
  await page.goto(url);
  await page.addScriptTag({ content: client });
}

const run = (page: Page, language: Language, files: Files, stdin = "") =>
  page.evaluate((input) => window.runner.run(input), { language, files, stdin });

const check = (page: Page, language: Language, files: Files, checks: Check[]) =>
  page.evaluate((input) => window.runner.check(input), { language, files, checks });

const text = { message: "Not yet" };

const cppHello = `#include <iostream>
#include <string>
int main() { std::string name; std::cin >> name; std::cout << "hi " << name << "\\n"; }`;

const cHello = `#include <stdio.h>
int main(void) { char name[32]; if (scanf("%31s", name) != 1) return 1; printf("hi %s\\n", name); return 0; }`;

const programs: Record<"javascript" | "python" | "sql" | "cpp" | "c" | "csharp", { ok: Files; loop: Files; printed: (r: RunResult) => unknown }> = {
  javascript: {
    ok: { "main.js": "console.log('hi ' + input())" },
    loop: { "main.js": "while (true) {}" },
    printed: (result) => result.stdout,
  },
  python: {
    ok: { "main.py": "print('hi ' + input())" },
    loop: { "main.py": "while True: pass" },
    printed: (result) => result.stdout,
  },
  sql: {
    ok: { "query.sql": "select 'hi Sam' || char(10)" },
    loop: { "query.sql": "with recursive n(i) as (select 1 union all select i from n) select count(*) from n" },
    printed: (result) => result.tables?.[0].rows[0][0],
  },
  cpp: {
    ok: { "main.cpp": cppHello },
    loop: { "main.cpp": "int main() { volatile int x = 1; while (x) {} }" },
    printed: (result) => result.stdout,
  },
  c: {
    ok: { "main.c": cHello },
    loop: { "main.c": "int main(void) { volatile int x = 1; while (x) {} return 0; }" },
    printed: (result) => result.stdout,
  },
  csharp: {
    ok: { "Program.cs": 'System.Console.WriteLine("hi " + System.Console.ReadLine());' },
    loop: { "Program.cs": "while (true) { }" },
    printed: (result) => result.stdout,
  },
};

for (const [language, program] of Object.entries(programs) as [Language, (typeof programs)["sql"]][]) {
  test(`${language}: runs, stops an endless loop, then runs again`, async ({ page }) => {
    // C++ loads a 100 MB toolchain twice here: at first, and again after the stopped loop.
    test.setTimeout(language === "cpp" || language === "c" ? 180_000 : 120_000);
    await open(page);
    const first = await run(page, language, program.ok, "Sam");
    expect(first.status, first.stderr).toBe("ok");
    expect(program.printed(first)).toBe("hi Sam\n");

    expect((await run(page, language, program.loop)).status).toBe("timeout");

    const again = await run(page, language, program.ok, "Sam");
    expect(program.printed(again)).toBe("hi Sam\n");
  });
}

test("cpp: reports a compile error on its line", async ({ page }) => {
  test.setTimeout(120_000);
  await open(page);
  const result = await run(page, "cpp", { "main.cpp": "int main() {\n  int a = 1;\n  int x = ;\n}" });
  expect(result.status, result.stderr).toBe("compile-error");
  expect(result.diagnostics[0]).toMatchObject({ file: "main.cpp", line: 3, severity: "error" });
});

test("cpp: the learner can stop a compile, and the next run works", async ({ page }) => {
  test.setTimeout(180_000);
  await open(page);
  await run(page, "cpp", { "main.cpp": cppHello }, "Sam");
  // A new source, so it has to compile. The program ends at once: "stopped" means Stop hit the compile.
  const status = await page.evaluate(async (source) => {
    const running = window.runner.run({ language: "cpp", files: { "main.cpp": source } });
    setTimeout(() => window.runner.stop(), 200);
    return (await running).status;
  }, `${cppHello}\n// changed`);
  expect(status).toBe("stopped");
  expect((await run(page, "cpp", { "main.cpp": cppHello }, "Sam")).stdout).toBe("hi Sam\n");
});

// Engines report a stack overflow differently, so Node's answer does not stand for the browsers'.
test("cpp: endless recursion ends with a crash message, and the next run works", async ({ page }) => {
  test.setTimeout(180_000);
  await open(page);
  const recursion = "int f(int n) { return f(n + 1) + 1; }\nint main() { return f(0); }";
  const crash = await run(page, "cpp", { "main.cpp": recursion });
  expect(crash.status, crash.stderr).toBe("error");
  expect(crash.stderr).toContain("crashed");
  expect((await run(page, "cpp", { "main.cpp": cppHello }, "Sam")).stdout).toBe("hi Sam\n");
});

test("javascript: timers work in the browser", async ({ page }) => {
  await open(page);
  const code = 'setTimeout(() => console.log("later"), 10); const t = setInterval(() => {}, 5); clearInterval(t);';
  const result = await run(page, "javascript", { "main.js": code });
  expect(result, result.stderr).toMatchObject({ status: "ok", stdout: "later\n" });
});

test("javascript: reports errors nobody caught, with their line", async ({ page }) => {
  await open(page);
  const thrown = await run(page, "javascript", { "main.js": 'const a = 1;\nthrow new Error("boom");' });
  expect(thrown.diagnostics[0], thrown.stderr).toMatchObject({ file: "main.js", line: 2 });

  const code = 'async function main() { throw new Error("lost"); }\nmain();';
  const rejected = await run(page, "javascript", { "main.js": code });
  expect(rejected.status).toBe("error");
  expect(rejected.stderr).toContain("lost");
});

test("web: says which file and line an error is on", async ({ page, browserName }) => {
  await open(page);
  if (browserName === "webkit") {
    // WebKit hides the details of errors in a sandboxed page, so no line is better than a wrong one.
    const hidden = await run(page, "web", { "index.html": "<p></p>", "script.js": "missing();" });
    expect(hidden).toMatchObject({ status: "error", diagnostics: [] });
    expect(hidden.stderr).toContain("error");
    return;
  }
  const inScript = await run(page, "web", { "index.html": "<p></p>", "script.js": "const a = 1;\nmissing();" });
  expect(inScript.diagnostics[0]).toMatchObject({ file: "script.js", line: 2 });

  const html = "<p></p>\n<script>\nconst b = 1;\nabsent();\n</script>";
  const inline = await run(page, "web", { "index.html": html });
  expect(inline.diagnostics[0]).toMatchObject({ file: "index.html", line: 4 });
});

test("learner code cannot restart its own time limit", async ({ page }) => {
  await open(page);
  const code = 'setInterval(() => postMessage({ type: "running" }), 1000);';
  const result = await run(page, "javascript", { "main.js": code });
  expect(result.status, result.stderr).toBe("timeout");
});

test("a flood of output is cut at 64 KB", async ({ page }) => {
  await open(page);
  const result = await run(page, "javascript", { "main.js": "while (true) console.log('x'.repeat(100))" });
  expect(result).toMatchObject({ status: "timeout", truncated: true });
  expect(result.stdout.length).toBeLessThanOrEqual(64 * 1024);
});

test("the learner can stop a running program", async ({ page }) => {
  await open(page);
  await run(page, "javascript", { "main.js": "" });
  const status = await page.evaluate(async () => {
    const running = window.runner.run({ language: "javascript", files: { "main.js": "while (true) {}" } });
    setTimeout(() => window.runner.stop(), 500);
    return (await running).status;
  });
  expect(status).toBe("stopped");
});

test("python: works from a static host, and checks a solution", async ({ page }) => {
  test.setTimeout(90_000);
  await open(page, `${bare.url}/`);
  const files = { "main.py": "def double(n):\n    return n * 2\nfor i in range(2):\n    print(double(i))" };
  const report = await check(page, "python", files, [
    { id: "out", type: "output", expected: "0\n2\n", ...text },
    { id: "call", type: "call", function: "double", args: [4], expected: 8, ...text },
    { id: "loop", type: "source", construct: "For", ...text },
    { id: "no-while", type: "source", construct: "While", forbidden: true, ...text },
  ]);
  expect(report.results.filter((result) => !result.passed)).toEqual([]);
});

test("sql: checks rows", async ({ page }) => {
  await open(page);
  const files = { "setup.sql": "create table t(n); insert into t values (2),(1);", "query.sql": "select n from t order by n" };
  const report = await check(page, "sql", files, [
    { id: "rows", type: "query", rows: [[1], [2]], ordered: true, ...text },
    { id: "order", type: "source", construct: "orderby", ...text },
  ]);
  expect(report.passed, JSON.stringify(report)).toBe(true);
});

test("web: shows the page and checks what is on it", async ({ page }) => {
  await open(page);
  const files = {
    "index.html": '<h1>Hi</h1><ul></ul><a href="/x">go</a><link rel="stylesheet" href="style.css">',
    "style.css": "h1 { color: rgb(255, 0, 0); }",
    "script.js": "for (const n of [1, 2]) document.querySelector('ul').append(document.createElement('li')); console.log('ready')",
  };
  const report = await check(page, "web", files, [
    { id: "items", type: "dom", selector: "li", count: 2, ...text },
    { id: "title", type: "dom", selector: "h1", text: "Hi", style: "color", value: "rgb(255, 0, 0)", ...text },
    { id: "link", type: "dom", selector: "a", attribute: "href", value: "/x", ...text },
    { id: "used", type: "source", construct: "color", ...text },
  ]);
  expect(report.results.filter((result) => !result.passed)).toEqual([]);
  expect((await run(page, "web", files)).stdout).toBe("ready\n");
});

test("web: runs the page's scripts and styles where the page links them", async ({ page }) => {
  await open(page);
  const report = await check(
    page,
    "web",
    {
      "index.html":
        '<link rel="stylesheet" href="./style.css"><p></p><script src="./script.js"></script><script>greet()</script>',
      "style.css": "p { color: rgb(0, 0, 255); }",
      "script.js": "function greet() { document.querySelector('p').textContent = 'hello'; }",
    },
    [{ id: "p", type: "dom", selector: "p", text: "hello", style: "color", value: "rgb(0, 0, 255)", ...text }],
  );
  expect(report.passed, JSON.stringify(report)).toBe(true);
});

test("web: a source check can name the value a property is given", async ({ page }) => {
  await open(page);
  const files = (outline: string) => ({ "index.html": "<a>x</a>", "style.css": `a:focus-visible { outline: ${outline}; }` });
  const checks: Check[] = [{ id: "a", type: "source", construct: "outline-style: solid", message: "Not yet" }];
  expect((await check(page, "web", files("3px solid darkorange"), checks)).passed).toBe(true);
  expect((await check(page, "web", files("none"), checks)).passed).toBe(false);
});

test("web: a link to part of the page stays on the page", async ({ page }) => {
  await open(page);
  const html = '<a href="#end">Go to the end</a><div style="height:3000px"></div><h2 id="end">The end</h2><div style="height:3000px"></div>';
  await run(page, "web", { "index.html": html });
  const shown = page.frameLocator("iframe").frameLocator("iframe");
  await shown.getByRole("link").click();
  await expect(shown.getByRole("heading")).toBeInViewport();
});

test("web: a link to another page leaves the learner's page on show", async ({ page }) => {
  await open(page);
  await run(page, "web", { "index.html": '<h1>Here</h1><a href="https://example.com/">Away</a>' });
  const shown = page.frameLocator("iframe").frameLocator("iframe");
  await shown.getByRole("link").click();
  // Long enough for a navigation to have replaced the page.
  await page.waitForTimeout(500);
  await expect(shown.getByRole("heading", { name: "Here" })).toBeVisible();
});

test("web: a closing script tag inside a string does not end the script", async ({ page }) => {
  await open(page);
  const files = { "index.html": "<p></p>", "script.js": "const tag = '</SCRIPT>';\ndocument.querySelector('p').textContent = tag.length;\nconsole.log(tag)" };
  expect(await run(page, "web", files)).toMatchObject({ status: "ok", stdout: "</SCRIPT>\n" });
});

test("web: an endless loop is stopped and the next run works", async ({ page }) => {
  await open(page);
  const looping = await run(page, "web", { "index.html": "<p>a</p>", "script.js": "while (true) {}" });
  expect(looping.status).toBe("timeout");
  expect((await run(page, "web", { "index.html": "<p>b</p>" })).status).toBe("ok");
});

test("web: an endless loop in an inline handler is stopped too", async ({ page }) => {
  test.setTimeout(45_000);
  await open(page);
  const html = `<button onclick="while (true) {}">go</button><p>idle</p>`;
  await run(page, "web", { "index.html": html });
  await page.frameLocator("iframe").frameLocator("iframe").getByRole("button").click({ timeout: 15_000 });
  expect((await run(page, "web", { "index.html": "<p>b</p>" })).status).toBe("ok");
});

test("web: a page that logs a great deal finishes ok with the first 64 KB", async ({ page }) => {
  test.setTimeout(45_000);
  await open(page);
  const code = "for (let i = 0; i < 1000000; i++) console.log('line ' + i);";
  const result = await run(page, "web", { "index.html": "<p></p>", "script.js": code });
  let expected = "";
  for (let i = 0; expected.length <= 64 * 1024; i++) expected += `line ${i}\n`;
  expect(result).toMatchObject({ status: "ok", truncated: true });
  expect(result.stdout).toBe(expected.slice(0, 64 * 1024));
});

test("web: output of exactly 64 KB is not marked as cut", async ({ page }) => {
  await open(page);
  const line = "x".repeat(64 * 1024 - 1);
  const result = await run(page, "web", { "index.html": "<p></p>", "script.js": `console.log(${JSON.stringify(line)});` });
  expect(result).toMatchObject({ status: "ok", truncated: false });
  expect(result.stdout).toBe(`${line}\n`);
});

test("web: an endless loop that logs is stopped as a timeout", async ({ page }) => {
  test.setTimeout(45_000);
  await open(page);
  const result = await run(page, "web", { "index.html": "<p>a</p>", "script.js": "while (true) console.log('x'.repeat(100));" });
  expect(result).toMatchObject({ status: "timeout", truncated: true });
  expect(result.stdout.length).toBeLessThanOrEqual(64 * 1024);
});

test("web: an error after a flood of output still gives a diagnostic", async ({ page, browserName }) => {
  test.setTimeout(45_000);
  await open(page);
  const code = "for (let i = 0; i < 200000; i++) console.log('line ' + i);\nmissing();";
  const result = await run(page, "web", { "index.html": "<p></p>", "script.js": code });
  expect(result).toMatchObject({ status: "error", truncated: true });
  // WebKit hides the details of errors in a sandboxed page, see the test above.
  if (browserName !== "webkit") expect(result.diagnostics[0]).toMatchObject({ file: "script.js", line: 2 });
});

test("web: redefining globals does not stop the output cap", async ({ page }) => {
  test.setTimeout(45_000);
  await open(page);
  const code = "Number = String = JSON = null;\nfor (let i = 0; i < 200000; i++) console.log('line ' + i);";
  const result = await run(page, "web", { "index.html": "<p></p>", "script.js": code });
  expect(result).toMatchObject({ status: "ok", truncated: true });
  expect(result.stdout.length).toBeLessThanOrEqual(64 * 1024);
});

for (const host of ["launcher", "static host without headers"] as const) {
  test(`web: the page cannot send anything to another site (${host})`, async ({ page }) => {
    await open(page, host === "launcher" ? "/" : `${bare.url}/`);
    const tag = `web-${host === "launcher" ? "a" : "b"}-${test.info().project.name}`;
    const site = JSON.stringify(`${other.url}/${tag}-`);
    const scripts = [
      `fetch(${site} + "fetch").catch(() => {}); new Image().src = ${site} + "img";`,
      `location.href = ${site} + "navigate";`,
      `document.head.insertAdjacentHTML("beforeend", '<meta http-equiv="refresh" content="0;url=' + ${site} + 'refresh">');`,
      `const form = document.createElement("form"); form.action = ${site} + "form"; document.body.append(form); form.submit();`,
      `const link = document.createElement("a"); link.href = ${site} + "click"; document.body.append(link); link.click();`,
    ];
    for (const script of scripts) {
      const result = await run(page, "web", { "index.html": "<p></p>", "script.js": `console.log("ran");${script}` });
      // Without this the test would also pass if nothing ran at all.
      expect(result.stdout, script).toContain("ran");
    }
    await page.waitForTimeout(1000);
    expect(other.hits.filter((hit) => hit.startsWith(`/${tag}-`))).toEqual([]);
  });
}

test("csharp: reports a compile error on its line", async ({ page }) => {
  test.setTimeout(120_000);
  await open(page);
  const result = await run(page, "csharp", { "Program.cs": 'int a = 1;\nint b = "two";' });
  expect(result.status, result.stderr).toBe("compile-error");
  expect(result.diagnostics[0]).toMatchObject({ file: "Program.cs", line: 2, severity: "error" });
});

// Either of these ends .NET itself, so the runner has to start a new worker.
test("csharp: recovers after recursion and Environment.Exit end the runtime", async ({ page }) => {
  test.setTimeout(180_000);
  await open(page);
  const hello = { "Program.cs": 'System.Console.WriteLine("ok");' };
  for (const fatal of ["int F(int n) => F(n + 1) + 1;\nSystem.Console.WriteLine(F(0));", "System.Environment.Exit(1);"]) {
    expect((await run(page, "csharp", { "Program.cs": fatal })).status).toBe("error");
    expect((await run(page, "csharp", hello)).stdout).toBe("ok\n");
  }
});

test("csharp: running out of memory ends with an error, and later runs work", async ({ page }) => {
  test.setTimeout(180_000);
  await open(page);
  const eat = "var list = new System.Collections.Generic.List<int[]>();\nwhile (true) list.Add(new int[100000]);";
  for (let round = 0; round < 2; round++) {
    const full = await run(page, "csharp", { "Program.cs": eat });
    expect(full.stderr).toContain("OutOfMemoryException");
    expect((await run(page, "csharp", { "Program.cs": 'System.Console.WriteLine("ok");' })).stdout).toBe("ok\n");
  }
});
