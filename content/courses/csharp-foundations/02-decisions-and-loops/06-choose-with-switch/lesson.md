---
slug: choose-with-switch
title: Pick from a list of cases
minutes: 9
---
When one value can match many cases, a `switch` is easier to read than a long chain of `if` and
`else if`. It compares one value with each `case` and runs the block that matches.

By the end you can:

- write a `switch` statement with `case` labels and a `default`
- write a `switch` expression that gives back a value

## Two forms

In a `switch` statement, every block ends with `break;`. Without it, the program falls into the next case,
and C# refuses to compile that. Several `case` labels together share one block.

A `switch` expression gives back one value. It is written after the variable, with `=>` before each
result and `_` for anything else. Its result can be stored or printed.

```csharp
using System;

int day = 6;
switch (day) {
    case 6:
    case 7:
        Console.WriteLine("Weekend");
        break;
    default:
        Console.WriteLine("Weekday");
        break;
}

string name = day switch {
    1 => "Monday",
    6 => "Saturday",
    7 => "Sunday",
    _ => "Other day"
};
Console.WriteLine(name);
```

It prints:

```text
Weekend
Saturday
```

## How it runs

1. `switch (day)` compares 6 with the case labels from the top.
2. `case 6:` matches. It has no code of its own, so it runs the block under `case 7:` below it. The block prints `Weekend`.
3. `break;` leaves the switch, so the `default` block does not run.
4. The switch expression looks at `day` again and gives `"Saturday"` for 6. `_` catches any other number.

As in lesson 1, C# wraps these statements in an entry point for you.

## Common mistakes

- Leaving out `break;`: the compiler says `Control cannot fall through from one case label`.
- Expecting `case "add":` to match `ADD`: the text must match exactly, capitals included.
- Forgetting `default` or `_`: a value that matches no case then does nothing.

## Your task

Read one word, a command. Print the message for it:

- `add` prints `Adding a habit`
- `done` prints `Marking today as done`
- `list` prints `Listing habits`
- anything else prints `Unknown command`

The word is exact. For example, `ADD` is not `add`, so it prints `Unknown command`. The checks cannot tell
a `switch` statement from a switch expression, so use whichever you find clearer. Print nothing else.
