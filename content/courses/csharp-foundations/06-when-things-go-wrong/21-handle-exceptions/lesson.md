---
slug: handle-exceptions
title: Catch an error instead of crashing
minutes: 11
---
When something goes wrong while a program runs, C# raises an **exception**. If nothing catches it, the program
stops and prints an error. A `try` block holds the code that might fail, and a `catch` block says what to do
when it does.

By the end you can:

- wrap a risky step in `try` and `catch`
- check the kind of error you catch, so other errors are not hidden

## Try and catch

`int.Parse` throws a `FormatException` when the text is not a whole number, such as `"twelve"` or `"2.5"`. If the
code inside `try` throws that exception, C# jumps straight to the matching `catch`, and the lines after the failed
step in the `try` are skipped.

```csharp
using System;

string text = Console.ReadLine();
try
{
    int number = int.Parse(text);
    Console.WriteLine($"Number: {number}");
}
catch (FormatException)
{
    Console.WriteLine("Not a whole number");
}
```

```text input
42
```

```text
Number: 42
```

When there is no line left to read, `ReadLine()` gives `null`, which means "nothing here". Writing
`Console.ReadLine() ?? ""` uses empty text instead, so `int.Parse` throws the `FormatException` you catch.

## How it runs

1. `ReadLine()` gives `42`, which is stored in `text`.
2. `int.Parse` works, so `number` is 42 and the line inside `try` prints `Number: 42`.
3. Had the input been `4a`, `int.Parse` would throw. The `catch` block would run, and the `Number` line would be skipped.

## Common mistakes

- Catching everything with a plain `catch` and hiding the real cause: name the exception you expect.
- Putting too much inside `try`: keep it to the one step that can fail, so the catch cannot hide other errors.
- Leaving the program to crash: a crash prints an error message and the check fails, so handle the error yourself.

## Your task

Read one line of text.

- If it is a whole number, print `Double: N`, where N is twice the number. Negative numbers count too.
- If it is not a whole number, print `Not a number`.

Text such as `twelve`, `2.5` and an empty line are not whole numbers. No input at all counts as not a number too. For the input `21`, print:

```text
Double: 42
```

Print nothing else.
