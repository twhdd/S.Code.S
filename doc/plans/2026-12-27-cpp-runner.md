# C++ Runner Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** C++ programs compile and run in the learner's browser, offline, in Chromium, Firefox and WebKit.

**Architecture:** A `cpp` adapter compiles and links `main.cpp` with `@yowasp/clang`, then runs the result as a WASI module in the same worker. The runner frame gets a separate time limit for compiling.

**Tech Stack:** `@yowasp/clang`, `@bjorn3/browser_wasi_shim`, esbuild, Vitest, Playwright.

**Spec:** [2026-12-27-cpp-runner-design.md](../specs/2026-12-27-cpp-runner-design.md). The prototype's working commands are in `.prototypes/sandbox.mjs` (untracked).

## Global Constraints

- `@yowasp/clang` exactly `22.0.0-git20695-13` and `@bjorn3/browser_wasi_shim` exactly `0.4.2`, both `devDependencies`. The second runs the compiled program; the design did not name it.
- Compile: `clang++ -std=c++20 -O0 -fno-exceptions -include-pch all.pch -c main.cpp -o main.o`
- Link: `wasm-ld -m wasm32 -L/usr/lib/wasm32-wasip1 /usr/lib/wasm32-wasip1/crt1-command.o main.o -lc++ -lc++abi -lc /usr/lib/wasm32-unknown-wasip1/libclang_rt.builtins.a -o a.wasm`
- Limits: compiling 30 s, running 5 s, loading 60 s.
- Offline: nothing is fetched from outside the app.
- Only `output` checks for C++.
- Test first. Commit after each task; do not push.

## Review Focus

1. A program that forgets `#include <iostream>` still compiles, because the precompiled header is always added. Accepted for now and pinned by a test, so the owner can see it.
2. A prompt printed without a newline (`cout << "Name: "`) appears in the output exactly as written.
3. An error on line 3 of the learner's file is reported as line 3.
4. Endless recursion or a huge allocation ends with a crash message, and the next run works.
5. Stop pressed while compiling stops the job, and the next run works.

---

### Task 1: Compile and run in an adapter

**Files:**
- Modify: `package.json`, `src/runner/protocol.ts`
- Create: `tools/cpp-headers.mjs`, `src/runner/adapters/cpp.ts`
- Test: `src/runner/adapters/cpp.test.ts`

**Interfaces:**
- Produces: `buildHeaders(runLLVM): Promise<{ "all.h": Uint8Array; "all.pch": Uint8Array }>` in `tools/cpp-headers.mjs`
- Produces: `createCpp(runLLVM, headers): Adapter`
- Produces: `Adapter = { compiles?: boolean; execute(job: Job, write: Write, started?: () => void): Promise<Outcome> }`; `createCpp` sets `compiles: true` and calls `started()` once, after linking and before the program runs.

- [ ] **Step 1:** `npm install -D --save-exact @yowasp/clang@22.0.0-git20695-13 @bjorn3/browser_wasi_shim@0.4.2`
- [ ] **Step 2: Write the failing tests.** `headers` is built once in `beforeAll` with a 120 s limit; each test has a 60 s limit. `run(code, stdin)` collects stdout and stderr.

```ts
const hello = `#include <iostream>
#include <string>
int main() { std::string name; std::cin >> name; std::cout << "hi " << name << "\\n"; }`;

test("compiles and runs a program that reads input", /* run(hello, "Sam") */
  // status "ok", stdout "hi Sam\n"
);
test("keeps a prompt that has no newline", // std::cout << "Name: ";  -> stdout "Name: "
);
test("reports a compile error on the learner's line", // line 3 is `  int x = ;`
  // status "compile-error", diagnostics[0] matches { file: "main.cpp", line: 3, severity: "error" }
);
test("reports a link error", // `int main();` missing body -> status "compile-error", stderr not empty
);
test("compiles a program that forgets its includes", // int main() { std::cout << 1; } -> "ok"
);
test("says when the program crashes", // int f(int n){return f(n+1)+1;} int main(){return f(0);}
  // status "error", stderr contains "crashed"; a following run(hello, "Sam") is "ok"
);
test("says when main returns a failure code", // return 3 -> status "error", stderr contains "3"
);
test("calls started once, after compiling and before output", // order: ["started", "out"]
);
test("does not call started when compiling fails", // calls: 0
);
```

