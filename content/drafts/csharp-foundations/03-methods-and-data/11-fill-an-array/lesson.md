---
slug: fill-an-array
title: Keep a row of values in an array
minutes: 10
---
An **array** holds a fixed row of values of one type. Its size is set when it is made and does not change.
Each value has a position, called an index. The first position is 0, not 1.

By the end you can:

- make an array, fill it by position, and read a value back
- loop over every position in an array

## Making and filling an array

`new int[3]` makes an array of three whole numbers, all 0 to start with. `scores[2]` is the third value.
The `.Length` property gives the size, so a loop can go from 0 up to, but not including, `Length`.

```csharp
using System;

int[] scores = new int[3];
scores[0] = 70;
scores[1] = 85;
scores[2] = 91;

int total = 0;
for (int i = 0; i < scores.Length; i++) {
    total += scores[i];
}
Console.WriteLine(total);
Console.WriteLine(scores[2]);
```

It prints:

```text
246
91
```

## How it runs

1. `new int[3]` makes three places, each holding 0.
2. Three lines put 70, 85 and 91 into the places at 0, 1 and 2.
3. The loop runs with `i` from 0 to 2, because `i < scores.Length` stops at 3.
4. `total` becomes 70, then 155, then 246.
5. `scores[2]` reads the third value, 91.

## Common mistakes

- Using `scores[3]` in a three-place array: the last index is 2. C# stops the program with an
  `IndexOutOfRangeException`.
- Writing `i <= scores.Length`: that goes one place too far. Use `<`.
- Expecting the size to grow when you add a value: an array is fixed. Lesson 13 shows a list that grows.

## Your task

The input has two lines. The first line is a count, `n`. The second line holds `n` whole numbers separated
by single spaces. Store the numbers in an array of size `n`.

Print the numbers in reverse order, on one line, separated by single spaces. For the input below, print:

```text
6 5 4
```

For the input `3` then `4 5 6`, the numbers are 4, 5 and 6. Print nothing else.
