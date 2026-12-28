---
slug: define-a-class
title: Describe a kind of thing
minutes: 11
---
A **class** is a description of a kind of thing. It lists the values that each thing of that kind holds, and
the actions it can do. An **object** is one thing made from the description, with `new`.

By the end you can:

- write a class with fields and a method
- make an object from a class and use its fields and method

## Fields and methods

A **field** is a value kept inside the object, such as `Width`. A **method** is an action the object can
do, such as `Capacity()`. Both are written inside the class braces. The word `public` lets the code outside
the class use them.

The class is written after the main statements of the file, as in the example. Each object has its own
fields, so two shelves can have different widths.

```csharp
using System;

var shelf = new Shelf();
shelf.Width = 80;
shelf.Rows = 4;
Console.WriteLine(shelf.Capacity());

class Shelf
{
    public int Width;
    public int Rows;

    public int Capacity()
    {
        return Width * Rows;
    }
}
```

It prints:

```text
320
```

## How it runs

1. `new Shelf()` makes one shelf object. Its fields start at 0.
2. `shelf.Width = 80` and `shelf.Rows = 4` set the fields of that one object.
3. `shelf.Capacity()` runs the method, which reads the same object's fields and returns 320.
4. The class description itself is never run. Only objects made from it are used.

## Common mistakes

- Forgetting `new`: `var shelf = Shelf();` does not compile, because a class is not a method.
- Putting a class before the main statements: C# requires the statements first, then the classes.
- Leaving out `public` on a field the main code uses: the compiler says it is inaccessible.

## Your task

Read one line with two whole numbers, the width and height of a garden, separated by a space.

Make a class `Garden` with two public fields, `Width` and `Height`, and a method `Area` that returns the width
times the height. Make a garden from the input and print:

```text
Garden area: 12
```

For the input `3 4`, print `Garden area: 12`. The checks look only at what the program prints, so they cannot
tell whether you used a class. Use one anyway: that is what this lesson is for. Print nothing else.
