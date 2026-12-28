---
slug: protect-with-properties
title: Let only the object change its values
minutes: 11
---
A **property** is a field with rules. It has a `get` part, which reads the value, and optionally a `set` part,
which changes it. Putting `private` before `set` means only the class's own code can change the value.

By the end you can:

- write a property that can be read by anyone but changed only inside its class
- keep a value inside its rules by checking before a change

## Get, set and private set

`public int Size { get; }` can be read but never changed after the constructor sets it. `public int Filled {
get; private set; }` can be read from outside, and changed only by code inside the class.

The class's own methods do the checking, so every change goes through one place.

```csharp
using System;

var cup = new Cup(250);
cup.Pour(100);
cup.Pour(200);
Console.WriteLine(cup.Filled);

class Cup
{
    public Cup(int size)
    {
        Size = size;
    }

    public int Size { get; }
    public int Filled { get; private set; }

    public void Pour(int amount)
    {
        if (Filled + amount <= Size) {
            Filled += amount;
        }
    }
}
```

It prints:

```text
100
```

## How it runs

1. `new Cup(250)` sets `Size` to 250 and `Filled` starts at 0.
2. `Pour(100)` checks that 0 + 100 is not more than 250, and adds 100.
3. `Pour(200)` would make 300, which is more than 250. The `if` is false, so nothing changes.
4. `Filled` is read from outside, and it is 100.

## Common mistakes

- Making a property `public set` when the rule should hold: anyone can then break the rule.
- Checking after the change: check the new value first, then change it.
- Writing `cup.Filled = 300` from outside: the compiler says the set accessor is inaccessible.

## Your task

Read a line with two whole numbers: the capacity of a tank, and the litres to add, separated by a space.

Make a class `Tank` with a read-only `Capacity` property set by its constructor, and a `Level` property that
starts at 0 and has a private setter. Give it an `Add` method that adds the litres only when the new level would
not be more than the capacity. If it would be more, nothing is added.

Print `Level: N`, where N is the level after the add. For the input `10 4`, print:

```text
Level: 4
```

The checks look only at what the program prints, so they cannot tell whether properties were used. Print nothing else.
