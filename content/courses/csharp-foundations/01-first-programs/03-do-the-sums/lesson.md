---
slug: do-the-sums
title: Add, share and find the rest
minutes: 9
---
C# works with numbers using the same signs as a calculator. `+` adds, `-` takes away, `*` multiplies and
`/` divides. In C#, `=` puts a value into a variable. Use `+=` to add a number to a variable, as in
`cups += 2`.

By the end you can:

- use the four sums and the remainder sign `%`
- predict what a sum gives when both numbers are whole

## Whole-number division

When both numbers are `int`, `/` drops anything after the point. `17 / 5` is `3`, not `3.4`. The `%` sign
gives the part that is left over: `17 % 5` is `2`.

When one number is a `double`, C# keeps the decimal part. A `double` is written with a decimal point, such
as `2.0`.

Brackets come first, then `*` and `/` and `%`, then `+` and `-`:

```csharp
using System;

int cups = 3;
cups += 2;                  // cups is now 5
int total = cups * 4 + 10;  // the multiplication happens first
Console.WriteLine(total);
Console.WriteLine(17 / 5);  // whole-number division drops the rest
Console.WriteLine(17 % 5);  // % gives the rest
double half = 7 / 2.0;      // 2.0 is a double, so the sum keeps the decimal part
Console.WriteLine(half * 2);
```

It prints:

```text
30
3
2
7
```

## How it runs

1. `cups += 2` adds 2 to the 3 already in `cups`, so `cups` is 5.
2. `cups * 4 + 10` is `5 * 4 + 10`, so the total is 30.
3. `17 / 5` gives 3, because the 2 left over is dropped.
4. `17 % 5` gives the 2 that is left over.
5. `7 / 2.0` is 3.5, and `half * 2` gives 7. A double 7.0 prints as `7`.

As in lesson 1, C# wraps these statements in an entry point for you.

## Common mistakes

- Writing `17 / 5` and expecting `3.4`: the two numbers are both whole, so the answer is whole too.
- Writing `2 + 3 * 4` and expecting `20`: the multiplication happens first, so the answer is `14`.
- Using `%` to mean division: `%` gives the leftover, and `/` gives the answer.

## Your task

A school has two classes. Each class is split into teams of 5. For each class, print how many full teams
there are, and then how many students are left over:

- class A has 17 students
- class B has 20 students

Print these four lines, in this order, and nothing else:

```text
Teams: 3
Left over: 2
Teams: 4
Left over: 0
```
