# Feature breakdown

The 14 modules from the brief. "Reference" gives the confidence of what was observed; designs marked *own* have no observed equivalent.

| # | Module | Reference | Requirements | Done when |
|---|---|---|---|---|
| 1 | Landing page and design system | Verified (E01) | R01 | One click reaches a runnable lesson; tokens drive both themes |
| 2 | Authentication and onboarding | Sign-in verified (E24); onboarding *own* | R09, R10 | Register, log in, log out, reset; onboarding can be skipped |
| 3 | Dashboard | *own* | R11 | Shows resume point, week, streak; has a useful first-day state |
| 4 | Catalogue | Verified (E02, E03) | R02 | Search and filters combine, live in the URL, and have an empty state |
| 5 | Course and lesson interface | Verified (E04, E06, E29) | R03, R04, R07 | All lessons open; layout works at 375, 768 and 1280 px |
| 6 | Code editor | Verified (E06, E13, E14) | R04 | Multiple files, autosave, reset, keyboard exit, plain textarea fallback |
| 7 | Execution and evaluation | Behaviour verified (E07 to E09); mechanism inferred | R05, R06 | Limits enforced; hints per check; runner outage reported clearly |
| 8 | Progress tracking | Partly verified (E10, E11) | R08 | Survives reload for guests; import re-grades |
| 9 | XP, levels, achievements | Display verified (E21); rules *own* | R12 | Awards are idempotent; rules are published in the app |
| 10 | Learning paths | Verified listing (E03); progress *own* | R13 | Combined progress; courses shared between paths count in both |
| 11 | Projects and portfolio | Partly verified (E18 to E20) | R14 | Create, edit, check, submit, publish, copy |
| 12 | Profiles | Verified (E21) | R15 | Private by default; public view shows only chosen content |
| 13 | AI tutor | Existence verified (E25); design *own* | R17 | Hidden when unconfigured; streams; can be cleared |
| 14 | Certificates | Rules verified (E26) | R16 | Issued only when eligible; PDF and QR lead to a working verification page |

## Challenge sets

R18 (E16, E17) reuses modules 5 to 9, so it is content rather than a separate module.

## States every feature must handle

Loading, empty, validation error, server error, signed out, offline (drafts stay on the device), and reduced motion.

## Achievements

Defined as data with one of these triggers, evaluated in the submission transaction:

- lessons completed reaches N
- course completed
- streak reaches N days
- project published
- a lesson passed after at least N failed attempts

The last rewards persistence, which matters more to beginners than speed.
