# Design: running C++ (M2b, first language)

Date: 2026-12-27. Status: approved and built the same day. The text below is the design as approved;
the proposal to remove `call` checks was taken, and the files added about 124 MB, not 104 MB.

## Why

The C++ course cannot be written or checked until C++ runs in the app. C++ goes first because it
is the only one of the three with nothing in its way: a prototype compiled and ran in the sandbox
in Chromium, Firefox and WebKit ([runtime evaluation](../RUNTIME_EVALUATION.md)).

## Done means

In all three browsers, from the built app, offline:

- a C++ program compiles and runs, and reads keyboard input
- a compile error shows its line and message
- an endless loop is stopped, and the next run works
- learner code cannot reach storage, the parent page or another site (the M2a probes)

Not in this step: lessons, C#, Java, debugging, programs with several files, exceptions.

## Approaches

| Way | Trade-off |
|---|---|
| **`@yowasp/clang`, pinned (chosen in the runtime evaluation)** | Proven in our sandbox. Its repository is archived, so no fixes. |
| `browsercc` | The fallback. Never run here. |
| Build Clang for the browser ourselves | Under our control, but far more work to make and maintain. |

## How it works

- **Package:** `@yowasp/clang` at exactly `22.0.0-git20695-13`, a development dependency.
  `tools/build-runner.mjs` copies its files to `public/runner/cpp/`, like the Python runtime.
- **Code:** `src/runner/adapters/cpp.ts` and `src/runner/workers/cpp.ts`.
- **Each run:** compile `main.cpp`, link, then run the result with the lesson's input. Compile
  and link are two steps, with `-fno-exceptions` and `-std=c++20`.
- **Speed:** precompiled headers are built when the app is built, with the same compiler and flags
  (24 s in the evaluation).
- **Time limits:** today the 5 second limit starts as soon as a job starts. A first C++ compile
  takes 3 to 5 s, and took up to 17 s on a busy computer. The adapter will report when the
  program itself starts. Compiling gets its own 30 s limit, and running keeps 5 s.
- **Errors:** compiler messages become line and column markers. A crash while running shows a
  message without a line number.
- **App:** the file is `main.cpp`, the editor colours C++, and the workspace says it is compiling.

## Checks

Only `output` checks (what the program prints for a given input), plus the compile errors above.
The code allows `call` checks for C++ (calling one function and reading its value), but that needs
a generated wrapper program for each value type. **Proposal: remove `call` for C++ for now**, and
add it if a lesson needs it.

## Costs

- About 104 MB added to the built app; the learner downloads about 27 MB, plus 19 MB of headers,
  the first time they use C++.
- The browser tests in CI get slower. Their job limit is 15 minutes.
- Licence notices for the compiler and LLVM must ship with the app.

## Tests

Test first. Unit tests run the adapter with the real compiler in Node: output, input, compile
error position, crash. Browser tests repeat the four "done" points and the time limits.
