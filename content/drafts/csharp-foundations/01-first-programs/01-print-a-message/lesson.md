---
slug: print-a-message
title: Make C# say something
minutes: 6
---
A program is a list of instructions. C# runs them from top to bottom, one at a time.

By the end you can:

- show a line of text on the screen
- write a comment that C# ignores

## Printing text

`Console.WriteLine` shows its text and then starts a new line. Text goes between quotation marks, and each
instruction ends with a semicolon (`;`):

```csharp fragment
Console.WriteLine("The kettle is on");
```

`Console` is part of the `System` library. The line `using System;` at the top lets you name it in full
only once.

Text after `//` is a **comment**. It is for people, and C# skips it.

```csharp
using System;

// Say what is happening.
Console.WriteLine("The kettle is on");
Console.Write("Two cups ");
Console.WriteLine("are ready");
```

It prints:

```text
The kettle is on
Two cups are ready
```

## How it runs

1. The first `WriteLine` shows its text and ends the line.
2. `Write` shows `Two cups ` and stays on the same line.
3. The last `WriteLine` adds `are ready` to that line and ends it.

C# puts your statements inside an entry point for you, so a small program needs nothing around them.

## Common mistakes

- Leaving out a semicolon: the compiler says `; expected` and gives the line.
- Writing `console.writeline`: capital letters matter, so C# does not know that name.
- Forgetting a quotation mark: the text never ends, and the program does not compile.

## Your task

Print these two lines, in this order, and nothing else:

```text
The engine is running
All systems go.
```
