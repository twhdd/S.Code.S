---
slug: inherit-a-class
title: Build a new class on an old one
minutes: 11
---
A class can **inherit** from another. The new class, the **derived** class, gets every field and method of the
**base** class, and can add its own. Write the base class name after a colon: `class ChildSeat : Seat`.

By the end you can:

- make a derived class that reuses a base class's methods
- pass a value up to the base class's constructor with `base(...)`

## Reuse and extend

Use inheritance when one kind of thing is a more specific form of another, such as a child seat being a seat.
The derived class's constructor must set up the base part first. `: base(value)` passes a value to the base
constructor, and that runs before the derived constructor's own lines.

```csharp
using System;

var seat = new ChildSeat(40);
Console.WriteLine(seat.Total(3));

class Seat
{
    public Seat(int price)
    {
        Price = price;
    }

    public int Price { get; }

    public int Total(int count)
    {
        return Price * count;
    }
}

class ChildSeat : Seat
{
    public ChildSeat(int adultPrice) : base(adultPrice / 2)
    {
    }
}
```

It prints:

```text
60
```

## How it runs

1. `new ChildSeat(40)` runs the `ChildSeat` constructor with `adultPrice` set to 40.
2. `base(adultPrice / 2)` passes 20 to the `Seat` constructor, which stores it in `Price`.
3. `seat.Total(3)` is not written in `ChildSeat`, but the object has it because `Seat` does.
4. The method multiplies the inherited `Price` by 3, which gives 60.

## Common mistakes

- Leaving out `base(...)` when the base constructor needs a value: the compiler says no argument is given for a required parameter of the base constructor.
- Writing a derived class that copies the base's code: change the base class instead, and every derived class gets the change.
- Using inheritance for things that are not really a kind of another: a car is not a kind of engine.

## Your task

Read one line with two whole numbers: an adult ticket price, and the number of children.

Use a base class `Ticket` with a `Price` property and a `Total` method that multiplies the price by a count. Make a
derived class `ChildTicket` whose price is the adult price divided by 2, rounded down. Print one line:
`Child total: N`, the total for the children.

For the input `9 2`, the child price is 4 (9 divided by 2, rounded down), so print:

```text
Child total: 8
```

The checks look only at what the program prints, so they cannot tell whether inheritance was used. Use it anyway.
Print nothing else.
