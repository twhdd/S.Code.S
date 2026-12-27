# C++ Foundations Course Implementation Plan

> Executed with superpowers:executing-plans, in the main session with no subagents (owner's choice).

**Goal:** the C++ course ships: 26 lessons, 2 projects, 8 challenges and a cheat sheet.

**Architecture:** content only, in `content/courses/cpp-foundations/`, in the shape the loader already
reads. The one code change is that the content validator learns to run C++.

**Spec:** [2026-12-27-cpp-course-design.md](../specs/2026-12-27-cpp-course-design.md). It holds the
lesson list, project formats and challenge topics.

## Global Constraints

- C++20, `-O0`, `-fno-exceptions`. No `try`/`catch`, `std::format`, or reliance on a crash.
- `std::` qualified names, no `using namespace std`, 4-space indent, `#include` lines always shown.
- `output` checks only. From lesson 5 on, at least two checks with different `stdin`.
- Wrong answers compile and finish. Folder name starts with the check id that catches it: `id--why`.
- Tasks ask for the result only, with no prompts. Examples differ from the task. All text is original.
- Slugs are unique across lessons, projects and challenges.
- Work on `main`, commit after each task, stage by path, do not push.

## Review Focus

1. Input with no trailing newline, as a check sends it: every solution still reads all of it.
2. Several words on one line or one per line: `std::cin >>` solutions accept both.
3. A name with spaces in `read-a-line` is printed whole (a check uses a three-word name).
4. Grade boundaries 90, 80, 70, 60 and one below: checks sit on 90 and 59.
5. Maze walker: moves left over after the exit are ignored, and off-maze moves are bumps, not crashes.

## Lesson folder

```
<chapter>/<NN-slug>/
  lesson.md              front matter: slug, title, minutes
  checks.json            [{ "id", "type": "output", "stdin", "expected", "message", "hint" }]
  starter/main.cpp       compiles, and fails at least one check
  solution/main.cpp
  wrong/<id>--<why>/main.cpp
```

`chapter.json` is `{"title": ...}`, `course.json` is `{"title": "C++ foundations", "language": "cpp"}`.
Projects also have `kind` in the front matter and `review.json` (list of strings).

---

### Task 1: The validator runs C++, proved on lesson 1

**Files:** modify `src/features/content/courses.test.ts`; create `course.json`,
`01-first-programs/chapter.json`, `01-first-programs/01-print-a-message/`.

- [ ] Create lesson 1. Run `npm run validate:content`. Expected: FAIL, "cannot run cpp yet".
- [ ] In `courses.test.ts`, build the C++ adapter once, only when a C++ job arrives, with
  `createCpp(runLLVM, await buildHeaders(runLLVM))` as `cpp.test.ts` does. Give each course test
  600 s.
- [ ] Run again. Expected: PASS. Note the duration.
- [ ] Commit `test: validate C++ courses`.

### Tasks 2 to 6: Chapters 1 to 5

One task and one commit per chapter (`feat: add the C++ <chapter> lessons`); folders, order and topics
are the spec's lesson table. Chapter titles: First programs, Decisions, Loops, Functions,
Collections and memory.

- [ ] Write each lesson's `lesson.md`, `checks.json`, starter, solution and wrong answers.
- [ ] `npm run validate:content`. Expected: PASS, no problems listed.
- [ ] Commit.

### Task 7: Projects

**Files:** `projects/grade-calculator/` (`kind: checkpoint`), `projects/maze-walker/` (`kind: final`).
Formats are the spec's. Grade checks include averages 90 and 59. Maze checks include a 1 by 1 maze,
an off-maze bump, moves after the exit, and a walk that stays inside.

- [ ] Write both with `review.json`; validate; commit.

### Task 8: Challenges and cheat sheet

**Files:** `challenges/01-receipt-line` to `08-biggest-number` (spec order), `cheatsheet.md` in the
shape of `javascript-foundations/cheatsheet.md`.

- [ ] Write; validate; commit.

### Task 9: App text, browser test, roadmap

**Files:** `src/app/page.tsx`, `e2e/cpp.spec.ts` (new), `e2e/paths.spec.ts`,
`doc/IMPLEMENTATION_ROADMAP.md`.

- [ ] `e2e/cpp.spec.ts`, after `e2e/javascript.spec.ts`: lesson 1 shows `data-mode-id="cpp"`, runs and
  passes; the receipt-line challenge passes; a cheat sheet search for `push_back` leaves one section.
- [ ] Update the home page sentence, any path test that assumes "Compiled languages" cannot start,
  and the roadmap status.
- [ ] `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, `npx playwright test`.
  Expected: all pass, lint with 0 errors.
- [ ] Commit `feat: open the C++ course`.
