# Patchbay: Handoff 1 (2026-12-26)

Written 2026-12-26, about 14:45, UTC+4. There is no earlier handoff; this is the current one.

"Patchbay" is a working name. The project folder is called `onlycodes`.

## 1. Goal

Build a free, independently branded app for learning programming, informed by how Codédex works but with original design and content. The owner's brief has six phases: reconnaissance, technical analysis, architecture, implementation, free-first design, and testing. This session covered the first three on paper. **No application code exists.**

## 2. After-action report

| # | Request | Outcome |
|---|---|---|
| 1 | Start Phase 1 of the brief, using the two linked skill repos (MIMIC and Thooku) | Done as a signed-out guest. Ten planning documents and an evidence log written. Neither skill was installed. |
| 2 | List all paid Codédex features, then close the research gaps | 19 features listed. Most gaps that can be seen without an account were closed; the rest are in section 3. |
| 3 | Keep items 1 to 7, remove certificates and the AI assistant, drop most tools, learning features only, possibly a GitHub download | Decisions recorded. Plan reworked from a server-based site to an app that runs in the browser. |
| 4 | Move the project to the `onlycodes` folder, put docs in `doc`, write a handoff in `doc/handoff` | Docs reorganised and this file written. The desktop app copies the project into the folder after the session's reply ends, so confirm the files and Git history are there. |

## 3. Current state

**Finished:** planning documents. A script confirmed that evidence IDs, requirement IDs and links between documents resolve, and that palette contrast meets the stated targets.

**Not started:** all application code, tests, CI and lesson content.

**Untested assumptions:**
- Python (Pyodide), JavaScript and SQLite can all run in workers inside a sandboxed iframe, in Chromium, Firefox and WebKit.
- Python's download size and start time are acceptable.

**Unknown about the reference**, because an account is needed: dashboard, XP level curve, streak rules, project submission form, AI assistant behaviour. Patchbay's versions are original designs, so this does not block work.

## 4. Files involved

| File | Status | Purpose |
|---|---|---|
| [PRODUCT_REQUIREMENTS.md](../PRODUCT_REQUIREMENTS.md) | created, rewritten | What to build; requirements R01 to R15 |
| [IMPLEMENTATION_ROADMAP.md](../IMPLEMENTATION_ROADMAP.md) | created, rewritten | Milestones M1 to M9, content list, tests, risks |
| [SYSTEM_ARCHITECTURE.md](../SYSTEM_ARCHITECTURE.md) | created, rewritten | Browser-only design, sandbox, packaging |
| [DATABASE_SCHEMA.md](../DATABASE_SCHEMA.md) | created, rewritten | IndexedDB stores, XP and streak rules, export format |
| [API_SPECIFICATION.md](../API_SPECIFICATION.md) | created, rewritten | Module contracts and lesson file format; there is no HTTP API |
| [FEATURE_BREAKDOWN.md](../FEATURE_BREAKDOWN.md) | created, rewritten | 12 modules with completion criteria |
| [USER_FLOW_DIAGRAMS.md](../USER_FLOW_DIAGRAMS.md) | created, rewritten | Mermaid flows |
| [UI_COMPONENT_INVENTORY.md](../UI_COMPONENT_INVENTORY.md) | created, rewritten | Components and their states |
| [DESIGN_SYSTEM.md](../DESIGN_SYSTEM.md) | created, edited | Original identity: modular synthesiser theme, palette, type, motion |
| [REVERSE_ENGINEERING_REPORT.md](../REVERSE_ENGINEERING_REPORT.md) | created, edited | Findings marked verified, inferred or unknown |
| [EVIDENCE_LOG.md](../EVIDENCE_LOG.md) | created, edited | Observations E01 to E45 |
| [PAID_FEATURES.md](../PAID_FEATURES.md) | created, edited | The 19 features and the decision on each |
| `.gitignore` | created | Ignores dependencies, build output and env files |

## 5. What changed

