# Implementation roadmap

Each milestone ends with passing tests and a commit. Work starts only after the design is approved.

| M | Delivers | Modules | Exit test |
|---|---|---|---|
| M1 | Workspace, Docker Compose, schema, CI, tokens, primitives | 1 | Clean checkout starts with one command |
| M2 | Runner and grading engine | 7 | Every sandbox limit has a test that tries to break it |
| M3 | Content format, validators, first Python chapter | 5 | Reference solutions pass and wrong solutions fail |
| M4 | Landing, catalogue, course page, workspace for guests | 1, 4, 5, 6 | Guest passes a lesson at three screen sizes |
| M5 | Accounts, onboarding, saved progress, guest import | 2, 8 | Progress survives a new browser session |
| M6 | XP, levels, streaks, achievements, dashboard, paths | 3, 9, 10 | Concurrent submissions award XP once |
| M7 | Projects, profiles, certificates | 11, 12, 14 | QR code opens a valid verification page |
| M8 | AI tutor | 13 | Works with it on; nothing breaks with it off |
| M9 | Remaining content | content | Validators pass for every course |
| M10 | Accessibility, security and responsive review | all | Full Playwright suite passes |

M2 comes early because it carries the most technical risk.

## Content for version 1

All lessons, examples and projects are written for Patchbay.

| Course | Lessons | Final project |
|---|---|---|
| Python foundations | 30 | Text-based inventory tool |
| JavaScript foundations | 26 | Tip and bill splitter |
| HTML and CSS | 24 | Accessible event page |
| SQL basics | 16 | Library lending report |

Paths: **Build for the web** (HTML and CSS, JavaScript), **Work with data** (Python, SQL), **Start from zero** (Python, HTML and CSS). Two challenge sets of 8 follow the Python and JavaScript courses.

Each exercise has: one new idea, starter files, two or more checks with hints, a reference solution, and at least one plausible wrong solution. The totals are targets; a course ships only when complete.

## Tests

- **Unit**: check evaluation, level and streak rules (including time zones), eligibility.
- **Integration**: API handlers against real PostgreSQL and the real runner.
- **End to end**: every flow in Phase 6 of the brief at 375, 768 and 1280 px.
- **Reference comparison**: checks that equivalent tasks are possible and layouts adapt as well. It is not a visual match, because the identity is original.

## Risks

| Risk | Response |
|---|---|
| Sandbox isolation | Built and attacked first; gVisor or a separate host advised for public use |
| Container start time against the 3 s target | Measure in M2; keep a warm pool if needed |
| Content volume | Format and validators first; ship course by course |
| Name conflict | Trademark check before launch; the name lives in one config value |
| Tutor quality depends on a local model | Stub for integration tests; judge quality with a real model in the Ollama container |
