---
slug: name-a-value
title: Keep values in named boxes
minutes: 8
---
A **variable** is a name that holds a value. You make one by writing its type, its name and a first value.
The type says what kind of value the variable can hold.

By the end you can:

- make variables of the four common types
- put the values of variables inside a line of text

## Types and variables

| Type | Holds | Example |
|---|---|---|
| `int` | whole numbers | `int boxes = 3;` |
| `double` | numbers that can have a decimal point | `double weight = 2.5;` |
| `string` | text, in double quotation marks | `string owner = "Ana";` |
| `bool` | `true` or `false` | `bool ready = true;` |

When the value on the right makes the type obvious, you can write `var` instead of the type. C# then
works the type out for you. `var city = "Oslo";` makes a `string`.

## Text with values inside

A string that starts with `$` can hold values in braces. C# puts each value into the text:

```csharp fragment
string owner = "Ana";
int boxes = 3;
Console.WriteLine($"{owner} has {boxes} boxes");
```

Without the `$`, the braces are printed as they are. C# writes `True` and `False` for bool values, with
capital letters.

```csharp
using System;

string owner = "Ana";
int boxes = 3;
double weight = 2.5;   // a double can hold a decimal point
bool ready = true;
var label = $"{owner} has {boxes} boxes";

Console.WriteLine(label);
Console.WriteLine(ready);
```

It prints:

```text
Ana has 3 boxes
True
```

## How it runs

1. `string owner` makes a box for text and puts `"Ana"` in it.
2. `int boxes` and `bool ready` make boxes for a whole number and a true-or-false value.
3. `double weight` makes a box for a number with a decimal point. The program never prints it, so it
   does nothing to the output.
4. `var label` makes a string. C# reads the `$"..."` text on the right and fills in `Ana` and `3`.
5. `WriteLine(label)` prints the finished sentence. `WriteLine(ready)` prints `True`.

As in lesson 1, C# wraps these statements in an entry point for you.

## Common mistakes

- Leaving out the `$`: the output shows `{owner}` instead of `Ana`.
- Writing `true` in quotation marks: `"true"` is text, so it is not the bool value `true`.
- Writing `Int` or `String` instead of `int` or `string`: C# is case-sensitive, so it does not know those names.

## Your task

Keep the name `Lena` in a string, the number `3` in an int, and `true` in a bool. Print these two lines,
in this order, and nothing else:

```text
Lena has 3 bags.
Ready: True
```
