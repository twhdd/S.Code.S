# Patchbay: Handoff 2 (2026-12-26)

Written 2026-12-26, 16:21, UTC+4. This is the current handoff and stands alone. Previous: [handoff1.md](handoff1.md).

"Patchbay" is a working name. The project folder is `onlycodes`.

## 1. Goal

Build a free, independently branded app for learning programming, informed by how Codédex works but with original design and content. It must work as a download from GitHub or as a static website. The session covered research, planning, milestone 1 (the app foundation), and a redesign to support Java, C++ and C#.

## 2. After-action report

| # | Request | Outcome |
|---|---|---|
| 1 | Study Codédex as a guest and plan an original platform | Done. Evidence log and planning documents written. |
| 2 | List the paid Codédex features and close research gaps | 19 listed. Gaps that need an account remain open. |
| 3 | Keep features 1 to 7, drop certificates and the AI assistant, learning features only | Plan rebuilt around a browser-only app. |
| 4 | Move the project to `onlycodes`, docs in `doc`, handoff in `doc/handoff` | Done. |
| 5 | "Start in this folder": begin project setup | Milestone 1 built, tested and committed. |
| 6 | "I need more languages": rework the design for Java, C++ or C# before building the runner | Design reworked and committed. C++ and C# prototypes passed in the sandbox; Java was only tried on its author's website. |
| 7 | Write a handoff | This file. |

## 3. Current state

Branch `feat/m1-foundation`, last code and design commit `6ef0b87`. `main` holds only the planning documents. There is no Git remote, and nothing has been pushed.

**Works:**
- Home page in light and dark themes, with an eight-pad demo and seven planned-course cards.
- Launcher: serves the built app on `127.0.0.1:4173` and stops with an explanation if the port is busy.
- At `6ef0b87`: build, lint and type check pass, with 21 unit tests and 30 browser tests (10 each in Chromium, Firefox and WebKit).

**Unfinished:**
- No code runner, lessons, storage or course pages. The course cards do not open.
- The pad demo works out its result in TypeScript. It does not run Python.

**Untested:**
- CI has never run on GitHub.
- No run with networking switched off. Tests only show that the page makes no outside requests.
- The launcher's message when the app has not been built.
- Test coverage has not been measured, and no separate code review was done.
- Python, JavaScript, SQL and HTML preview inside the sandbox.
- Java from our launcher or in the sandbox, and Java keyboard input (`System.in`).
- An untrimmed C# build.
- C++ and Java programs running in a separate worker from their compiler. The C++ prototype used one worker.
- Whether code inside a *worker* is blocked from storage and the network. Only the sandbox page was probed.

**Unknown about Codédex**, because an account is needed: dashboard, XP curve, streak rules, project submission form, AI assistant. This does not block work.

## 4. Files involved

| File | Status | Purpose |
|---|---|---|
| [RUNTIME_EVALUATION.md](../RUNTIME_EVALUATION.md) | created | Test results, sandbox needs and decisions for Java, C++ and C# |
| [SYSTEM_ARCHITECTURE.md](../SYSTEM_ARCHITECTURE.md) | edited | Browser-only design, sandbox, packaging |
| [API_SPECIFICATION.md](../API_SPECIFICATION.md) | edited | Runner contract, language adapters, check types, lesson files |
| [IMPLEMENTATION_ROADMAP.md](../IMPLEMENTATION_ROADMAP.md) | edited | Milestones with exit tests, content list, risks |
| [PRODUCT_REQUIREMENTS.md](../PRODUCT_REQUIREMENTS.md), [FEATURE_BREAKDOWN.md](../FEATURE_BREAKDOWN.md) | edited | Requirements R01 to R16; modules and when each is done |
| [DATABASE_SCHEMA.md](../DATABASE_SCHEMA.md), [UI_COMPONENT_INVENTORY.md](../UI_COMPONENT_INVENTORY.md) | edited | Storage; components and states |
| [DESIGN_SYSTEM.md](../DESIGN_SYSTEM.md), [USER_FLOW_DIAGRAMS.md](../USER_FLOW_DIAGRAMS.md) | unchanged since handoff 1 | Visual identity; flows |
| [EVIDENCE_LOG.md](../EVIDENCE_LOG.md), [REVERSE_ENGINEERING_REPORT.md](../REVERSE_ENGINEERING_REPORT.md), [PAID_FEATURES.md](../PAID_FEATURES.md) | unchanged since handoff 1 | Research record |
| [README.md](../../README.md) | created | How to run and work on the app |
| [launcher/](../../launcher/) | created | `server.mjs` (file server and security headers), `start.mjs`, tests |
| [src/](../../src/) | created | App pages, components, theme, course outlines |
| [e2e/home.spec.ts](../../e2e/home.spec.ts) | created | Browser tests, including accessibility checks |
| [ci.yml](../../.github/workflows/ci.yml) and root config files | created | CI, build, lint and test setup |

**Prototype scripts** are outside the repository, in `C:\Users\moham\AppData\Local\Temp\claude\s\179808076861\scratchpad`. A cleanup may delete them. The useful ones are `sandbox.mjs` (the sandbox test), `launcher2/launcher/server.mjs` (a launcher copy with the needed headers), and `runner.html` in `cpp/node_modules` and `ws/node_modules`. Their findings are in RUNTIME_EVALUATION.md.

## 5. What changed

