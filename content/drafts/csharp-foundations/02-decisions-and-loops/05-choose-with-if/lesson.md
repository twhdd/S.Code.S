---
slug: choose-with-if
title: Take one path or another
minutes: 10
---
A program often has to choose. An `if` statement runs its block only when its condition is true. An `else
if` gives another test to try when the first one is false, and `else` runs when nothing above it was true.

By the end you can:

- compare two values and combine the answers with `&&` and `||`
- choose one of several results from a number that you read

## Comparing and combining

These comparisons give `true` or `false`:

| Sign | Meaning |
|---|---|
| `==` | equal to |
| `!=` | not equal to |
| `<`, `<=` | less than, less than or equal to |
| `>`, `>=` | more than, more than or equal to |

Two sign rules are easy to mix up. `=` puts a value into a variable, and `==` asks whether two values are
the same. `&&` means both sides must be true. `||` means at least one side must be true.

```csharp
using System;

int age = 12;
bool hasCard = true;

if (age < 5) {
    Console.WriteLine("Free");
} else if (age < 18 && hasCard) {
    Console.WriteLine("Child, with card");
} else if (age < 18 || age >= 65) {
    Console.WriteLine("Reduced");
} else {
    Console.WriteLine("Full price");
}
```

It prints:

```text
Child, with card
```

## How it runs

1. The first test is `age < 5`. It is false for 12, so the program moves down.
2. The second test is `age < 18 && hasCard`. Both parts are true, so this block runs.
3. The rest of the `else if` chain is skipped. Only one block ever runs.

As in lesson 1, C# wraps these statements in an entry point for you.

## Common mistakes

- Writing `if (age = 5)` for a test: a single `=` stores a value. The compiler says it cannot convert an `int`
  to a `bool`, so write `==`.
- Using `<` when you mean `<=`: the value at the edge then takes the wrong path. Test the edge numbers.
- Writing a second `if` in place of `else if`: after one block runs, the next `if` still gets tested.

## Your task

Read one whole number: a person's age. Print one word for the age:

- `free` for an age under 5
- `child` from 5 up to 17
- `adult` from 18 up to 64
- `senior` for 65 and over

For example, the input `30` prints `adult`. Print nothing else.
