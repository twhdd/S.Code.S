---
slug: nest-loops
title: Put one loop inside another
minutes: 10
---
A loop can sit inside another loop. The inner loop runs all of its rounds for each round of the outer
loop. Two nested loops are a common way to print a grid, a table, or rows of text.

By the end you can:

- nest a loop inside another and predict how many times the inner block runs
- print a shape one row at a time

## Loops inside loops

`Console.Write` prints text and stays on the same line. `Console.WriteLine()` with nothing inside ends the
line. So an inner loop with `Write` builds one row, and the outer loop's `WriteLine()` ends it.

```csharp
using System;

for (int row = 1; row <= 2; row++) {
    for (int col = 1; col <= 4; col++) {
        Console.Write("#");
    }
    Console.WriteLine();
}
```

It prints:

```text
####
####
```

## How it runs

1. The outer loop starts with `row` at 1.
2. The inner loop runs four times and writes four `#` characters on one line.
3. `Console.WriteLine()` ends that line.
4. `row` becomes 2, and the whole inner loop runs again to make the second row.
5. In total the inner block runs 2 times 4, which is 8 times.

As in lesson 1, C# wraps these statements in an entry point for you.

## Common mistakes

- Putting `WriteLine` inside the inner loop: each character then sits on its own line.
- Reusing the same variable name for both loops: the compiler says `row` is already used by the outer loop (CS0136), so give the inner loop its own name.
- Forgetting the final `WriteLine()`: the next row then joins the end of the current one.

## Your task

Read one whole number, `n`. Print a triangle of stars with `n` rows. Row 1 has one star, row 2 has two,
and so on, up to row `n` which has `n` stars. Each row is on its own line.

For the input `3`, print:

```text
*
**
***
```

If `n` is 0 or less, print nothing at all. Print nothing else.
