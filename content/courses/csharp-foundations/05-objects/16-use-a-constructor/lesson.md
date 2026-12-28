---
slug: use-a-constructor
title: Give an object its values when it is made
minutes: 10
---
A **constructor** is a special method that runs once, when `new` makes an object. It has the same name as the
class and no return type. Its parameters are the values the object needs before anyone uses it.

By the end you can:

- write a constructor that stores values in an object's fields
- make objects that start with different values

## Setting values on creation

Inside a constructor, `this.Width` is the field of the object being made. A parameter with the same name as
the field would hide it, so `this.` says which one is meant.

```csharp
using System;

var mug = new Mug("tea", 250);
Console.WriteLine($"{mug.Drink} {mug.Millilitres}");

class Mug
{
    public string Drink;
    public int Millilitres;

    public Mug(string drink, int millilitres)
    {
        this.Drink = drink;
        this.Millilitres = millilitres;
    }
}
```

It prints:

```text
tea 250
```

## How it runs

1. `new Mug("tea", 250)` calls the constructor with `drink` set to `"tea"` and `millilitres` to 250.
2. The constructor stores both values in the new object's fields.
3. Each `new Mug(...)` makes a new object, so two mugs can hold different drinks.
4. The `WriteLine` reads the two fields of that one object.

## Common mistakes

- Forgetting to store the parameter: the field keeps its starting value, which is 0 for a number and `null` for text.
- Writing a return type such as `void` before the constructor: it is then an ordinary method, not a constructor.
- Calling `new Mug()` without the values: the compiler says no argument is given for a required parameter.

## Your task

Read a line with two whole numbers, the width and height of a rectangle, separated by a space.

Make a class `Rectangle` with public fields `Width` and `Height`, set by its constructor. Give it two methods,
`Area` and `Perimeter`. The perimeter is 2 times the sum of the width and height. Print two lines, `Area: N`
and `Perimeter: N`. For the input `3 4`, print:

```text
Area: 12
Perimeter: 14
```

The checks look only at what the program prints, so they cannot tell whether a constructor was used. Use one
anyway. Print nothing else.
