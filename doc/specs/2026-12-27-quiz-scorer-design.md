# Design: Quiz scorer project

Date: 2026-12-27. Status: approved by the owner on 2026-12-27, with storage option A.

## Why

Python has its 30 lessons but nothing that asks a learner to combine them without step-by-step help.
The quiz scorer is the first project. It also sets up what the later inventory tool needs.

This is the first of three parts of milestone M7. The challenge pack and cheat sheet are designed
separately.

## Goals

- A learner can open the project, build it, pass its checks, review it and compare it with a sample.
- It pays 40 XP, once.
- Each project says whether it is a checkpoint (40 XP) or final (80 XP), so the inventory tool, a final
  project, later needs content only.

## Not in this version

- Challenges, cheat sheet, inventory tool.
- Several files, or web and SQL projects.
- "Resume" on the home page pointing at a project. It is found from the course page.
- Required projects. "Full module" still means every lesson.

## What the learner does

1. The course page has a "Projects" section after the last chapter, with "Quiz scorer" and whether it is done.
2. The project screen is the lesson screen: brief, editor, Run, Stop, Submit, hints, saving, reset.
3. When every check passes, a self-review list appears below the results.
   Editing the code hides the list until they submit again, so only checked code can be finished.
4. They tick every item and press **Finish project**.
5. Their code and the sample solution are shown side by side (stacked on a phone). The project is now
   done, XP is paid, and the comparison is shown again on later visits.

Leaving before pressing Finish keeps the code but not the pass: they submit again. If the browser
cannot save, Finish still shows the comparison and says the project could not be recorded.

## The brief

Write three functions. The quiz has at least one question, and both lists are the same length.
Answers match only if the text is exactly the same.

| Function | Returns | Example |
|---|---|---|
| `count_correct(answers, key)` | how many answers match the key, position by position | `(["a","b"], ["a","c"])` gives `1` |
| `percent(correct, total)` | the whole percentage, rounded down with `int()` | `(2, 3)` gives `66` |
| `result_line(answers, key)` | `"<correct>/<total> Passed"` when the percentage is 50 or more, otherwise `"<correct>/<total> Failed"` | `"3/4 Passed"` |

The lessons have not yet shown walking two lists by position, or `int()` on a decimal. The brief shows
both in a small example about something else.

The sample solution multiplies before dividing, `int(correct * 100 / total)`. Check values are chosen so
that dividing first gives the same answer, so a reasonable solution is not failed for a rounding quirk.

Checks cover none correct, all correct, exactly 50 percent, just under 50, and a percentage that needs
rounding down. Each likely mistake gets a wrong answer that the checks must catch.

Self-review list:

- The names in my code say what they hold.
- `result_line` uses my other two functions instead of repeating their work.
- I tried it on a quiz of my own.

## Approaches: how a project is told apart from a lesson

| Approach | Trade-off |
|---|---|
| A. **Record it as `<course>/projects/<name>`** (picked) | No new field in saved data. The counters read the name. |
| B. Add a `kind` field to each saved record | Explicit, but changes saved data and every place that writes it. |
| C. Keep projects in a separate store | Clean separation, but needs a database upgrade, and export, import, merge and reset all grow. |

A is my call, not yet confirmed by the owner. It does the job with the least change.

## Rules

- **Counting:** project records do not count toward lessons passed, path progress, or the
  "First signal", "Patched in", "Kept at it" and "Full module" achievements. The "Imported N lessons"
  message leaves them out too.
- **Activity:** finishing a project counts toward the day, week and streak. A passing Submit alone
  does not. A failing Submit is recorded as an attempt, as for lessons.
- **XP:** 40, keyed `project:<course>/projects/<name>`. Reset keeps it and it is not paid again.
  The progress page's XP explanation mentions it.
- **Saved data:** existing progress and version 1 export files still load. New exports are version 2,
  so an older copy says "from a newer version" instead of counting a project as a lesson.

## Changes from earlier documents

`USER_FLOW_DIAGRAMS.md` puts the checkpoint project between early and later chapters. This one goes
after the last chapter, because it needs lists, which that chapter teaches.

`DATABASE_SCHEMA.md` says a `selfReview` field is added for projects. It is not: finishing needs every
box ticked, so "completed" already says it. That document is updated with the build.

## Constraints

- Static site, no outside requests, learner code never reaches saved progress.
- The sample solution has to be sent with the page. Someone who inspects the page can read it before
  passing. Lesson solutions are still never sent.
- Tests are written first. Content validation covers projects: the solution passes, the starter and
  each wrong answer fail.

## Left to the builder

- A project lives in `content/courses/<course>/projects/<name>/`, shaped like a lesson, plus the
  self-review list. The course loader must not treat `projects` as a chapter.
- Its address is `/courses/<course>/projects/<name>/`.
- Wording of the brief, hints and sample solution.
