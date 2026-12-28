---
slug: query-with-linq
title: Ask a list questions
minutes: 11
---
LINQ is a set of methods that answer questions about a list or an array in one line. `Where` keeps the items that
pass a test, `Select` turns each item into something else, and `OrderBy` sorts them. Methods such as `Count()`,
`Sum()` and `Max()` then give one answer.

By the end you can:

- filter and count items with `Where` and `Count()`
- sort items and join them into one line

## Asking questions

Add `using System.Linq;` at the top. A test such as `n => n > 3` is a short unnamed method: `n` stands for each
item in turn, and the test says whether to keep it. Lesson 25 explains these more.

```csharp
using System;
using System.Linq;

int[] numbers = { 4, 9, 2, 7 };
Console.WriteLine(numbers.Where(n => n > 3).Count());
Console.WriteLine(numbers.Sum());
Console.WriteLine(string.Join(" ", numbers.OrderBy(n => n)));
```

It prints:

```text
3
22
2 4 7 9
```

## How it runs

1. `Where(n => n > 3)` keeps 4, 9 and 7, which are the items larger than 3. `Count()` counts them: 3.
2. `Sum()` adds all four items: 4 + 9 + 2 + 7 is 22.
3. `OrderBy(n => n)` puts the items in order from smallest to largest, giving 2, 4, 7, 9.
4. `string.Join(" ", ...)` places a space between the items and makes one line of text.

## Common mistakes

- Forgetting `using System.Linq;`: the compiler does not know the methods `Where`, `Count` and `Sum`.
- Expecting `Where` to change the list: it gives back a new sequence and leaves the original as it was.
- Calling `Count` without brackets when it is a method: write `Count()` to get the number of items.

## Your task

Read one line of whole numbers, separated by single spaces. They may be negative. Print three lines:

1. `Big: N`, where N is how many numbers are greater than 10.
2. `Sorted: ` followed by all the numbers from smallest to largest, separated by single spaces.
3. `Odd squares: N`, where N is the sum of the squares of the odd numbers. A number is odd when its remainder after
   dividing by 2 is 1 or -1, so negative odd numbers count too.

For the input `3 12 7 10 15`, print:

```text
Big: 2
Sorted: 3 7 10 12 15
Odd squares: 283
```

The checks look only at what the program prints, so they cannot tell whether LINQ was used. Use it anyway. Print
nothing else.
