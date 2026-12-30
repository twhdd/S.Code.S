# System architecture

## Overview

One static web app. There is no backend.

```mermaid
flowchart LR
  subgraph Browser
    A[App] --> S[(IndexedDB)]
    A <-->|messages| F[Sandboxed iframe]
    F --> P[Python worker<br/>Pyodide]
    F --> J[JavaScript worker]
    F --> Q[SQL worker<br/>sql.js]
    F --> K[C++ worker<br/>compiles and runs]
    F --> N[C# worker<br/>.NET and Roslyn]
    F --> V[HTML preview frame]
  end
  C[Course files] -->|build time| A
  A -.->|"/api, only when the launcher runs"| L[Launcher on this PC<br/>C, C++, C# and Java natively]
```

Java has no runner in the browser. On Windows, a compiler already on the PC can run C, C++, C# and Java natively instead, inside a sandbox; see [Native compilers](#native-compilers-windows). Java is verified with Temurin 25.

## Decisions

| # | Decision | Reason |
|---|---|---|
| A1 | Next.js static export, TypeScript, Tailwind, Monaco | Output any static host can serve |
| A2 | Code runs in the browser through WebAssembly and workers, or natively on the learner's own PC (Windows, sandboxed). Never on a server | A download must not require Docker. It also means a hosted copy never runs strangers' code on a server. |
| A3 | Progress in IndexedDB | No accounts or database server |
| A4 | All runtimes and fonts are bundled. Native compilers on Windows are the PC's own and are never bundled | Works offline; no third-party requests |
| A5 | Checks run on the device | With no certificates or rankings, a forged pass affects nobody else |
| A6 | Course content in repository files | Reviewable in Git; contributors can send pull requests |
| A7 | C, C++ and C# compile in the browser. Java has no browser runner. On Windows a compiler on the PC runs C, C++, C# and Java natively instead ([details](#native-compilers-windows)) | Keeps one design with no server. Tools, test results and open questions are in [RUNTIME_EVALUATION.md](RUNTIME_EVALUATION.md). |

A2, A3 and A5 replace the earlier PostgreSQL, Docker and server-grading design.

## Two ways to ship one build

| | How | Note |
|---|---|---|
| Download | GitHub release with the built app and a small Node launcher that serves it on localhost | Opening the HTML file directly will not work: browsers block workers and WASM on `file://` |
| Website | Any static host, such as GitHub Pages | Progress stays in each visitor's browser. GitHub Pages cannot send custom headers, so the runner page must also carry its policy in a `<meta>` tag. |

The launcher uses port 4173 and stops if that port is busy. Browsers tie saved progress to the address, so moving to another port would show an empty app.

A desktop installer (Tauri) can wrap the same build later and remove the need for Node.

## Modules

```
src/
  app/          routes
  components/   shared interface parts
  features/     catalog, content, editor, home, paths, progress, quiz, theme, workspace
  lib/          small shared helpers
  runner/       sandbox, workers, language adapters, check engine
  storage/      IndexedDB access, reward rules, export and import
content/courses/  lessons, projects, challenges and cheat sheets
runtimes/csharp/  the .NET host that compiles and runs C# in the browser
runtimes/csharp-native/  the same host, run with the PC's .NET
tools/            build scripts
launcher/         local server for the download; launcher/sandbox/ is the Windows sandbox helper
```

The content validator is in `src/features/content/`.

## Running code safely

Learner code, including code pasted from elsewhere, must not reach saved progress.

