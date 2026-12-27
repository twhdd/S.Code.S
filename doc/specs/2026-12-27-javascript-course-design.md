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

Loops, functions and later chapters; projects, challenges and a cheat sheet for JavaScript.
