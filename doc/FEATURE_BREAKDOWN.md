# Feature breakdown

"Reference" gives the confidence of what was observed; *own* means no observed equivalent.

| # | Module | Reference | Requirements | Done when |
|---|---|---|---|---|
| 1 | Home and design system | Verified (E01) | R01 | One click reaches a runnable lesson; both themes work |
| 2 | Start quiz | Verified outline (E36) | R09 | Three questions, skippable, suggests a path |
| 3 | Catalogue | Verified (E02, E44) | R02 | Search and filters combine and live in the URL |
| 4 | Course and lesson interface | Verified (E04, E06, E45) | R03, R04, R07 | Works at 375, 768 and 1280 px |
| 5 | Code editor | Verified (E06, E14) | R04 | Multiple files, autosave, reset, textarea fallback |
| 6 | Execution and checks | Behaviour verified (E07 to E09, E42) | R05, R06, R16 | Endless loops are stopped; hints per check; compile errors show their line |
| 7 | Progress | Partly verified (E11, E37) | R08 | Survives restart; export and import round-trip |
| 8 | XP, levels, streak, achievements | Display verified (E21); rules *own* | R10 | Rewards never counted twice |
| 9 | Learning paths | Verified (E03) | R11 | Shared courses count in every path |
| 10 | Challenge packs | Verified (E16, E17) | R12 | Reuses the lesson workspace |
| 11 | Cheat sheets | Existence verified (E34) | R13 | Reachable from the workspace; prints cleanly |
| 12 | Checkpoint and final projects | Verified (E04, E34) | R14, R15 | Checks, checklist, then sample solution |

## States every feature must handle

First use, loading, empty, error, storage unavailable or full, and reduced motion.

## Achievements

Data-defined triggers: lessons completed, course completed, streak length, project passed, and a lesson passed after several failed attempts. The last rewards persistence, which matters more to beginners than speed.
