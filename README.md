<p align="center">
  <img src="doc/images/logo.png" alt="S.Code.S logo" width="300">
</p>

<h1 align="center">S.Code.S</h1>

<p align="center"><strong>Learn to program by writing and running real code, on your own PC.</strong></p>

<p align="center">
  <a href="https://github.com/twhdd/S.Code.S/actions/workflows/ci.yml"><img src="https://github.com/twhdd/S.Code.S/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT licence"></a>
  <img src="https://img.shields.io/badge/status-early%20development-orange" alt="Status: early development">
</p>

<p align="center">
  <a href="#features">Features</a> ·
  <a href="#courses">Courses</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#development">Development</a> ·
  <a href="#licence-and-third-party-software">Licence</a>
</p>

S.Code.S is a free app with programming courses in Python, JavaScript, C, C#, C++, Java, SQL, and HTML and CSS. You read a short lesson, write code in the built-in editor, run it, and get it checked on the spot. There is no account and no remote server: the app runs on your computer, works offline once built, and keeps your progress in your browser.

> [!NOTE]
> **Status: version 0.1.0, early development.** There is no packaged release yet, so you [build it from source](#getting-started).

## About

S.Code.S is for people learning to program who do not want to sign up, pay or stay connected.

- **Free.** Every lesson is open. There are no paid tiers.
- **Private.** No sign-up and no database server. Your code is not uploaded.
- **Offline.** Language runtimes and fonts are bundled with the app, not fetched from a CDN.
- **Your compilers, if you want them.** On Windows, C, C++, C# and Java can run with the compilers already on your PC, inside a sandbox.

## Screenshots

| Home | Lesson passed (Python) |
|---|---|
| ![Home page with a Resume button and an interactive code demo](doc/images/home.png) | ![Python lesson with the editor, a passed check and XP earned](doc/images/lesson-python.png) |
| **HTML and CSS with page preview** | **SQL lesson** |
| ![HTML lesson with the code above and the rendered page below](doc/images/lesson-web.png) | ![SQL lesson with a query and two passed checks](doc/images/lesson-sql.png) |
| **Course catalogue** | **Progress** |
| ![Course catalogue with search, topic and difficulty filters](doc/images/courses.png) | ![Progress page with level, weekly days, streak and achievements](doc/images/progress.png) |

## Features

**Learning**

- Eight courses, each with lessons, two projects, eight challenges and a cheat sheet.
- Four learning paths, and a short start quiz that suggests one.
- A Resume button that takes you back to where you stopped.
- Course search, with topic and difficulty filters.

**Writing and running code**

- The [Monaco](https://github.com/microsoft/monaco-editor) editor, with a plain text box if it cannot load.
- **Run** to try your program, **Stop** to end it, **Submit** to have it checked. Programs that read input take it from a box you fill in before running.
- Time limits, so an endless loop does not freeze the app.
- A live preview for web lessons, and table views for SQL.
- Checks on program output, function results, query results, the page your HTML and CSS build, or the constructs you used. [What each language supports](#how-answers-are-checked) differs.

**Progress**

- XP, levels, a daily streak, a weekly target and six achievements.
- Export your progress to a file, and import it elsewhere (merge or replace).
- Reset a single course.
- Light and dark themes.

## Courses

All eight courses are written.

| Course | Level | Chapters | Lessons | Covers | Final project | Runs in |
|---|---|---:|---:|---|---|---|
| Python foundations | Beginner | 10 | 53 | Basics, functions, collections, classes, modules, files and testing | Inventory tool | Browser |
| JavaScript foundations | Beginner | 9 | 45 | Basics, functions, objects and classes, modern syntax, asynchronous code | Bill splitter | Browser |
| HTML and CSS | Beginner | 6 | 24 | Page structure, forms, styling, boxes, layout | Accessible event page | Browser |
| SQL basics | Beginner | 6 | 16 | Selecting, filtering, ordering, summaries, joins, changing data | Library lending report | Browser |
| C# foundations | Intermediate | 7 | 28 | Basics, methods, collections, classes, errors and files | Habit tracker | Browser, or your .NET |
| Java foundations | Intermediate | 7 | 28 | Basics, methods, classes, generics, errors and files, modern Java | Parcel sorter | **Windows with your JDK only** |
| C foundations | Intermediate | 7 | 36 | Basics, functions, arrays and text, pointers and memory, structs | Contact book | Browser, or your GCC |
| C++ foundations | Intermediate | 7 | 36 | Basics, functions, collections and memory, classes and objects | Maze walker | Browser, or your GCC |

## Getting started

### Prerequisites

| Needed | Version | Required? |
|---|---|---|
| [Git](https://git-scm.com) | any recent | To clone the repository |
| [Node.js](https://nodejs.org) with npm | 22 or later (CI uses 24) | Yes |
| [.NET SDK](https://dotnet.microsoft.com/download/dotnet/10.0) | 10.0.405, or a later .NET 10 SDK ([`global.json`](global.json)) | Yes, to build the C# runner, even if you skip the C# course |
| .NET WebAssembly tools | `dotnet workload install wasm-tools` | Yes, for the same reason |
| A compiler on your PC | [see below](#native-compilers-windows-only) | Only for the Java course, which needs Windows and a JDK |

No database, Docker or external service is needed.

### Install and run

```bash
git clone https://github.com/twhdd/S.Code.S.git
cd S.Code.S
dotnet workload install wasm-tools
npm ci
npm run build
npm start
```

Installing the workload may need an administrator terminal (`sudo` on macOS or Linux). Then open <http://127.0.0.1:4173/>.

> [!IMPORTANT]
> Your progress belongs to that exact address. If another program uses port 4173, close it, or set `SCODES_PORT` and keep using the same number. A different port shows an empty copy of the app.

### Configuration

There is no `.env` file, and no keys or secrets.

| Variable | Description | Required | Default |
|---|---|---|---|
| `SCODES_PORT` | Port the local launcher listens on, 1 to 65535 | No | `4173` |
| `JAVA_HOME` | One of the places the launcher looks for a JDK | No | unset |
| `DOTNET_ROOT` | One of the places the launcher looks for .NET | No | unset |

In PowerShell:

```powershell
$env:SCODES_PORT = "5000"; npm start
```

In bash:

```bash
SCODES_PORT=5000 npm start
```

### Native compilers (Windows only)

S.Code.S can run C, C++, C# and Java with compilers already on your PC. Programs run in a sandbox, and only after you agree (**Allow and use GCC**, **.NET** or **Java**) to it reading that compiler's folder. **Remove permission** takes this back; where S.Code.S added no folder permission, the button reads **Stop using** and the compiler's name. Without an allowed compiler, C, C++ and C# run in the browser. Java has no browser runner, so it needs a JDK.

| Language | Compiler needed | Official download |
|---|---|---|
| C and C++ | GCC 12 or later, on `PATH` or in MSYS2's `ucrt64` or `mingw64` folder | [MSYS2](https://www.msys2.org) |
| C# | .NET 10 SDK | [Microsoft .NET](https://dotnet.microsoft.com/en-us/download/dotnet/10.0) |
| Java | JDK 17 or later, installed for all users (checked with Temurin 25 only) | [Eclipse Temurin](https://adoptium.net/temurin/releases/?version=25) |

## Using the app

1. **Choose a course.** Browse the catalogue, pick a path, or take the start quiz. There is nothing to sign up for or enrol in.
2. **Read the lesson** and write your answer in the editor.
3. **Run** it to see the output, then **Submit** to check it. The next lesson is one link away.
4. **Try projects and challenges** from the course page. A project ends with a review list and a sample solution to compare with.
5. **Follow your progress** on the Progress page, and export a backup now and then. Clearing your browser's data erases progress.

### How answers are checked

| Language | Output | Function call | Query result | Page elements and styles | Constructs used |
|---|:-:|:-:|:-:|:-:|:-:|
| Python, JavaScript | ✓ | ✓ | | | ✓ |
| SQL | | | ✓ | | ✓ |
| HTML and CSS | | | | ✓ | ✓ |
| C, C++, C#, Java | ✓ | | | | |

Checks run on your device. They are a learning aid, not a certificate.

## How it works

The app is a static [Next.js](https://nextjs.org) site with no backend. `npm start` runs a small Node launcher on `127.0.0.1` that serves the built files and, on Windows, lets the page use your compilers.

```mermaid
flowchart TB
  content["Course files<br/>content/courses"] -->|build time| app
  subgraph browser["Your browser"]
    app["App<br/>lessons, editor, progress"] <--> db[("IndexedDB")]
    app <-->|messages| frame["Sandboxed iframe"]
    frame --> workers["Workers<br/>Python, JavaScript, SQL,<br/>C, C++, C#"]
    frame --> preview["HTML preview"]
  end
  subgraph pc["Launcher on your PC, 127.0.0.1"]
    files["Static file server"]
    api["/api"] --> sandbox["Windows sandbox<br/>AppContainer and job object"]
    sandbox --> compilers["GCC, .NET, JDK"]
  end
  files -->|serves| app
  app -.->|"native runs, Windows"| api
```

- **Running code.** Code runs in a worker inside an iframe that has a separate origin, so it cannot reach your saved progress. Web pages run in a preview frame.
- **Native runs.** Each program runs in an AppContainer with no capabilities and in a job object, in a temporary folder. A start-up probe must show that programs cannot reach files outside that folder or the network, or nothing runs natively.
- **Checking.** A shared check engine compares what your code did with what the lesson expects.
- **Storage.** Progress is stored in IndexedDB. Imported files are validated before use.
- **Courses.** Lessons are plain files in [`content/courses`](content/courses), turned into pages at build time.

More detail: [system architecture](doc/SYSTEM_ARCHITECTURE.md), [interfaces and lesson format](doc/API_SPECIFICATION.md), [runtime evaluation](doc/RUNTIME_EVALUATION.md).

<details>
<summary><strong>The launcher's local API</strong></summary>

This is an internal interface between the app and its launcher, not a public API. The base URL is `http://127.0.0.1:4173/api`. It is meant for the app's own page: requests from other websites are refused, and there are no tokens or user accounts.

| Method and path | Body | Does |
|---|---|---|
| `GET /api/compilers` | | Lists the compilers found and whether each can be used |
| `POST /api/allow` | `{"language"}` | Records your agreement to read a compiler's folder |
| `POST /api/revoke` | `{"language"}` | Takes that agreement back |
| `POST /api/run` | `{"language", "code", "input", "id"}` | Compiles and runs a program |
| `POST /api/stop` | `{"id"}` | Stops a run |

`language` is `c`, `cpp`, `csharp` or `java`. `id` is 8 to 64 letters, digits or hyphens. A POST needs the app's own `Origin` and a JSON body of at most 1 MiB.

```json
{ "language": "c", "code": "#include <stdio.h>\nint main(void) { puts(\"hi\"); }", "input": "", "id": "example-run-1" }
```

A run answers with fields including `status` (such as `ok`, `error`, `timeout` or `stopped`), `stdout`, `stderr`, `diagnostics`, `truncated` and `durationMs`. A refused request answers with a 4xx or 5xx status and `{"message": "..."}`.

</details>

## Technology

| Area | Used |
|---|---|
| Frontend | Next.js 16.5 (static export), React 19.3, TypeScript 5.9 |
| Styling and UI | Tailwind CSS 4.3, Monaco editor 0.58, react-markdown |
| Data | IndexedDB through `idb`; Zod for validation |
| Code execution | Pyodide (Python), Web Workers (JavaScript), sql.js (SQL), `@yowasp/clang` (C and C++), .NET 10 WebAssembly with Roslyn (C#) |
| Source checks | acorn (JavaScript), node-sql-parser (SQL) |
| Launcher and sandbox | Node.js; a C# helper built by the compiler included in Windows |
| Testing | Vitest, Playwright, axe-core |
| Tooling | ESLint, esbuild, GitHub Actions |

There is no server backend, database server or authentication system. Exact versions are in [`package.json`](package.json).

## Development

```bash
npm run dev
```

starts a development server that reloads as you edit. It has no launcher, so native compilers are not available there.

| Command | Does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build into `out/` |
| `npm start` | Serves the built app through the launcher |
| `npm run lint` | Code style |
| `npm run typecheck` | Type checking. Build first |
| `npm test` | Unit and integration tests. See the notes below |
| `npm run validate:content` | Checks that solutions pass and starters and wrong answers fail |
| `npm run test:e2e` | Browser tests in Chromium, Firefox and WebKit. Build first |
| `npm run package` | Zips the built app and launcher into `dist/`. Build first; on Windows, also run `npm start` once |

Before the browser tests, install the browsers once:

```bash
npx playwright install
```

**Notes on testing**

- On Windows, two packaging tests skip until `npm start` (then stop it) has built the native helpers. The one that looks for local paths in the release also needs `npm run build`.
- Some tests skip when their compiler is not available or not named in an `SCS_*` variable. For example, the Java course check needs `SCS_JAVA_HOME` set to a JDK folder.
- `validate:content` does not cover every course. Web and C# lessons are checked by `npx playwright test web-courses`, C by `npx vitest run src/features/content/c-course.test.ts`, and Java by `java-course.test.ts`.
- The lint step currently reports warnings, not errors, for unused names in the lessons' deliberately wrong answers.

**CI** ([workflow](.github/workflows/ci.yml)) runs on pushes to `main` and on pull requests: lint and unit tests; a build, type check and browser tests in each of three browsers; and the Java course against Temurin 25. It runs on Linux, so the Windows sandbox is not covered there.

### Project structure

```
src/
  app/          pages (home, courses, paths, progress, quiz)
  components/   shared interface parts
  features/     catalog, content, editor, home, paths, progress, quiz, theme, workspace
  lib/          small shared helpers
  runner/       sandbox frame, workers, language adapters, check engine
  storage/      IndexedDB, reward rules, export and import
content/courses/  lessons, projects, challenges, cheat sheets
launcher/       local server, native compiler support, Windows sandbox
runtimes/       .NET hosts that compile and run C#
tools/          build and packaging scripts
e2e/            browser tests
public/         logo and licence notices
doc/            design documents and decisions
```

## Known limitations

- Native compilers work on Windows only. Java has no browser runner, so its lessons run only on Windows with a JDK.
- C, C++, C# and Java lessons check printed output only, so they cannot require a loop, class or pointer.
- A source check proves a construct is present, not that it did the work.
- C++ in the browser has no exceptions.
- Code in a web preview cannot read your progress, but the preview's network blocking has [documented limits](doc/RUNTIME_EVALUATION.md#limits-of-the-web-preview), including around WebRTC.
- The browser C++ toolchain adds about 124 MB to the build, and C# about 37 MB.
- Microsoft Edge has not been tested.
- Progress does not sync between devices, except by export and import.

## Roadmap

- [x] Code runners for Python, JavaScript, SQL, web pages, C, C++ and C#
- [x] Eight courses with projects, challenges and cheat sheets
- [x] Progress, achievements, export and import
- [x] Learning paths and start quiz
- [x] Sandboxed native compilers on Windows
- [x] Accessibility review and the `npm run package` script
- [ ] Settle the licence notices, then publish a packaged release

Set aside for now, to come back to if wanted:

- [ ] Source checks for C++ and C#
- [ ] Lessons on changing a web page with JavaScript
- [ ] Lessons on writing your own module

The full plan is in the [implementation roadmap](doc/IMPLEMENTATION_ROADMAP.md).

## Contributing

There is no separate contributing guide yet. Report bugs and suggest features in [GitHub Issues](https://github.com/twhdd/S.Code.S/issues). For a bug, say which lesson, browser and operating system, and what you expected.

For a change:

1. Fork the repository and branch from `main`. Existing branches use prefixes such as `feat/` and `fix/`.
2. Add or update tests with your change.
3. Run `npm run build`, then `npm run lint`, `npm run typecheck` and `npm test`.
4. Write a [conventional commit](https://www.conventionalcommits.org) message, such as `fix: ...` or `feat: ...`, and open a pull request against `main`.

For a new lesson, follow the [lesson file format](doc/API_SPECIFICATION.md#lesson-files). Give it checks at the exact boundary values and a wrong answer for each likely mistake, then run `npm run validate:content`. Adding lessons also changes counts that the browser tests expect.

## Licence and third-party software

S.Code.S is released under the [MIT Licence](LICENSE), copyright © 2026 twhdd. Third-party software keeps its own licences:

- [Third-party notices](public/licenses/third-party.txt): editor, web framework, fonts, Python, SQLite and other libraries
- [C and C++ compiler notices](public/licenses/cpp.txt): LLVM, `@yowasp/clang`, wasi-libc and musl
- [.NET notices](public/licenses/dotnet.txt): .NET runtime and Roslyn

> [!WARNING]
> **The licence notices are not settled for redistribution.** `@yowasp/clang` declares ISC in its `package.json` and Apache 2.0 in its README, and ships no licence file. The bzip2, libffi and Zstandard notice texts have not been compared with the shipped versions. Resolve these before you distribute a built copy.

## Support

S.Code.S is maintained by [twhdd](https://github.com/twhdd). Questions and bug reports go to [GitHub Issues](https://github.com/twhdd/S.Code.S/issues).

## Acknowledgements

S.Code.S is built on [Pyodide](https://pyodide.org), [sql.js](https://github.com/sql-js/sql.js), [LLVM](https://llvm.org) through [YoWASP](https://yowasp.org), [.NET](https://dotnet.microsoft.com) and [Roslyn](https://github.com/dotnet/roslyn), [Monaco](https://github.com/microsoft/monaco-editor), [Next.js](https://nextjs.org), [React](https://react.dev) and [Tailwind CSS](https://tailwindcss.com), with the Atkinson Hyperlegible Next, Bricolage Grotesque and Commit Mono fonts.
