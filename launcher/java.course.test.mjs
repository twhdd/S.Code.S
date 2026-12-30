// Real Java in the real sandbox, with the PC's JDK: how programs behave, what they are refused, and the course.
import { existsSync } from "node:fs";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { brokenExamples } from "../src/features/content/examples.ts";
import { loadCourse } from "../src/features/content/load.ts";
import { strictProblems } from "../src/features/content/strict.ts";
import { validateCourse } from "../src/features/content/validate.ts";
import { buildSandbox } from "../tools/build-sandbox.mjs";
import { createJava } from "./java.mjs";
import { createNative } from "./native.mjs";

const HAS_JDK = process.platform === "win32" && (await createJava().detect()).found;
const COURSE = path.resolve("content/courses/java-foundations");

let workspace;
let native;
let lastId = 0;

beforeAll(async () => {
  if (!HAS_JDK) return;
  workspace = await mkdtemp(path.join(tmpdir(), "scs-java-run-"));
  const bin = path.join(workspace, "bin");
  buildSandbox(bin);
  native = createNative({ bin, temp: workspace, toolchains: { java: createJava() } });
  await native.allow("java");
}, 120_000);

afterAll(async () => {
  await native?.close();
  if (workspace) await rm(workspace, { recursive: true, force: true, maxRetries: 5 });
});

const go = (code, input = "") => native.run({ language: "java", code, input, id: `java-run-${++lastId}`.padEnd(12, "0") });

/** A whole program around the statements of `main`. */
const main = (body) =>
  `import java.io.*;\nimport java.net.*;\nimport java.nio.file.*;\nimport java.util.*;\n` +
  `public class Main {\n  public static void main(String[] args) throws Exception {\n${body}\n  }\n}\n`;

/** A Java string literal for a Windows path. */
const literal = (text) => JSON.stringify(text);

describe.skipIf(!HAS_JDK)("Java in the sandbox", { timeout: 60_000 }, () => {
  test("reads input and prints, with letters outside ASCII unchanged", async () => {
    const code = main(`var in = new BufferedReader(new InputStreamReader(System.in));\nSystem.out.println("héllo " + in.readLine() + " π");`);

    expect(await go(code, "Zoë ✓\n")).toMatchObject({ status: "ok", stdout: "héllo Zoë ✓ π\n" });
  });

  test("reports a compile error with its line, in English", async () => {
    const result = await go(main(`int x = "text";`));

    expect(result.status).toBe("compile-error");
    expect(result.diagnostics[0]).toMatchObject({ file: "Main.java", line: 7, severity: "error" });
    expect(result.diagnostics[0].message).toContain("incompatible types");
  });

  test("shows an uncaught exception as an error", async () => {
    expect(await go(main(`throw new IllegalStateException("boom");`))).toMatchObject({
      status: "error",
      stderr: expect.stringContaining("boom"),
    });
  });

  test("ends an endless loop", async () => {
    expect((await go(main(`while (true) { }`))).status).toBe("timeout");
  });

  test("ends a program that uses too much memory as the program's error", async () => {
    const code = main(`var kept = new ArrayList<int[]>();\nwhile (true) kept.add(new int[1_000_000]);`);

    expect(await go(code)).toMatchObject({ status: "error", stderr: expect.stringContaining("OutOfMemoryError") });
  });

  // java.io.File.createTempFile is refused: it asks about the drive root. The java.nio.file way works.
  test("lets a program use threads and a temporary file of its own", async () => {
    const code = main(
      `var t = new Thread(() -> System.out.println("thread"));\nt.start();\nt.join();\n` +
        `var f = Files.createTempFile("abc", "b");\nFiles.writeString(f, "kept");\nSystem.out.println(Files.readString(f));`,
    );

    expect(await go(code)).toMatchObject({ status: "ok", stdout: "thread\nkept\n" });
  });

  test("cannot read or write a file outside its folder", async () => {
    const secret = path.join(workspace, "secret.txt");
    const planted = path.join(workspace, "planted.txt");
    await writeFile(secret, "outside-secret");

    const read = await go(main(`System.out.println(Files.readString(Path.of(${literal(secret)})));`));
    const write = await go(main(`Files.writeString(Path.of(${literal(planted)}), "x");`));

    expect(read).toMatchObject({ status: "error", stderr: expect.stringContaining("AccessDeniedException") });
    expect(read.stdout).not.toContain("outside-secret");
    expect(write.status).toBe("error");
    expect(existsSync(planted)).toBe(false);
  });

  test("cannot reach the network", async () => {
    let connections = 0;
    const server = createServer((socket) => {
      connections += 1;
      socket.end();
    });
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    try {
      const result = await go(main(`new Socket("127.0.0.1", ${server.address().port}).close();\nSystem.out.println("connected");`));

      expect(result.status).not.toBe("ok");
      expect(connections).toBe(0);
    } finally {
      server.close();
    }
  });

  test("cannot start another program", async () => {
    const result = await go(main(`new ProcessBuilder("cmd", "/c", "echo started").inheritIO().start().waitFor();`));

    expect(result.status).toBe("error");
    expect(result.stdout).not.toContain("started");
  });
});

describe.skipIf(!HAS_JDK)("the Java course with the PC's JDK in the sandbox", { timeout: 1_800_000 }, () => {
  test("every solution passes, every wrong answer fails, and the examples run", async () => {
    const course = await loadCourse(COURSE);
    const run = ({ files, stdin = "" }) => go(files["Main.java"] ?? "", stdin);

    expect(await validateCourse(course, run)).toEqual([]);
    expect(await brokenExamples(course, run)).toEqual([]);
    expect(await strictProblems(course, run)).toEqual([]);
  });
});
