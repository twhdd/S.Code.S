# Design: challenge packs

Date: 2026-12-27. Status: built under the owner's autonomous brief; choices below are not yet confirmed.

## What

Each course may have 8 challenges (R12), listed on the course page after its projects. A challenge is a
lesson without teaching: a short brief, the same editor and checks, 15 XP on the first pass.

## Choices

- Content lives in `content/courses/<course>/challenges/<name>/`, shaped like a lesson.
- Address: `/courses/<course>/challenges/<name>/`. Record: `<course>/challenges/<name>`, as for projects.
- Challenges do not count toward lessons passed, path progress or the lesson achievements. They do
  count toward the day and streak.
- All are open from the start, in rising order of difficulty.
- The home page's resume card does not point at them.
