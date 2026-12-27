# Topic Coverage Implementation Plan

> Executed with superpowers:executing-plans, in the main session with no subagents (owner's choice).

**Goal:** 48 new lessons in the Python, JavaScript and C++ courses, and the smaller missing topics in
existing lessons.

**Architecture:** content only, under `content/courses/`, in the shape the loader already reads. Code
changes are limited to lesson counts, one sentence on the home page and the tests that count lessons.

**Spec:** [2026-12-27-topic-coverage-design.md](../specs/2026-12-27-topic-coverage-design.md)

## Global Constraints

- Existing slugs, folders and checks do not change. New slugs are unique within their course.
- Each new lesson has `lesson.md`, `checks.json`, `starter/`, `solution/`, `wrong/<checkid>--<why>/`,
  in the format of the existing lessons. New chapters have a `chapter.json`.
- The starter fails at least one check. Wrong answers run (C++: compile) and finish.
- Tasks ask for a result, with no prompts. Examples differ from the task. All text is original.
- Lessons that read input have at least two `output` checks with different `stdin`.
- C++: `output` checks only, `-std=c++20 -fno-exceptions`, `std::` qualified, `#include` lines shown.
- Python sets are printed with `len` or `sorted`, because their own order changes between runs.
- Test first: change the counting tests, see them fail, then add the content.
- Work on `main`, commit per task, stage by path, do not push.

## Review Focus

1. A learner who finished a course before the new chapters: saved lessons stay passed, and the course
   shows as partly done, not reset. Test: import of an older export still works.
2. A class lesson solved without a class (Python, JavaScript): a `source` check catches it.
3. Python files left by an earlier run: each file solution writes before it reads, with mode `w`.
4. Random lessons: every solution passes repeatedly, so no check depends on one random value.
5. Waiting lessons: output order is checked, so a solution that does not wait fails.

## Every chapter task follows these steps

1. In `paths.test.ts` and `e2e/paths.spec.ts`, set the new counts and add the slugs. Run
   `npm test`; expect the count tests to fail.
2. Write the chapter folder and the lessons in the table.
3. Set `plannedLessons` in `src/features/catalog/courses.ts` to the number given.
4. Add the chapter's syntax to the course `cheatsheet.md`.
5. Run `npm run validate:content` and `npm test`; expect all to pass.
6. Commit: `feat: add the <language> <chapter> lessons`.

In the tables, **out** is an `output` check, **call** a `call` check and **src** a `source` check.

## Task 1: Python 06, classes and objects (30 → 35)

Folder `python-foundations/06-classes-and-objects`.

| Slug | Task for the learner | Checks |
|---|---|---|
| define-a-class | make class `Robot`, create one, print `ready` from its method `status` | out `ready`; src `ClassDef`, `Call:Robot` |
| set-up-an-object | `Book(title, pages)` stores both; print them for `("Emma", 300)` | out; src `ClassDef` |
| add-a-method | `Rectangle.area()`; `area_of(w, h)` returns it | call `area_of(3,4)`=12, `(5,5)`=25; src `ClassDef` |
| change-an-object | `Account.deposit(n)`; `balance_after(list)` returns the total | call `[5,10]`=15, `[]`=0; src `ClassDef` |
| list-of-objects | `Pet(name, age)`; `oldest(pairs)` returns the oldest name | call two lists; src `ClassDef`, `For` |

Also in this task: change the home page sentence in `src/app/page.tsx` to say the three courses have
lessons, without a chapter count; add comments to `print-a-message` and `**` to `do-the-sums`.

## Task 2: JavaScript 06, objects and classes (26 → 31)

Folder `javascript-foundations/06-objects-and-classes`.

| Slug | Task for the learner | Checks |
|---|---|---|
| make-an-object | object `car` with `make` and `year`; print both | out; src `ObjectExpression` |
| give-an-object-a-method | `dog.speak()` returns name and `says woof` | out; src `ObjectExpression`, `ThisExpression` |
| make-a-class | class `Book(title, pages)`; print `describe()` | out; src `ClassDeclaration`, `NewExpression` |
| change-an-object | `Account.deposit(n)`; `balanceAfter(list)` returns the total | call `[5,10]`=15, `[]`=0; src `ClassDeclaration` |
| array-of-objects | `oldest(pets)` returns the oldest pet's name | call two arrays |

Also: comments in `log-a-message`, `**` and `%` in `do-arithmetic`.

## Task 3: C++ 06, classes and objects (26 → 31)

Folder `cpp-foundations/06-classes-and-objects`.

| Slug | Task for the learner | Checks |
|---|---|---|
| define-a-class | class `Robot` with `status()` that prints `ready` | out |
| use-a-constructor | `Book(title, pages)` from input; print `describe()` | out ×2 |
| add-a-method | `Rectangle::area() const` from two inputs | out ×2 |
| keep-data-private | `Account` with private balance, `deposit` ignores negatives | out ×2, one negative |
| vector-of-objects | print the oldest of the pets read from input | out ×2 |

Also: comments and `\t`, `\\` in `print-a-message`, `std::pow` in `do-the-sums`, `nullptr` in
`follow-a-pointer`.

## Task 4: Python 07, modules (35 → 38)

| Slug | Task | Checks |
|---|---|---|
| import-a-module | print `math.sqrt` and `math.floor` of an input number | out ×2; src `Import` |
| use-random-numbers | print `random.randint(low, low)` for input `low`, then whether 50 rolls of 1–6 all fit | out ×2; src `Import` |
| import-one-name | `from datetime import date`; print the year of an input date | out ×2; src `ImportFrom` |

## Task 5: Python 08, more with collections (38 → 44)

| Slug | Task | Checks |
|---|---|---|
| use-a-tuple | `swap(pair)` returns the two values reversed, unpacked | call ×2 |
| use-a-set | print how many different words the input has | out ×2; src `Call:set` |
| sort-a-list | print input numbers smallest first, then the largest | out ×2 |
| remove-from-a-list | remove a named item and the last item | call ×2 |
| slice-a-list | return the first three and the last two | call ×2, one short list |
| change-text | return a trimmed name in lower and upper case | call ×2 |

## Task 6: JavaScript 07, more tools (31 → 37)

| Slug | Task | Checks |
|---|---|---|
| remove-items | `pop`, `shift`, `splice` | call ×2 |
| sort-an-array | sort numbers by value, not as text | call with `[10,9,1]` |
| slice-an-array | first three and last two | call ×2 |
| change-text | `trim`, `toUpperCase`, `toLowerCase` | call ×2 |
| use-random-numbers | roll a die 100 times; print whether all fit 1–6 and are whole | out `true` |
| choose-with-switch | day number from input to a name, with a default | out ×3; src `SwitchStatement` |

## Task 7: C++ 07, more tools (31 → 36)

| Slug | Task | Checks |
|---|---|---|
| choose-with-switch | day number to a name, with `default` and `break` | out ×3 |
| sort-a-vector | `std::sort`, ascending then descending | out ×2 |
| remove-from-a-vector | `pop_back` and `erase` | out ×2 |
| work-with-text | `size`, `substr`, `std::toupper` on a word | out ×2 |
| use-random-numbers | `std::mt19937` seeded from input, roll `g() % 6 + 1` three times | out ×2 seeds |

## Task 8: Python 09, functional style (44 → 47)

| Slug | Task | Checks |
|---|---|---|
| use-a-lambda | sort names by length with `key=lambda` | call ×2; src `Lambda` |
| map-and-filter | squares of the even numbers | call ×2; src `Call:map`, `Call:filter` |
| use-a-comprehension | the same kind of work as one list comprehension | call ×2; src `ListComp` |

## Task 9: Python 10, files and testing (47 → 51)

| Slug | Task | Checks |
|---|---|---|
| write-a-file | write input lines with `with open(..., "w")`, read back, print | out ×2; src `With` |
| read-a-file | starter writes scores; print their total and count | out; src `For` |
| check-with-assert | `average(numbers)` guarded by `assert` | call ×2; src `Assert` |
| write-a-unit-test | a `unittest.TestCase` for `add`, run with `TextTestRunner` | out `True`; src `ClassDef`, `Import` |

`unittest.main()` finds no tests in the app's runner, so the lesson loads the case with
`unittest.defaultTestLoader.loadTestsFromTestCase`.

## Task 10: JavaScript 08, modern syntax (37 → 40)

| Slug | Task | Checks |
|---|---|---|
| use-arrow-functions | `double` and `greet` as arrows | call ×2; src `ArrowFunctionExpression` |
| map-and-filter | squares of the even numbers | call ×2; src `ArrowFunctionExpression` |
| unpack-and-spread | join two arrays and take the first item out | call ×2; src `SpreadElement`, `ArrayPattern` |

## Task 11: JavaScript 09, waiting for things (40 → 43)

| Slug | Task | Checks |
|---|---|---|
| wait-with-a-timer | print `start`, `end`, then `later` from `setTimeout` | out; src `Call:setTimeout` |
| use-a-promise | make `wait(ms)` and print after `.then` | out; src `NewExpression` |
| async-and-await | await two delayed values in order and print the sum | out; src `AwaitExpression` |

## Task 12: status and full check

- Update `doc/IMPLEMENTATION_ROADMAP.md`: the status paragraph, the table (51, 43, 36) and the total
  (178 → 226).
- Run `npm run typecheck`, `npm run lint`, `npm test`, `npm run validate:content`, `npm run build`,
  `npx playwright test`. Expect no errors.
- Commit: `docs: record the new chapters`.
