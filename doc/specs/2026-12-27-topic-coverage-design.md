# Design: filling the topic gaps

Date: 2026-12-27. Status: approved 2026-12-27, extra chapters in the existing courses.

## Intent

Every topic the reference site lists for our languages should be taught here, in our own lessons,
wording and tasks. Its paid lessons were not read. Below, **gap** means a chapter it names that we
lack, and **likely** means a topic judged from exercise titles or usual course content.

## Approaches

| Approach | Trade-off |
|---|---|
| **More chapters in the three existing courses** (recommended) | No new catalogue entries or paths; courses get long |
| Separate intermediate courses | Beginner courses stay short; new catalogue entries, paths and page text |

## New lessons: 48

Existing lessons keep their slugs, because saved progress uses them. New chapters go after the
existing five.

| Course | Chapter | Lessons | Status |
|---|---|---|---|
| Python, 30 to 51 | 6 Classes and objects | define a class, set it up, add a method, change an object, a list of objects (5) | gap |
| | 7 Modules | import a module, random numbers, import one name (3) | gap |
| | 8 More with collections | tuples, sets, sorting, removing items, slicing, changing text (6) | gap for tuples and sets, others likely |
| | 9 Functional style | lambda, map and filter, comprehensions (3) | gap |
| | 10 Files and testing | write a file, read a file, assert, a unit test (4) | gap |
| JavaScript, 26 to 43 | 6 Objects and classes | make an object, add a method, make a class, change an object, an array of objects (5) | gap |
| | 7 More tools | removing items, sorting, slicing, changing text, random numbers, `switch` (6) | likely |
| | 8 Modern syntax | arrow functions, map and filter, unpacking and spread (3) | gap |
| | 9 Waiting for things | timers, promises, `async` and `await` (3) | gap |
| C++, 26 to 36 | 6 Classes and objects | define a class, constructor, methods, private data, a vector of objects (5) | gap |
| | 7 More tools | `switch`, sorting, removing items, working with text, random numbers (5) | likely |

**Taught inside existing lessons, not new ones:**

| Topic | Where | Courses |
|---|---|---|
| comments | first lesson | all three |
| exponents | the sums lesson | all three |
| remainder (`%`) | the sums lesson | JavaScript |
| escape sequences | first lesson | C++ |
| `nullptr` | follow-a-pointer | C++ |

Each course's cheat sheet grows to match. Projects and challenges stay as they are.

## Grading

- Python and JavaScript can require a construct such as a class, an import, a lambda or `switch`. They
  cannot require a method such as `.sort()`, so those are graded by their result.
- A call check cannot create a class, so the task has the learner write a function that uses it.
- **C++ grades printed output only.** A learner can pass a class lesson without writing a class.
- Random numbers are never matched to an exact value. Tasks use a range of one value, or a fixed
  seed, or check a property of the result.
- Python keeps written files between runs, so file tasks write before they read.

Checked on 2026-12-27 with the app's own runners: Python imports `random`, `math`, `datetime` and
`unittest` and writes and reads a file; JavaScript runs a class with a private field and an awaited
timer; C++ compiles a class, `nullptr`, `std::sort`, `<random>` and `switch`.

## Not possible yet

| Topic | Needs |
|---|---|
| changing a web page (DOM) | the page preview in the workspace |
| fetching data | network access, which learner code is denied on purpose |
| writing your own module | lessons with more than one file |

## Courses not written yet

Each gets its own design when built. It must include:

- **SQL:** selecting, filtering, patterns and ranges, sorting, totals and grouping, creating and
  changing tables, joins. Needs a result table in the workspace.
- **HTML:** elements, text, lists, links and images, structure and attributes, forms, semantic elements.
- **CSS:** selectors, properties and units, box model, layout and positioning, flexbox. HTML and CSS
  both need the page preview.
- **C#:** basics to loops, arrays, methods, classes, lists and utility methods. Needs a runtime.
- **Java:** basics to loops, arrays, methods, classes, utility classes, inheritance, encapsulation,
  polymorphism, abstraction. Needs a runtime, and its compiler's licence settled.

The roadmap's 24 lessons for HTML and CSS together, and 16 for SQL, may be too few.

## Build order

| Step | What | New lessons |
|---|---|---|
| 1 | classes and objects in all three, plus the topics taught inside existing lessons | 15 |
| 2 | more tools, modules and collections | 20 |
| 3 | functional style, files and testing, modern syntax, waiting | 13 |

After this design: the page preview and result table, then SQL, HTML and CSS, then the C# and Java
runtimes and their courses. Commits stay local until the owner asks for a push.

## Changes outside the lessons

Planned lesson counts, the roadmap table and totals, the home page sentence, and the tests that count
lessons (`paths.test.ts`, `e2e/paths.spec.ts`).