- The runner iframe uses `sandbox="allow-scripts"` without `allow-same-origin`, so it has a separate origin with no access to the app's storage or page.
- Workers start inside that iframe, as classic workers created from a blob. After 5 seconds of execution the worker is terminated and replaced. Loading (60 seconds) and compiling (30 seconds) have their own limits.
- One C++ worker both compiles and runs, so stopping an endless loop loads the compiler again.
- C# also compiles and runs in one worker, so a stopped or crashed program means starting .NET again, about 4 seconds. A spare worker started in the background could hide it.
- Runtime files allow cross-origin reads, which the sandbox requires. They are public files. The rest of the app does not allow it.
- Output is capped at 64 KB. A content security policy blocks requests to other sites, with one exception: [WebRTC in the web preview](RUNTIME_EVALUATION.md#limits-of-the-web-preview).
- The app validates everything the frame sends with Zod. The frame checks who sent a message and its type.
- The local launcher listens on 127.0.0.1 only, serves only the build folder, and rejects unknown host names. Its `/api` (native compilers only) runs learner code on the PC only inside the sandbox helper, and only from the app's own origin. It sends the content security policy as a header; a hosted copy should send the same one. Without it, the iframe still protects storage and the page, but only the `<meta>` policy stops learner code from reaching the network. Files under `/runner/` get their own policy and allow cross-origin reads ([headers the sandbox needs](RUNTIME_EVALUATION.md#what-the-sandbox-needs)). The runner page also adds that policy to itself, built from its own address, and refuses to run unless the sandbox has given it no origin.
- The launcher sends `localhost` to `127.0.0.1`, so progress is saved under one address.
- `npm run build` bundles `src/runner/` and copies the pinned runtimes into `public/runner/`, which Git ignores.

## Native compilers (Windows)

When a usable compiler is on the PC, the launcher runs C, C++ or C# with it instead of the browser runner. C uses the PC's GCC and falls back to the browser's C compiler (the clang already shipped for C++, with `c.worker`) when there is no GCC or the learner has not agreed. Java has no browser runner, so it runs only with a JDK on the PC. Without one, the course and lesson pages say what is needed, and Run and Submit are off. Elsewhere, the browser runners stay as they are.

- `launcher/sandbox/` is a helper that Windows' own `csc.exe` builds. It runs each program in an AppContainer with no capabilities and in a job object, in a fresh run folder that is deleted afterwards.
- A start-up probe must show that a program cannot read or write outside its folder, or connect to the network. If it does not, nothing runs natively.
- `/api` answers only on 127.0.0.1, and each POST needs the app's own origin and a JSON body.
- The sandbox reads a compiler's folder only after the learner agrees on the page. Granted folders are listed in `%LOCALAPPDATA%\SCodes\granted-folders.json`; "Remove permission" takes the grant back. C and C++ read the same GCC folder, so they share one agreement: allowing or removing it through either language changes both. For .NET the button reads "Stop using .NET" rather than "Remove permission", because the folder already lets the sandbox read it and no sandbox entry is added there; it still removes the record.

Clicked in Chromium, Firefox and WebKit through `npm start` (2026-12-30, a scratch script, not committed): for Java, C++ and C#, a native Run went to `/api/run` and a Lesson passed; then the removal button was clicked. Java's Run and Submit went off. C++ and C# ran in the browser with no `/api/run` request. Each permission was then allowed again. C has no lesson page, so its button cannot be reached; a C program ran through `/api/run` in all three engines.
- Learner code never reaches saved progress. On Windows, `tools/package.mjs` ships the helper and the C# host, and refuses to package without them; `host.dll` still contains a build path with the owner's user name (not changed).

Verified here (Windows 11, GCC 16.2.0, .NET 10.0.16): the packaged folder, run from a copy outside the repo, finds GCC and .NET, and runs a C++ and a C# program in the sandbox. On 2026-12-30, `npm test` passed (594 passed, 15 skipped), and `e2e/cpp.spec.ts` passed in Chromium, Firefox and WebKit (12 passed, including the browser compile-limit test). The full Playwright suite was not rerun for that change.

Not verified:

- Java: verified in the sandbox with Temurin 25 only; JDK 17 to 24 are accepted but untested. javac gets `-source 17`, not `--release 17` (closing `lib\ct.sym` needs to list the drive root), so newer library methods are not refused. The course's own check (`src/features/content/java-course.test.ts`, with `--release 17`) is stricter and passes with Temurin 25. In a browser through `npm start`, the first lesson passes, and "Stop using Java" turns Run and Submit off again. Firefox and WebKit: the same first lesson passes with the PC's JDK. Heaps are capped at 128 MB for a program and 512 MB for javac. `File.createTempFile` is refused; `Files.createTempFile` works.
- A PC with .NET outside Program Files, or with only the runtime.
- Smart App Control, since the helper is unsigned.
- C# and C++ compile limits: through `/api/run`, a C++ program that needs more than 30 s to compile ends with "Compiling took too long." at 30.1 s. No committed test covers the native limit; the browser runner's limit is in `e2e/cpp.spec.ts`.
- One C# course program (`bundle-price`) failed once in an earlier full run, not reproduced since. It passed in the full run for this change.

C (2026-12-30, plan `docs/superpowers/plans/2026-12-30-c-runner.md`, not tracked): the clang's C headers and library work with no extra flag, checked by a real run (`c.test.ts`). In the sandbox, a C program cannot open a file outside its folder, and a connect to a local listener never completes: the time limit ends it and the listener gets nothing (`gcc.test.mjs`). Not verified: C in the sandbox on a PC without GCC, and any C course, which is not designed yet.

Held for the owner: the JDK and llvm-mingw downloads; per-user JDK installs; the `g++ --version` run outside the sandbox (`launcher/gcc.mjs`, now also `gcc.exe --version` for C); the C course's own design and whether it goes in `content/drafts/`; the grant on `C:\msys64\ucrt64`, which stays until removed.

## Limits

- Python's first load takes several megabytes and a few seconds; later loads are cached.
- `input()` reads from an input box filled in before running, not interactively.
- Clearing browser data erases progress, so the app requests persistent storage and shows when progress was last exported.
- Progress does not sync between devices except by export and import.
- C++ adds about 124 MB to the build, uncompressed. It loads on the first C++ run or Submit, and the files are copied at build time, not stored in Git. C# adds about 37 MB. Java adds nothing to the download: a JDK on the PC runs it.
- C++ has no exceptions in the browser. Java has no browser runner, so its course (`content/courses/java-foundations/`) runs only with a JDK on the PC.

## Build steps around Next.js

- `tools/build-csharp.mjs` publishes `runtimes/csharp` for the browser. It needs the .NET 10 SDK and its `wasm-tools` workload.
- `tools/build-sandbox.mjs` and `tools/build-csharp-host.mjs` build the Windows sandbox helper and the native C# host. `npm start` runs both; without them native compilers stay off. On Windows, `tools/package.mjs` ships them with the app and refuses to package without them.
- `tools/build-editor.mjs` bundles Monaco into `public/editor/`. Lesson pages load it on demand; if it fails, they show a plain text box.
- `tools/flatten-export.mjs` renames page preload files that a Windows build writes into folders, which would otherwise answer 404.
- `npm audit` reports Monaco's DOMPurify (GHSA-qm7q-q8h9-jg8q, GHSA-hrxw-jjj6-2g2j). Both need the `SAFE_FOR_TEMPLATES` option, which Monaco does not set. Recheck when upgrading Monaco; `npm audit fix --force` would downgrade it.
