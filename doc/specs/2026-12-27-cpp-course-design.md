# Design: the C++ foundations course

Date: 2026-12-27. Status: approved by the owner.

## Intent

The C++ runner works but has nothing to teach. This course is the first one in the "Compiled
languages" path that opens. It follows the roadmap: 26 lessons, a grade calculator, a maze walker,
8 challenges and a cheat sheet, all written for S.Code.S.

**Not goals:** C# or Java, new workspace features, new check types.

## Approaches

| Approach | Trade-off |
|---|---|
| Chapter 1 first, then review | Style problems show early, but a part course is visible |
| **The whole course at once** (the owner's pick, 2026-12-27) | Nothing half-done ships, but a wrong style means more rewriting |

Built in chapter order with a local commit for each step, and pushed only when the course is complete
and the owner asks.

## What checks can and cannot do

C++ lessons check only what a program prints.

- **No lesson can require a loop, function, reference or pointer.** A learner can write it another way.
- **Lessons 1 to 4 can be passed by printing the expected text**, because they read no input.
- From lesson 5 on, every lesson, project and challenge reads input and has at least two checks with
  different input, so typing one fixed answer does not pass.
- Prompts count as output, so tasks say to print nothing but the result.
- A forgotten `#include` still compiles. Lessons always show the includes.

## The compiler

C++20, `-O0`, no exceptions. So no `try`/`catch`, no `std::format`, and no lesson or wrong answer
relies on a crash from a null pointer or an index out of range.

## Lessons

Names are qualified with `std::`; `using namespace std` is not used. Indent is 4 spaces.

| # | Folder | Teaches and asks for |
|---|---|---|
| **01-first-programs** | | |
| 1 | print-a-message | `#include`, `main`, `std::cout`: print two lines |
| 2 | name-a-value | `int`, `double`, `std::string` variables: store and print them |
| 3 | do-the-sums | `+ - * / %`, whole-number division |
| 4 | put-values-in-text | chaining `<<`: build one sentence from variables |
| 5 | read-a-number | `std::cin >>`: read a number and use it |
| 6 | read-a-line | `std::getline`: greet a full name |
| **02-decisions** | | |
| 7 | compare-values | comparisons and `bool`, printed as `true`/`false` |
| 8 | run-code-if | `if` and `else` |
| 9 | choose-with-else-if | `else if`: price by age band |
| 10 | combine-conditions | `&&`, `\|\|`, `!` |
| **03-loops** | | |
| 11 | repeat-with-for | `for`: count from 1 to the number read |
| 12 | add-up-in-a-loop | running total of numbers read |
| 13 | walk-through-text | range `for` over a `std::string` |
| 14 | repeat-while | `while`: halve until 1, counting steps |
| 15 | stop-with-break | read words until `stop` |
| **04-functions** | | |
| 16 | define-a-function | define before `main`, call it n times |
| 17 | pass-in-values | parameters and their types |
| 18 | return-a-value | return type and `return` |
| 19 | several-parameters | area and cost from three values |
| 20 | count-the-vowels | a function with a loop and a decision |
| **05-collections-and-memory** | | |
| 21 | make-a-vector | `std::vector`, index, `size` |
| 22 | grow-a-vector | `push_back`, then total and largest |
| 23 | look-up-by-name | `std::map` |
| 24 | copy-or-reference | a copy leaves the caller's value alone, `&` changes it |
| 25 | follow-a-pointer | `&`, `*`, choose which variable to change |
| 26 | hand-over-ownership | `std::unique_ptr` and `std::move`: the old owner is empty |

## Projects

Both read standard input, print the result only, and have a review list.

**Grade calculator** (checkpoint). Input: a count of at least 1, then that many whole scores from 0 to
100. Output three lines, `Average: N` (rounded down), `Highest: N` and `Grade: X`, where X is A from
90, B from 80, C from 70, D from 60, otherwise F, judged on the average.

**Maze walker** (final). Input: rows and columns, then the maze as one word per row (`.` open, `#`
wall), then one word of moves `U D L R`. The walker starts at the top left and the exit is the bottom
right; both are open. A move into a wall or off the maze is a bump and does not move. Walking stops at
the exit. Output three lines: `Position: R C` (counted from 0), `Bumps: N`, then `Escaped` or
`Still inside`.

## Challenges and cheat sheet

Eight challenges, the same topics and order as the Python ones, rewritten as programs that read input:
receipt line, teen years, temperature label, count a letter, steps to reach, bundle price, stock
count, biggest number.

The cheat sheet covers output and input, types and sums, decisions, loops, functions, text, vectors
and maps, references and pointers.

## Changes to the app and tests

- The content validator runs C++ with the app's adapter. C++ gets its own, longer time limit: it
  compiles every solution, starter and wrong answer, likely over 150 builds. Measured after chapter 1.
- Wrong answers must compile and finish, so none can be a typing mistake or an endless loop.
- The home page sentence about which courses are written.
- A browser test: pass a lesson and a challenge, and search the cheat sheet.
- Tests that list written courses, and the roadmap status.

## Left to the builder

Lesson wording, examples, exact inputs and messages, and the wrong answers. Examples must differ from
the task, and nothing is copied from another site.

## For later (noted at the owner's request, not part of this work)

A `source` check for C++, so a lesson can require a loop, function, reference or pointer. Python and
JavaScript have one; C++ would need a way to inspect the code.
