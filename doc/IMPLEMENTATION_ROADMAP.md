# Implementation roadmap

Each milestone ends with passing tests and a commit.

Status: M1 to M7 are complete, apart from M2b. M2b and the rest of M8 are next. Of M2b, C++ runs in the browser ([design](specs/2026-12-27-cpp-runner-design.md)); C# and Java do not yet. JavaScript has all 43 lessons in nine chapters, two projects, eight challenges and a cheat sheet ([design](specs/2026-12-27-javascript-course-design.md)). Python has 51 lessons in ten chapters, two projects, eight challenges and a cheat sheet (M7 designs: [quiz scorer](specs/2026-12-27-quiz-scorer-design.md), [cheat sheet](specs/2026-12-27-cheat-sheet-design.md), [challenges](specs/2026-12-27-challenge-pack-design.md)), C++ has all 36 lessons in seven chapters, two projects, eight challenges and a cheat sheet ([design](specs/2026-12-27-cpp-course-design.md)). The later chapters fill topic gaps ([design](specs/2026-12-27-topic-coverage-design.md)), and is the one course the Compiled languages path can open. Its lessons check printed output only; a check that requires a loop, function, reference or pointer is left for later. Paths are a plain list; the cable diagram in the design documents is not built. Known limit: if saving fails in one tab while another tab saves newer code for the same lesson, the retry can overwrite it. Deferred from the M4 workspace: previous-lesson link, lesson drawer, resizable panes, file tabs, result table and page preview. The workspace runs Python, JavaScript and C++; SQL and web lessons need the last three of those and their language support first. M2a's exit test, which probes from inside workers, passes; one gap remains outside it, [WebRTC in the web preview](RUNTIME_EVALUATION.md#limits-of-the-web-preview).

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

## Content for version 1

All lessons, examples and projects are written for S.Code.S.

| Course | Lessons | Checkpoint project | Final project |
|---|---|---|---|
| Python foundations | 51 | Quiz scorer | Inventory tool |
| JavaScript foundations | 43 | Unit converter | Bill splitter |
| HTML and CSS | 24 | Recipe page | Accessible event page |
| SQL basics | 16 | Shop sales questions | Library lending report |
| C# foundations | 28 | Temperature log | Habit tracker |
| Java foundations | 28 | Ticket pricing | Parcel sorter |
| C++ foundations | 36 | Grade calculator | Maze walker |

Each course also gets a challenge pack of 8 and a cheat sheet. Totals: 226 lessons, 56 challenges, 14 projects, 7 cheat sheets. A course ships only when complete. The first four are written first, so the app can be released before the last three are done.

Paths: **Build for the web** (HTML and CSS, JavaScript), **Work with data** (Python, SQL), **Start from zero** (Python, HTML and CSS), **Compiled languages** (C#, Java, C++).

## Tests

- **Unit**: checks, level and streak rules, import validation and merging.
- **Browser**: runner and storage in Chromium, Firefox and WebKit.
- **End to end**: course navigation, lesson completion, correct and incorrect submissions, persistence, XP, achievements, projects, and layouts at 375, 768 and 1280 px.
- **Reference comparison**: checks that equivalent learning tasks are possible and layouts adapt as well. It is not a visual match, because the identity is original.

Registration, login and certificate tests from the brief no longer apply.

## Risks

| Risk | Response |
|---|---|
| Runtimes inside a sandboxed iframe | C++ and C# prototypes pass in all three engines; the rest are proved in M2a and M2b |
| Java compiler licence is unclear | Settle with the author before any release that includes it |
| C++ compiler repository is archived | Pin the version; `browsercc` is the fallback |
| C# needs our own .NET build | Prove keyboard input and the full library first in M2b |
| Download grows by about 170 MB | Load per language; consider optional language packs in M9 |
| Python download size and start time | Measure in M2a; load only when a Python lesson opens |
| Learners losing progress by clearing data | Persistent storage request, export prompts |
| Content volume | Format and validators first; ship course by course |
| Name conflict | Trademark check before launch; the name lives in one config value |
