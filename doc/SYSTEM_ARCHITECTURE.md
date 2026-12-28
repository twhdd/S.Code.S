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
```

Java is planned and has no runner yet.

## Decisions

| # | Decision | Reason |
|---|---|---|
| A1 | Next.js static export, TypeScript, Tailwind, Monaco | Output any static host can serve |
| A2 | Code runs in the browser through WebAssembly and workers | A download must not require Docker. It also means a hosted copy never runs strangers' code on a server. |
| A3 | Progress in IndexedDB | No accounts or database server |
| A4 | All runtimes and fonts are bundled | Works offline; no third-party requests |
| A5 | Checks run on the device | With no certificates or rankings, a forged pass affects nobody else |
| A6 | Course content in repository files | Reviewable in Git; contributors can send pull requests |
| A7 | Java, C++ and C# also compile in the browser | Keeps one design with no server. Tools, test results and open questions are in [RUNTIME_EVALUATION.md](RUNTIME_EVALUATION.md). |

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
runtimes/csharp/  the .NET host that compiles and runs C#
tools/            build scripts
launcher/         local server for the download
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
- The local launcher listens on 127.0.0.1 only, serves only the build folder, and rejects unknown host names. It sends the content security policy as a header; a hosted copy should send the same one. Without it, the iframe still protects storage and the page, but only the `<meta>` policy stops learner code from reaching the network. Files under `/runner/` get their own policy and allow cross-origin reads ([headers the sandbox needs](RUNTIME_EVALUATION.md#what-the-sandbox-needs)). The runner page also adds that policy to itself, built from its own address, and refuses to run unless the sandbox has given it no origin.
- The launcher sends `localhost` to `127.0.0.1`, so progress is saved under one address.
- `npm run build` bundles `src/runner/` and copies the pinned runtimes into `public/runner/`, which Git ignores.

## Limits

- Python's first load takes several megabytes and a few seconds; later loads are cached.
- `input()` reads from an input box filled in before running, not interactively.
- Clearing browser data erases progress, so the app requests persistent storage and shows when progress was last exported.
- Progress does not sync between devices except by export and import.
- C++ adds about 124 MB to the build, uncompressed. It loads on the first C++ run or Submit, and the files are copied at build time, not stored in Git. C# adds about 37 MB, and Java would add more.
- C++ has no exceptions. Java, when added, has a subset of its standard library.

## Build steps around Next.js

- `tools/build-csharp.mjs` publishes `runtimes/csharp` for the browser. It needs the .NET 10 SDK and its `wasm-tools` workload.
- `tools/build-editor.mjs` bundles Monaco into `public/editor/`. Lesson pages load it on demand; if it fails, they show a plain text box.
- `tools/flatten-export.mjs` renames page preload files that a Windows build writes into folders, which would otherwise answer 404.
- `npm audit` reports Monaco's DOMPurify (GHSA-qm7q-q8h9-jg8q, GHSA-hrxw-jjj6-2g2j). Both need the `SAFE_FOR_TEMPLATES` option, which Monaco does not set. Recheck when upgrading Monaco; `npm audit fix --force` would downgrade it.
