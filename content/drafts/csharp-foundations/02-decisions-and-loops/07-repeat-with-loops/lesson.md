---
slug: repeat-with-loops
title: Do the same step again and again
minutes: 10
---
A **loop** runs a block of code many times. A `for` loop is best when you know how many times to go round.
A `while` loop keeps going as long as its condition is true.

By the end you can:

- count with a `for` loop, from a start, up to a limit
- write a `while` loop that stops when its test is false

## Two loops

A `for` loop has three parts inside its brackets, separated by `;`: a starting value, a test that must be
true to go round again, and a step that runs after each time round. `i++` adds 1 to `i`. `i += 3` adds 3.

A `while` loop tests before each round. If the test is false at the start, the block never runs.

```csharp
using System;

for (int seat = 1; seat <= 3; seat++) {
    Console.WriteLine($"Seat {seat}");
}

int tries = 0;
while (tries < 2) {
    tries++;
    Console.WriteLine($"Try {tries}");
}
```

It prints:

```text
Seat 1
Seat 2
Seat 3
Try 1
Try 2
```

## How it runs

1. `seat` starts at 1. The test `seat <= 3` is true, so the block prints `Seat 1`.
2. `seat++` makes it 2, and so on, until the test fails after `Seat 3`.
3. `tries` starts at 0. The `while` test `tries < 2` is checked before each round.
4. Each round adds 1 to `tries` and prints it. When `tries` reaches 2 the test is false and the loop ends.

As in lesson 1, C# wraps these statements in an entry point for you.

## Common mistakes

- Using `<` where you meant `<=`: the last value is left out. Test the first and the last value by hand.
- Forgetting the step, such as `i++`: the loop then never ends. Stop the program and check the step.
- Starting the count one too high or low: check the first value the loop prints.

## Your task

Read one whole number, `n`. Print every multiple of 3 from 3 up to `n`, including `n` itself if it is a
multiple, one number to a line.

For the input `10`, print:

```text
3
6
9
```

If `n` is 0, 1 or 2 there is nothing to print, so print nothing at all. A negative `n` prints nothing too. Print nothing else.
