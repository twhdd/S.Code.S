# Design: the first JavaScript lessons (M8, first slice)

Date: 2026-12-27. Status: built under the owner's autonomous brief; choices below are not yet confirmed.

## Why JavaScript first

Its runner already exists and is tested (M2a). SQL and web lessons need a result table or a page
preview in the workspace; C#, Java and C++ need M2b.

## What

One chapter of six lessons in `content/courses/javascript-foundations/`: printing, variables,
arithmetic, template literals, input and `if`.

## Changes to the app

- The course's language decides the file name (`main.js` or `main.py`), the editor's colouring and
  indent, and the wording while code runs.
- The content validator runs JavaScript with the app's own adapter.
- The home page says what is written.

## Left out

Chapters after functions (loops and functions came next, below); projects, challenges and a cheat sheet for JavaScript.

## Chapter 2: loops

Choices not yet confirmed by the owner. Six lessons in `02-loops/`: `for`, using the counter,
running total, `for...of`, `while`, and `while (true)` with `break`. It follows the order of the
Python loops chapter. `Number()` and `<`, `<=`, `>`, `+=` are taught here, where first needed.
Every lesson requires its loop with a source check.

## Chapter 3: functions

Choices not yet confirmed by the owner. Six lessons in `03-functions/`, in the order of the Python
functions chapter. The JavaScript adapter now reports `Call:name`, as the Python one does, so a
lesson can require a call. Lessons 1 and 2 require the `function` keyword; later ones accept arrows.

## Chapters 2 and 5: decisions and collections

Choices not yet confirmed by the owner. The remaining 8 of the 26 planned lessons: 3 in
`02-decisions/` and 5 in `05-collections/`. Loops and functions moved to `03-` and `04-`, so the
folder paths in the sections above are the old ones. Progress is saved by lesson slug, so the move
keeps it. Still to write: two projects, eight challenges, a cheat sheet.

## Projects, challenges and cheat sheet

Choices not yet confirmed by the owner. Projects: unit converter (checkpoint) and bill splitter
(final), as named in the roadmap. Eight challenges and a cheat sheet that follow the Python ones in
topic and order.
