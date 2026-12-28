---
slug: pass-and-return
title: Pass several values in and get one back
minutes: 10
---
A method can take more than one parameter. Separate them with commas. A method can also give nothing back:
its return type is `void`, and it prints or changes things instead.

By the end you can:

- write a method with two parameters and a return value
- write a `void` method that does its work without returning anything

## Parameters and results

The values passed in are copies. Changing a parameter inside the method does not change the variable the
caller used. A variable made inside a method exists only until that method ends.

```csharp
using System;

Console.WriteLine(Larger(3, 8));
ShowArea(4, 2);

int Larger(int first, int second)
{
    if (first > second) {
        return first;
    }
    return second;
}

void ShowArea(int width, int height)
{
    int area = width * height;
    Console.WriteLine($"Area {area}");
}
```

It prints:

```text
8
Area 8
```

## How it runs

1. `Larger(3, 8)` sets `first` to 3 and `second` to 8.
2. The `if` test is false, so the method returns `second`, which is 8.
3. `ShowArea(4, 2)` sets `width` to 4 and `height` to 2. It has no `return`, because `void` gives nothing back.
4. `area` is created inside `ShowArea` and disappears when the method ends.

## Common mistakes

- Passing the values in the wrong order: the first value goes to the first parameter. Read the signature.
- Writing `return` with a value in a `void` method: the compiler says the method cannot return a value.
- Using a variable from one method inside another: the name is not known there, so the compiler complains.

## Your task

Read a line with two whole numbers, `a` and `b`, separated by a space. Write two methods:

- `Larger` gives back the bigger of the two numbers.
- `Gap` gives back how far apart they are, as a positive number. Take the smaller from the larger.

Print two lines: `Larger: N`, then `Gap: N`. For the input `3 9`, print:

```text
Larger: 9
Gap: 6
```

Print nothing else.
