import { type Command, runLLVM as runToolchain } from "@yowasp/clang";
import { beforeAll, describe, expect, test } from "vitest";
import { buildHeaders } from "../../../tools/cpp-headers.mjs";
import { createOutput } from "../output";
import type { Adapter, Job } from "../protocol";
import { createCpp } from "./cpp";

const TEST_LIMIT_MS = 60_000;

// The library logs download progress on its first run unless it is given a callback.
const runLLVM: Command = (args, files, options) => runToolchain(args, files, { fetchProgress: () => {}, ...options });

const hello = `#include <iostream>
#include <string>
int main() { std::string name; std::cin >> name; std::cout << "hi " << name << "\\n"; }`;

let cpp: Adapter;
beforeAll(async () => {
  cpp = createCpp(runLLVM, await buildHeaders(runLLVM));
}, 120_000);

async function run(code: string, stdin = "") {
  const output = createOutput();
  const job: Job = { language: "cpp", files: { "main.cpp": code }, stdin };
  const outcome = await cpp.execute(job, (stream, text) => output.write(stream, text));
  return { ...outcome, ...output.read() };
}

describe("running C++", () => {
  test("compiles and runs a program that reads input", async () => {
    expect(await run(hello, "Sam")).toMatchObject({ status: "ok", stdout: "hi Sam\n" });
  }, TEST_LIMIT_MS);

  test("keeps a prompt that has no newline", async () => {
    const result = await run('#include <iostream>\nint main() { std::cout << "Name: "; }');
    expect(result).toMatchObject({ status: "ok", stdout: "Name: " });
  }, TEST_LIMIT_MS);

  test("reports a compile error on the learner's line", async () => {
    const result = await run("#include <iostream>\nint main() {\n  int x = ;\n}");
    expect(result.status).toBe("compile-error");
    expect(result.diagnostics[0]).toMatchObject({ file: "main.cpp", line: 3, severity: "error" });
  }, TEST_LIMIT_MS);

  // clang calls a missing header a "fatal error", not an "error".
  test("reports a mistyped include on its line", async () => {
    const result = await run("#include <iostream>\n\n#include <iostrem>\nint main() {}");
    expect(result.status).toBe("compile-error");
    expect(result.diagnostics[0]).toMatchObject({ line: 3, severity: "error" });
  }, TEST_LIMIT_MS);

  test("reports a link error", async () => {
    const result = await run("int f(); int main() { return f(); }");
    expect(result.status).toBe("compile-error");
    expect(result.stderr).not.toBe("");
  }, TEST_LIMIT_MS);

  test("reports a link error even when compiling only warned", async () => {
    const result = await run("int f(); int main() { int x = 1; if (x = 2) {} return f(); }");
    expect(result.status).toBe("compile-error");
    expect(result.diagnostics).toContainEqual(expect.objectContaining({ line: 1, severity: "error" }));
    expect(result.diagnostics).toContainEqual(expect.objectContaining({ severity: "warning" }));
  }, TEST_LIMIT_MS);

  // Pinned for the owner: the precompiled header is always added, so a missing include is not an error.
  test("compiles a program that forgets its includes", async () => {
    expect(await run("int main() { std::cout << 1; }")).toMatchObject({ status: "ok" });
  }, TEST_LIMIT_MS);

  test("says when the program crashes, and the next run works", async () => {
    const crash = await run("int f(int n){return f(n+1)+1;} int main(){return f(0);}");
    expect(crash.status).toBe("error");
    expect(crash.stderr).toContain("crashed");
    expect(await run(hello, "Sam")).toMatchObject({ status: "ok", stdout: "hi Sam\n" });
  }, TEST_LIMIT_MS);

  test("stops a read or a write through a null pointer, with a message that names it", async () => {
    const read = await run("#include <iostream>\nint main() { int* p = nullptr; std::cout << *p << \"\\n\"; }");
    expect(read).toMatchObject({ status: "error" });
    expect(read.stderr).toContain("null pointer");
    const write = await run("int main() { int* p = nullptr; *p = 3; }");
    expect(write).toMatchObject({ status: "error" });
    expect(write.stderr).toContain("null pointer");
  }, TEST_LIMIT_MS);

  // 512 MB in total, above the 256 MB limit. malloc is not used: past the limit it returns null,
  // and a loop that ignores null never ends.
  test("says when a program allocates past the memory limit, and the next run works", async () => {
    const crash = await run(
      "#include <iostream>\nint main() { for (int i = 0; i < 8; ++i) { char* p = new char[1 << 26]; p[0] = 1; } std::cout << \"done\\n\"; }",
    );
    expect(crash.status).toBe("error");
    expect(crash.stderr).toContain("crashed");
    expect(await run(hello, "Sam")).toMatchObject({ status: "ok", stdout: "hi Sam\n" });
  }, TEST_LIMIT_MS);

  test("returns null from malloc once the memory limit is reached", async () => {
    const result = await run(
      "#include <cstdlib>\n#include <iostream>\n" +
        "int main() { for (int i = 0; i < 100; ++i) { if (!std::malloc(1 << 26)) { std::cout << \"null\\n\"; return 0; } } }",
    );
    expect(result).toMatchObject({ status: "ok", stdout: "null\n" });
  }, TEST_LIMIT_MS);

  test("writes a trailing partial character as a replacement character", async () => {
    const result = await run("#include <iostream>\nint main() { std::cout.put('\\xE2'); }");
    expect(result.stdout).toBe("\uFFFD");
  }, TEST_LIMIT_MS);

  test("says when main returns a failure code", async () => {
    const result = await run("int main() { return 3; }");
    expect(result.status).toBe("error");
    expect(result.stderr).toContain("3");
  }, TEST_LIMIT_MS);

  test("calls started once, after compiling and before output", async () => {
    const events: string[] = [];
    const job: Job = { language: "cpp", files: { "main.cpp": hello }, stdin: "Sam" };
    await cpp.execute(job, (_stream, text) => events.push(text), () => events.push("started"));
    expect(events[0]).toBe("started");
    expect(events.slice(1).join("")).toBe("hi Sam\n");
    expect(events.filter((event) => event === "started")).toHaveLength(1);
  }, TEST_LIMIT_MS);

  test("does not call started when compiling fails", async () => {
    let starts = 0;
    const job: Job = { language: "cpp", files: { "main.cpp": "int main() { int x = ; }" }, stdin: "" };
    const outcome = await cpp.execute(job, () => {}, () => starts++);
    expect(outcome.status).toBe("compile-error");
    expect(starts).toBe(0);
  }, TEST_LIMIT_MS);
});
