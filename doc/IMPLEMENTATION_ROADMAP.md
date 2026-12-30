# Implementation roadmap

Each milestone ends with passing tests and a commit.

## Status

M1 to M7 are complete. Of M2b, C++ ([design](specs/2026-12-27-cpp-runner-design.md)) and C# ([design](specs/2026-12-28-csharp-java-runners.md)) run in the browser. Java has no browser runner: it runs only with a JDK on the PC, through the launcher. On Windows, native compilers (C, C++, C# and Java) run through the launcher, with the sandbox and the release package; the [architecture doc](SYSTEM_ARCHITECTURE.md#native-compilers-windows) says what is verified and what is not. M8: all eight courses are written (see the table). Of M9, the accessibility review is done and `npm run package` builds the zip; do not distribute it until the [C++ compiler's licence](RUNTIME_EVALUATION.md#result) is settled.

Eight courses are written. Each has two projects, eight challenges and a cheat sheet.

| Course | Lessons | Chapters | Design |
|---|---|---|---|
| Python | 53 | 10 | M7: [quiz scorer](specs/2026-12-27-quiz-scorer-design.md), [cheat sheet](specs/2026-12-27-cheat-sheet-design.md), [challenges](specs/2026-12-27-challenge-pack-design.md) |
| JavaScript | 45 | 9 | [JavaScript course](specs/2026-12-27-javascript-course-design.md) |
| C | 36 | 7 | Approved 2026-12-30; the design is in `docs/superpowers/specs/`, not tracked |
| C++ | 36 | 7 | [C++ course](specs/2026-12-27-cpp-course-design.md) |
| C# | 28 | 7 | [C# and Java courses](specs/2026-12-28-csharp-java-courses-design.md) |
| Java | 28 | 7 | [C# and Java courses](specs/2026-12-28-csharp-java-courses-design.md) |
| SQL | 16 | 6 | [SQL course](specs/2026-12-27-sql-course-design.md) |
| HTML and CSS | 24 | 6 | [HTML and CSS course](specs/2026-12-28-html-css-course-design.md) |

The later chapters of Python, JavaScript and C++ fill topic gaps ([design](specs/2026-12-27-topic-coverage-design.md)). The Compiled languages path opens C#, C and C++. Their lessons check printed output only; a check that requires a loop, function, reference or pointer is left for later.

The workspace runs Python, JavaScript, C, C#, C++ and SQL in the browser, and Java with a JDK on the PC; SQL results show as tables, and a SQL lesson can show the tables its setup creates. Web lessons have a tab for each file and a page preview. Also deferred: previous-lesson link, lesson drawer and resizable panes. Paths are a plain list; the cable diagram in the design documents is not built.

M2a's exit test, which probes from inside workers, passes; one gap remains outside it, [WebRTC in the web preview](RUNTIME_EVALUATION.md#limits-of-the-web-preview).

## Milestones

| M | Delivers | Exit test |
|---|---|---|
| M1 | Project setup, CI, tokens, primitives, local launcher | A built copy starts from the launcher, offline |
| M2a | Sandbox and its headers, check engine, Python, JavaScript, SQL, web | In three browsers: endless loops stop; learner code, tested from inside its worker, cannot reach storage or the network, even when the server sends no policy header |
| M2b | C++, C#, Java | The M2a tests, plus keyboard input and compile errors with line numbers, for each language |
| M3 | Content format, validators, first Python chapter | Reference solutions pass and wrong solutions fail |
| M4 | Catalogue, course page, lesson workspace | A lesson is passed at three screen sizes |
| M5 | Storage, XP, levels, streak, achievements, export and import | Export and import round-trip; rewards never double |
| M6 | Home, start quiz, paths | A new user reaches a suggested lesson |
| M7 | Projects, challenge packs, cheat sheets | One of each works end to end |
| M8 | Remaining content, course by course | Validators pass for every course |
| M9 | Accessibility and responsive review, release package | Full Playwright suite passes on the packaged build |

M2a and M2b come early because they carry the most technical risk. If a runtime cannot work inside the sandbox, the architecture changes before anything depends on it. M3 can start after M2a. A language that fails M2b is held back without delaying the others.

## Next: native compilers

Built: sandbox helper, `/api`, C++ (GCC), C# (the PC's .NET), Java (the PC's JDK, verified in the sandbox with Temurin 25), and the release package. The Java course is published in `content/courses/java-foundations/` (queue row 1). The C course is published in `content/courses/c-foundations/`. Built 2026-12-30: C, with the PC's GCC in the sandbox and the browser's clang when GCC is missing or not agreed (queue row 8; its design is `docs/superpowers/specs/2026-12-29-c-runner-design.md`, not tracked). Held for the owner: the llvm-mingw download, push and merge. Open after this: the per-user JDK decision; the `g++ --version` check outside the sandbox, which C now also runs for `gcc.exe`.

## Content for version 1

All lessons, examples and projects are written for S.Code.S.

| Course | Lessons | Checkpoint project | Final project |
|---|---|---|---|
| Python foundations | 53 | Quiz scorer | Inventory tool |
| JavaScript foundations | 45 | Unit converter | Bill splitter |
| HTML and CSS | 24 | Recipe page | Accessible event page |
| SQL basics | 16 | Shop sales questions | Library lending report |
| C# foundations | 28 | Temperature log | Habit tracker |
| Java foundations | 28 | Ticket pricing | Parcel sorter |
| C foundations | 36 | Pixel canvas | Contact book |
| C++ foundations | 36 | Grade calculator | Maze walker |

Each course also gets a challenge pack of 8 and a cheat sheet. Totals: 266 lessons, 64 challenges, 16 projects, 8 cheat sheets. A course ships only when complete. Python, JavaScript, C, C#, C++, SQL, HTML and CSS, and Java are written. Java runs only with a JDK on the PC; without one its lessons show what is needed and cannot be run ([design](specs/2026-12-28-csharp-java-courses-design.md), [runners](specs/2026-12-28-csharp-java-runners.md)).

Paths: **Build for the web** (HTML and CSS, JavaScript), **Work with data** (Python, SQL), **Start from zero** (Python, HTML and CSS), **Compiled languages** (C#, Java, C, C++).

## Tests

- **Unit**: checks, level and streak rules, import validation and merging.
- **Browser**: runner and storage in Chromium, Firefox and WebKit.
- **End to end**: course navigation, lesson completion, correct and incorrect submissions, persistence, XP, achievements, projects, and layouts at 375, 768 and 1280 px.
- **Reference comparison**: checks that equivalent learning tasks are possible and layouts adapt as well. It is not a visual match, because the identity is original.

Registration, login and certificate tests from the brief no longer apply.

## Risks

| Risk | Response |
|---|---|
| Runtimes inside a sandboxed iframe | Python, JavaScript, SQL, web, C++ and C# run in all three engines. Java is proved in M2b |
| Java licence | Nothing to settle for the zip: it ships no JDK, and a learner's own JDK runs the code |
| C++ compiler repository is archived | Pin the version; `browsercc` is the fallback |
| C# needs our own .NET build | Done: `runtimes/csharp`, built with the .NET 10 SDK. Learner code compiles against a short list of libraries |
| Download grows by about 170 MB | Load per language; consider optional language packs in M9 |
| Python download size and start time | Measured in [M2a](RUNTIME_EVALUATION.md#m2a-results); loads on the first Python run |
| Learners losing progress by clearing data | Persistent storage request, export prompts |
| Content volume | Format and validators first; ship course by course |
| Name conflict | Trademark check before launch; the name lives in one config value |