- `0e2a4ec`: app foundation, design system and launcher.
- `06fbcc4`: design for Java, C++ and C#. Milestone 2 became 2a (sandbox, Python, JavaScript, SQL, web) and 2b (C++, C#, Java). The content plan grew from 96 to 178 lessons.
- `6ef0b87`: clearer C# restart cost, hosting policy and home page wording.

## 6. Decisions made

| Decision | Date | Where recorded |
|---|---|---|
| No paid features of any kind | 2026-12-26 | PRODUCT_REQUIREMENTS.md |
| Keep paid-list items 1 to 7; remove certificates and the AI assistant | 2026-12-26 | PAID_FEATURES.md |
| Learning features only | 2026-12-26 | PRODUCT_REQUIREMENTS.md |
| Work in `onlycodes`, with docs in `doc` | 2026-12-26 | handoff1.md |
| Add more languages, and rework the design before building the runner | 2026-12-26 | RUNTIME_EVALUATION.md |

**Chosen by Claude and not confirmed by the owner:**
- The name and synthesiser theme. The owner may prefer "OnlyCodes".
- Browser-only design with no accounts.
- Supporting all three of Java, C++ and C#. The owner wrote "Java, C++ or C#".
- The compiler choices in RUNTIME_EVALUATION.md, and accepting about 170 MB of extra download.
- Lesson counts, project ideas, and writing the first four courses before the other three.
- XP, levels, streaks and achievements, and dropping paid-list items 10 to 19 completely.

**Undecided:** hosted website or GitHub download. The design supports both.

## 7. What failed, and why

| What | Why | Fix or status |
|---|---|---|
| Claude said all three languages worked under the security policy | Java had only run on teavm.org, and nothing had run in the sandbox | Corrected; C++ and C# were then tested in the sandbox |
| Claude said the launcher sent the wrong type for `.mjs` files | A guess from an error message. The cause was .NET data files being imported as scripts. | Corrected; the launcher needed no change |
| `clang++: error: unable to execute command: WASI does not support spawning subprocesses` | The compiler cannot start its own linker | Compile and link in two steps |
| `wasm-ld: error: main.o: undefined symbol: __cxa_throw` | The C++ package has no exception support | Compile with `-fno-exceptions` |
| `Refused to create a WebAssembly object because 'unsafe-eval' or 'wasm-unsafe-eval' is not an allowed source of script` (WebKit) | The launcher's policy does not allow WebAssembly | To fix in M2a |
| Sandbox workers could not load files in Chromium and WebKit | `'self'` does not match inside the sandbox | Name the app's address in the policy; to fix in M2a |
| Chromium gave no useful error for module workers in the sandbox | It does not start them there | Use classic workers with `import()` |
| First endless-loop test proved nothing for C++ | It read an old "running" message | Test corrected and rerun |
| `csharp-wasm-runner` | Fails on modern C# and reports success on failed compiles | Rejected |
| Page too wide on phones; pad labels failed the accessibility check | A wide code box; label and visible text differed | Fixed in M1 |
| `BLOCKED: Shell analysis work budget exceeded` | One shell command was too long for a safety hook | Use the file tools and shorter commands |

## 8. Next step

**First:** get the owner's go-ahead for milestone 2a. It has been asked for but not answered.

Then start M2a, tests first:

1. In `launcher/server.test.mjs`, add failing tests for the headers under "What the sandbox needs" in RUNTIME_EVALUATION.md, then change `launcher/server.mjs`. Allow cross-origin reads for runtime files only.
2. Create `src/runner/` with a sandbox page that also carries its policy in a `<meta>` tag, because GitHub Pages cannot send custom headers.
3. Prove JavaScript first, then Python (`pyodide`), SQL (`@sqlite.org/sqlite-wasm`) and HTML preview. Meet the M2a exit test in IMPLEMENTATION_ROADMAP.md, probing storage and the network from inside the worker.
4. Build the check engine from API_SPECIFICATION.md.

Other open items, in order:

1. **M2b needs the .NET SDK on this computer.** Only runtimes are installed. Ask the owner before installing it.
2. **Java licence.** `teavm-javac` has no licence file and includes OpenJDK's compiler. Settle this before any release that includes Java.
3. **OneDrive.** The project is inside a synced folder, and the owner took on pausing sync. Moving it out of OneDrive is the better long-term fix.
4. Confirm the name, and check it for trademark conflicts before launch.
5. Create a GitHub repository when the owner wants one, so that CI can run.

To run the app: `npm ci`, `npm run build`, `npm start`, then open http://127.0.0.1:4173/.

## 9. Key rules and constraints

From the owner's brief:
- Do not copy Codédex's course text, illustrations, branding or assets. Lessons and identity are original.
- Do not bypass sign-in or paywalls, or extract private data.
- No mock functionality in place of working features, and no critical features left as TODOs.
- No paid dependencies without justification.
- Mark assumptions, keep documents current, and commit at milestones.

Also:
- Learner code must never reach saved progress. Never add `allow-same-origin` to the sandbox.
- The launcher must not change port by itself. Browsers tie saved progress to the address, so another port shows an empty app.
- No outside requests at run time. Bundle every runtime and font.
- Codédex's terms prohibit copying any part of the service and excessive automated requests (E31). Get legal advice before a public launch.
- MIMIC mirrors sites by default. Do not use it to reproduce Codédex's design.
- The owner's global rules ask for tests first, 80% coverage, small files, and commit messages in the form `type: description`.
- Leave `main` alone until the owner decides to merge.