- [ ] **Step 3:** Run `npx vitest run src/runner/adapters/cpp.test.ts`. Expected: FAIL, `createCpp` not found.
- [ ] **Step 4: Implement.** `all.h` includes `iostream string vector array map set unordered_map unordered_set algorithm numeric cmath iomanip sstream utility optional memory functional`. Build `all.pch` with `-x c++-header` and the compile flags. `runLLVM` throws on a failed step; take the messages from its stderr sink and parse `main.cpp:LINE:COL: error|warning: TEXT`. A failed link with no such line gives line 1. Program output goes through `ConsoleStdout` unbuffered by line, decoded with a streaming `TextDecoder`. A trap or `RangeError` writes `The program crashed: <message>`; a non-zero exit writes `The program ended with code N.` Keep the last compiled module with its source, so checks with several inputs compile once. Set `mainFile("cpp")` to `main.cpp` and test it in `protocol.test.ts`.
- [ ] **Step 5:** Run the tests. Expected: PASS.
- [ ] **Step 6:** Commit `feat: compile and run C++ in an adapter`.

### Task 2: A separate limit for compiling

**Files:**
- Modify: `src/runner/protocol.ts`, `src/runner/workers/serve.ts`, `src/runner/frame.ts`, `src/runner/client.ts`

**Interfaces:**
- Consumes: `Adapter.compiles`, `started`
- Produces: `WorkerMessage` gains `{ type: "compiling" }`

- [ ] **Step 1:** For an adapter with `compiles`, `serve` sends `compiling` before `execute` and `running` from `started`. Others are unchanged.
- [ ] **Step 2:** `frame.ts`: the first `compiling` before `running` restarts the timer at `COMPILE_LIMIT_MS = 30_000`. When it fires, the result has status `error` and stderr `Compiling took too long.`, and the worker is discarded. A second `compiling` is ignored, since learner code shares the channel.
- [ ] **Step 3:** `client.ts`: raise `ANSWER_LIMIT_MS` to `120_000`, above 60 + 30 + 5.
- [ ] **Step 4:** Run `npx vitest run src/runner` and `npx tsc --noEmit`. Expected: PASS. The frame only runs in a browser, so Task 3's tests cover it.
- [ ] **Step 5:** Commit `feat: time compiling apart from running`.

### Task 3: Ship it and test it in three browsers

**Files:**
- Create: `src/runner/workers/cpp.ts`
- Modify: `tools/build-runner.mjs`, `src/runner/frame.ts` (`WORKERS.cpp = "cpp.worker.js"`), `launcher/server.mjs`
- Test: `launcher/server.test.mjs`, `e2e/runner-languages.spec.ts`, `e2e/runner-isolation.spec.ts`

**Interfaces:**
- Consumes: `buildHeaders`, `createCpp`

- [ ] **Step 1: Failing tests.** In `server.test.mjs`, `.pch` and `.tar` files are served as `application/octet-stream`. Add `cpp` to the `programs` table (`ok` is Task 1's `hello`; `loop` is `int main() { volatile int x = 1; while (x) {} }`), with a test timeout of 180 s. Add: a compile error on line 3 reports line 3; Stop pressed during a first compile gives `stopped` and the next run works. In `runner-isolation.spec.ts`, probe from a C++ program: a fetch is not possible from WASI, so assert that opening `/etc/passwd` and a relative file both fail.
- [ ] **Step 2:** Run `npm run build; npx playwright test runner-languages`. Expected: FAIL, `cpp is not supported yet.`
- [ ] **Step 3: Implement.** The worker imports `${BASE}cpp/bundle.js`, fetches `all.h` and `all.pch`, preloads with `runLLVM()`, and serves `createCpp`. `build-runner.mjs` adds the worker entry, copies all of `node_modules/@yowasp/clang/gen/` to `public/runner/cpp/`, and writes the two header files there.
- [ ] **Step 4:** Run the same command. Expected: PASS in all three browsers. Record the first and second compile times in `doc/RUNTIME_EVALUATION.md`.
- [ ] **Step 5:** Commit `feat: run C++ in the browser`.

### Task 4: App, licences and documents

**Files:**
- Modify: `src/runner/checks.ts`, `src/features/editor/monaco.ts`, `src/features/workspace/Workspace.tsx`, `doc/IMPLEMENTATION_ROADMAP.md`
- Create: `public/licenses/cpp.txt`
- Test: `src/runner/checks.test.ts`

- [ ] **Step 1: Failing test:** a `call` check for `cpp` rejects with `cpp does not support the "call" check.`
- [ ] **Step 2:** `SUPPORTED.cpp` becomes `["output"]`.
- [ ] **Step 3:** Register Monaco's `languages/definitions/cpp/register.js`. The busy text for C++ is `Compiling. C++ takes a moment to start the first time.`
- [ ] **Step 4:** `public/licenses/cpp.txt` holds the licence texts shipped by both packages and LLVM's Apache-2.0 with LLVM exceptions.
- [ ] **Step 5:** Note in the roadmap that C++ runs, linking the spec. Run `npm run lint; npx tsc --noEmit; npx vitest run; npm run build; npx playwright test`. Expected: all pass. If CI's limits (10 and 15 minutes) look too tight from the local times, say so before pushing.
- [ ] **Step 6:** Commit `feat: finish C++ support in the app`.
