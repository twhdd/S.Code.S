# Design: the C# and Java foundations courses

Date: 2026-12-28. Written during an autonomous run, at the owner's request.

## Intent

28 lessons, 2 projects, 8 challenges and a cheat sheet for each language, in the format the other
courses use. Neither language has a runner in the app yet, so the courses are written in
`content/drafts/`, where the app does not look. A course moves to `content/courses/` when its runner
passes M2b. Moving the folder publishes it.

**Not goals:** a runner that needs a download, new check types, new workspace features.

## How drafts are proved

`src/features/content/drafts.test.ts` runs the normal validator with compilers already on the machine:
Roslyn (C# 12 on .NET 8) and a desktop JDK (`--release 17`). It also runs every whole program shown in
a lesson and compares its printed output. It is skipped where no compiler is named.

This proves the lessons as C# and Java. It does **not** prove them in a browser: the browser builds of
.NET and TeaVM have their own limits, to be tested when a runner exists.

## Lesson format

Folders: `NN-chapter/chapter.json` and `NN-chapter/NN-slug/` holding `lesson.md`, `checks.json`,
`starter/`, `solution/`, `wrong/<check-id>--<what-is-wrong>/`, each with `Program.cs` or `Main.java`.
Folder numbers restart in each chapter (Java) or run through the course (C#);
learners see one numbering across the course. Projects also have `review.json`. The pilot lesson
`01-first-programs/01-print-a-message` in each draft is the model.

`lesson.md`, in this order:

1. Front matter: `slug`, `title`, `minutes`.
2. One short paragraph, then "By the end you can:" with two or three bullets.
3. One or two headed sections explaining the idea and its syntax, and why it works.
4. A whole example program, then "It prints:" and its exact output.
5. `## How it runs`: numbered steps through the example.
6. `## Common mistakes`: two to four bullets, with the compiler's complaint where useful.
7. `## Your task`: exact requirements, what the input holds, and an example input and output.

Fence tags: `csharp` or `java` alone means a whole program, which is compiled and run. Anything less is
tagged `csharp fragment` or `java fragment`. Input for an example goes in a `text input` fence, directly
followed by the `text` fence with its output.

The schema has no field for solution explanations or knowledge checks, and solutions are never shown to
learners, so neither is written. A lesson is complete when its checks pass. Hints live on the checks.

## Checks

Only `output` checks: they are all a compiled-language runner here supports. So no lesson can require a
loop, class or interface, and no document may say a check proves one.

- From lesson 4 on, every lesson, project and challenge reads input and has at least two checks with
  different input, including an edge case, so typing one fixed answer does not pass.
- Every check id has at least one wrong answer aimed at it. Wrong answers compile and finish.
- Starters compile and fail.
- Tasks say to print nothing but the result, since a prompt counts as output.
- Each message says what went wrong for that input; each hint says what to do, without the answer.

## Writing rules

- Plain, short English. Define a word before relying on it. Use nothing a later lesson introduces, or
  give the one line needed and say where it is explained.
- Examples differ from the task. Nothing is copied from another site.
- No threads, sleeping, unseeded random numbers, clock, locale or network.
- Nothing may depend on the order of a hash map or set.
- Print decimals only where the plain formatting is certain, or format them explicitly.
- Indent 4 spaces.

### C#

C# 12. Write every `using` line; do not rely on implicit usings. Lessons 1 to 8 use top-level
statements and say that C# wraps them in an entry point; later lessons may keep them, with types
declared after the statements. No `Console.ReadKey`, no async, no culture-dependent formatting.

### Java

Code must compile with `--release 17` and use only common parts of `java.lang`, `java.util`,
`java.util.stream`, `java.util.function` and `java.io`, because TeaVM supplies a subset of the library.
The class is always `public class Main`; other types are not `public`. Input is read with
`BufferedReader` on `System.in`, never `Scanner` (missing from the TeaVM build that was tried). No
`var` before lesson 3, no `java.nio`, no text blocks. Format decimals with
`String.format(java.util.Locale.ROOT, ...)` only where needed. The packages lesson teaches `import`
and qualified names, since a learner has one file.

## Lessons

| # | C# (`csharp-foundations`) | Java (`java-foundations`) |
|---|---|---|
| | **01-first-programs** First programs | **01-first-programs** First programs |
| 1 | print-a-message | print-a-message |
| 2 | name-a-value: `int`, `double`, `string`, `bool`, `var`, `$""` | name-a-value: primitive types and `String` |
| 3 | do-the-sums: operators, whole-number division, `%` | do-the-sums |
| 4 | read-input: `ReadLine`, `int.Parse`, `Split` | read-input: `BufferedReader`, `Integer.parseInt`, `split` |
| | **02-decisions-and-loops** Decisions and loops | **02-decisions-and-loops** |
| 5 | choose-with-if: comparisons, `&&`, `\|\|` | choose-with-if |
| 6 | choose-with-switch: statement and expression | choose-with-switch |
| 7 | repeat-with-loops: `for`, `while` | repeat-with-loops |
| 8 | nest-loops | nest-loops |
| | **03-methods-and-data** Methods and data | **03-methods-and-data** |
| 9 | write-a-method | write-a-method |
| 10 | pass-and-return | pass-and-return |
| 11 | fill-an-array | fill-an-array |
| 12 | work-with-text | work-with-text (include `equals`) |
| | **04-collections** Collections | **04-objects** Classes and objects |
| 13 | grow-a-list: `List<T>`, `foreach` | define-a-class |
| 14 | look-up-with-a-dictionary | use-a-constructor |
| | **05-objects** Classes and objects | |
| 15 | define-a-class | keep-data-private |
| 16 | use-a-constructor | inherit-a-class |
| 17 | protect-with-properties | override-behaviour |
| 18 | inherit-a-class | make-it-abstract |
| 19 | override-behaviour (include `abstract`) | promise-with-interfaces |
| 20 | promise-with-interfaces | organise-with-packages |
| | **06-when-things-go-wrong** Errors and files | **05-collections** Collections and generics |
| 21 | handle-exceptions | grow-an-arraylist |
| 22 | save-to-a-file | look-up-with-a-hashmap |
| | **07-more-tools** More tools | |
| 23 | query-with-linq | write-a-generic |
| | | **06-when-things-go-wrong** Errors and files |
| 24 | write-a-generic | handle-exceptions |
| 25 | pass-code-with-delegates | save-to-a-file (`FileWriter`, `FileReader`) |
| | | **07-modern-java** Modern Java |
| 26 | raise-an-event | pass-code-with-lambdas |
| 27 | records-and-patterns | process-with-streams |
| 28 | solve-a-problem: plan and combine | records-and-enums |

File lessons write a file and then read it in the same run.

## Projects, challenges, cheat sheets

| Course | Checkpoint (in `projects/temperature-log`, `projects/ticket-pricing`) | Final |
|---|---|---|
| C# | `temperature-log`: read readings, report lowest, highest, average and warm days | `habit-tracker`: commands that add habits, mark days and report streaks, using classes and a list or dictionary |
| Java | `ticket-pricing`: price a group by age with discounts and a total | `parcel-sorter`: read parcels, sort them into bands with classes and a map, report counts and the heaviest |

Each project has at least five checks covering boundaries, and a three-item `review.json`.

Challenges, in `challenges/NN-slug/`, the same eight as the other courses and each reading input:
receipt-line, teen-years, temperature-label, count-a-letter, steps-to-reach, bundle-price, stock-count,
biggest-number. `cheatsheet.md` covers each course's syntax under headings like the C++ one.