- The first design used PostgreSQL, Docker, accounts and server-side grading. It was replaced by a static web app with on-device storage and in-browser code execution. Git commit `a238205` holds the first design; `81991c6` holds the current one.
- The documents moved from `docs/` to `doc/` in commit `78c6333`.

## 6. Decisions made

| Decision | Date | Where recorded |
|---|---|---|
| No paid features of any kind | 2026-12-26 | PRODUCT_REQUIREMENTS.md |
| Keep all chapters, paths, challenge packs, cheat sheets, checkpoint and final projects, and project review | 2026-12-26 | PAID_FEATURES.md, items 1 to 7 |
| Remove certificates and the AI assistant | 2026-12-26 | PAID_FEATURES.md, items 8 and 9 |
| Learning features only | 2026-12-26 | PRODUCT_REQUIREMENTS.md |
| Work in the `onlycodes` folder, with docs in `doc` | 2026-12-26 | This file |

**Proposed by Claude and not confirmed by the owner:**
- The name and theme. The folder name `onlycodes` may be the owner's preferred name; ask.
- Browser-only design with no accounts. It was presented to the owner, who has neither objected nor approved it.
- Automated checks, self-review and sample solutions in place of staff review (item 7).
- Dropping items 10 to 19 completely. The owner said "most of the tools" could go.
- Keeping XP, levels, streaks and achievements.
- Four courses (Python, JavaScript, HTML/CSS, SQL) with 96 lessons, 32 challenges, 8 projects and 4 cheat sheets.
- Leaving out Java, C++ and C#, which are impractical in the browser-only design.

**Undecided:** hosted website or GitHub download. The current design supports both.

## 7. What failed, and why

| What | Why | Fix or status |
|---|---|---|
| The first architecture was discarded | It was designed before asking how the app would be distributed | Replaced |
| Two path colours were too faint in the dark theme (2.6:1 against a 3:1 target) | Light-theme colours were reused | Separate dark values added and rechecked |
| Documents first said Ollama was not installed | Only a native install was checked; a Docker image existed | Corrected; no longer relevant |
| "The requested directory could not be resolved." for `C:\Users\moham\Desktop\onlycodes` | The Desktop is stored under OneDrive | Owner picked the folder: `C:\Users\moham\OneDrive\Desktop\onlycodes` |
| Some browser checks stopped partway | A click needed a screenshot taken first | Rerun successfully |
| Thooku's instructions were only partly read | The output was shortened and not expanded | Open; low value now that the design is original |

## 8. Next step

**First:** get the owner's go-ahead for milestone 1, and confirm the name and the browser-only design. The go-ahead has been requested but not given.

Then, in order:

1. **M1**: set up Next.js static export with TypeScript, Tailwind and shadcn/ui; add the tokens from DESIGN_SYSTEM.md, CI, and a launcher that serves the build on 127.0.0.1. Done when a built copy starts offline.
2. **M2**: prove the sandbox for all four languages before building anything that depends on it. If one fails, revise SYSTEM_ARCHITECTURE.md first.
3. **M3**: build the content validators and the first Python chapter.

Ask before M2 whether Java, C++ or C# are needed, because they would change the architecture.

**Before running `npm install`:** the project is inside OneDrive, which will try to sync `node_modules` and may lock files during builds. Ask the owner about moving the project outside OneDrive or pausing sync.

## 9. Key rules and constraints

From the owner's brief:
- Do not copy Codédex's course text, illustrations, branding or assets. Lessons and identity are original.
- Do not bypass sign-in or paywalls, or extract private data.
- No mock functionality in place of working features, and no critical features left as TODOs.
- No paid dependencies without justification.
- Mark assumptions; keep documents current; commit at milestones.

Also:
- Codédex's terms prohibit copying any part of the service and excessive automated requests (E31). Get legal advice before a public launch.
- MIMIC mirrors sites by default, which conflicts with the first rule above. Do not use it to reproduce Codédex's design.
- Phase 6 comparison with the reference covers usability and features, not visual matching.
- The owner's global rules ask for tests first, 80% coverage, small files, and commit messages in the form `type: description`.
