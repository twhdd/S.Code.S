---
slug: solve-a-problem
title: Plan a program, then build it in parts
minutes: 12
---
A longer program is easier to write when you plan it first. Write down what goes in, what comes out, and the steps
between. Then build the program one step at a time, and test each step on a small input before you move on.

By the end you can:

- break a problem into read, store, work out and print steps
- combine a list, a loop and a few variables into one program

## A plan that works

Read the input into a collection. Then go through the collection once and keep a running total and the largest value
seen so far. Each variable needs a starting value that is correct for a one-item collection. The example reads `values[0]`, so it needs at least one value.

```csharp
using System;
using System.Collections.Generic;

string[] parts = Console.ReadLine().Split(' ');
var values = new List<int>();
foreach (string part in parts) {
    values.Add(int.Parse(part));
}

int total = 0;
int largest = values[0];
foreach (int value in values) {
    total += value;
    if (value > largest) {
        largest = value;
    }
}
Console.WriteLine($"Largest: {largest}");
Console.WriteLine($"Total: {total}");
```

```text input
4 9 2
```

```text
Largest: 9
Total: 15
```

## How it runs

1. The first loop reads each piece of the line and stores it in `values`.
2. `largest` starts as the first value, so the loop has something to compare with.
3. The second loop adds each value to `total`, and replaces `largest` when a value is bigger.
4. The two `WriteLine` calls print the answers, after the loop has seen every value.

## Common mistakes

- Starting `largest` at 0: a list of negative numbers would then give 0 as the answer.
- Printing inside the loop: the answer is only known once every value has been seen.
- Writing the whole program before testing any of it: test the reading step first, then the loop.

## Your task

The input has two parts. The first line is a count, `n`, of at least 1. Each of the next `n` lines holds a name, a space
and a whole-number score.

Print three lines:

1. `Top: NAME`, the name with the highest score. When two people share the highest score, choose the one who comes first.
2. `Average: N`, the total of all the scores divided by `n`, with any part after the point dropped.
3. `Passed: N`, how many scores are 50 or more.

For the input `2`, `Ana 80`, `Ben 80`, print:

```text
Top: Ana
Average: 80
Passed: 2
```

Print nothing else.
