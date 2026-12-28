---
slug: pass-code-with-delegates
title: Pass a rule into a method
minutes: 11
---
A **delegate** is a type that stands for a method, so a rule can be passed around like a value. `Func<int, int>`
is a delegate type for a method that takes one `int` and gives back an `int`. A **lambda** such as `x => x + 3`
is a short unnamed method that can be stored in such a variable.

By the end you can:

- store a method, or a lambda, in a `Func` variable and call it
- choose a rule at run time and apply it to a list of values

## Methods as values

The name of a method can be assigned to a `Func` variable, as long as the method has the same shape. A lambda is
written where the method would be. `x` is the parameter, and the value after `=>` is what it gives back.

```csharp
using System;

int Twice(int number)
{
    return number * 2;
}

Func<int, int> rule = Twice;
Console.WriteLine(rule(5));
Func<int, int> plusThree = x => x + 3;
Console.WriteLine(plusThree(5));
```

It prints:

```text
10
8
```

## How it runs

1. `Twice` is an ordinary method. The variable `rule` is given the method by its name, not with brackets.
2. `rule(5)` calls `Twice` with 5, which gives 10.
3. `plusThree` holds a lambda. `plusThree(5)` runs `x + 3` with `x` set to 5, which gives 8.
4. Both variables are called the same way, so the caller does not need to know which rule it has.

## Common mistakes

- Writing brackets after the method name when you assign it: `Twice()` calls the method. Write `Twice` to give it away.
- Using a rule with a different shape: `Func<int, int>` needs exactly one `int` in and one `int` out.
- Forgetting `using System;`: `Func` lives in that namespace.

## Your task

The input is one line. The first word is a rule name, and the rest are whole numbers, separated by single spaces.

- `double` doubles each number.
- `square` multiplies each number by itself.
- `negate` changes the sign of each number.

Choose the rule with a `Func<int, int>` variable, apply it to every number, and print the results on one line, separated
by single spaces. For the input `double 1 2 3`, print:

```text
2 4 6
```

The checks look only at what the program prints, so they cannot tell whether a delegate was used. Use one anyway. Print
nothing else.
