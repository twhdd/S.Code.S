---
slug: read-input
title: Read a line that you type
minutes: 10
---
Until now every program knew its values in advance. `Console.ReadLine()` waits for the person to type a
line and then gives back what they typed, as text. It is a `string`.

By the end you can:

- read a line of input into a variable
- cut a line into parts and turn a part into a whole number

## Reading and cutting

`Split(' ')` cuts a line at every space and gives back the pieces in an array. An array holds a row of
values, and you pick one with a number in square brackets. The first piece is `parts[0]`. Arrays are
explained in lesson 11.

`int.Parse` turns text such as `"5"` into the whole number 5. It fails on text that is not a number, which
lesson 21 deals with.

```csharp fragment
string line = Console.ReadLine();
string[] parts = line.Split(' ');
int count = int.Parse(parts[1]);
```

Here is a whole program. The text after the program is the input it reads.

```csharp
using System;

string line = Console.ReadLine();
string[] parts = line.Split(' ');
string name = parts[0];
int count = int.Parse(parts[1]);
int price = int.Parse(parts[2]);
Console.WriteLine($"{name}: {count * price}");
```

```text input
pen 2 5
```

```text
pen: 10
```

## How it runs

1. `ReadLine()` waits for input and returns the line `pen 2 5`.
2. `Split(' ')` cuts it at the spaces into `"pen"`, `"2"` and `"5"`.
3. `parts[0]` is `"pen"`, which is kept as the name.
4. `int.Parse(parts[1])` turns `"2"` into the whole number 2, and the price into 5.
5. The line prints the name, then the count times the price.

As in lesson 1, C# wraps these statements in an entry point for you.

## Common mistakes

- Starting at `parts[1]` for the name: the numbering starts at 0, so the first piece is `parts[0]`.
- Passing the number as text to a sum: `int.Parse` must turn `"2"` into a number first.
- Adding a question such as `Enter a name:` before the answer: a prompt is output, so the checks see it.

## Your task

The input is one line with three parts separated by single spaces: an item name, a count and a price. Print
the item name, a colon and a space, then the count times the price. For example, the input `apples 4 3`
prints:

```text
apples: 12
```

Print nothing else.
