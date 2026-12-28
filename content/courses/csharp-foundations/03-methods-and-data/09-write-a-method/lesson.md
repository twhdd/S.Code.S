---
slug: write-a-method
title: Name a job and reuse it
minutes: 10
---
A **method** is a block of code with a name. You write it once and call it by name whenever you need it.
A method can take values in, called **parameters**, and can give one value back.

By the end you can:

- write a method with parameters and a `return` value
- call a method from the main part of a program

## Writing and calling

A method says what it returns, then its name, then its parameters in brackets. The block after it does the
work. `return` gives a value back to the caller.

```csharp
using System;

Console.WriteLine(Doubled(4));
Console.WriteLine(Label("tea"));

int Doubled(int number)
{
    return number * 2;
}

string Label(string word)
{
    return word + "!";
}
```

It prints:

```text
8
tea!
```

## How it runs

1. `Doubled(4)` calls the method with `number` set to 4.
2. The method returns `4 * 2`, which is 8, and `WriteLine` prints it.
3. `Label("tea")` runs the second method with `word` set to `"tea"` and returns `"tea!"`.
4. Writing a method below the main code is allowed. C# still reads the whole file before it runs.

C# wraps the statements of a file in an entry point, as lesson 1 said. A method written among them is a
**local function**. It works the same way as any method, and lesson 15 shows methods inside classes.

## Common mistakes

- Forgetting the return type, such as `int`: the compiler then reports a syntax error, because a method must say what it gives back.
- Missing `return`: a method that promises an `int` and returns nothing does not compile.
- Writing `Doubled 4` without brackets: a method is always called with `(` and `)`.

## Your task

Read one whole number, the minutes a car is parked. Write a method `Fee` that takes the minutes and returns
the fee. Each started hour costs 2, so any time from 1 to 60 minutes costs 2, and 61 to 120 minutes costs 4. Each further started hour adds 2 more, so 121 to 180 minutes costs 6.
Zero minutes costs nothing.

Then print the fee on one line, as `Fee: N`. For the input `90`, print:

```text
Fee: 4
```

Print nothing else.
