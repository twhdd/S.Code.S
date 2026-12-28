---
slug: promise-with-interfaces
title: Promise a method, then keep the promise
minutes: 11
---
An **interface** is a list of methods that a class promises to write. A class says it follows an interface with
a colon, as in `class Book : IPriced`, and then it must write every method the interface lists. Names of
interfaces start with `I` by convention.

By the end you can:

- write an interface and a class that follows it
- use a list of interface type to handle different classes the same way

## A promise two classes keep

Two classes can follow the same interface and be used through it. The loop below does not need to know
which class each item is.

```csharp
using System;
using System.Collections.Generic;

var items = new List<IPriced> { new Book(100), new Pen(5) };
int total = 0;
foreach (IPriced item in items) {
    total += item.TotalPrice();
}
Console.WriteLine(total);

interface IPriced
{
    int TotalPrice();
}

class Book : IPriced
{
    public Book(int price)
    {
        Price = price;
    }

    public int Price { get; }

    public int TotalPrice()
    {
        return Price + Price / 10;
    }
}

class Pen : IPriced
{
    public Pen(int price)
    {
        Price = price;
    }

    public int Price { get; }

    public int TotalPrice()
    {
        return Price;
    }
}
```

It prints:

```text
115
```

`new List<IPriced> { new Book(100), new Pen(5) }` makes a list that already holds the two items in the braces.

## How it runs

1. The list holds two items, both typed as `IPriced`. The list does not care what class each one is.
2. For the `Book`, `TotalPrice` adds a tenth: 100 plus 10 is 110.
3. For the `Pen`, `TotalPrice` returns 5 unchanged.
4. The loop adds both results, 110 and 5, to get 115.

## Common mistakes

- Leaving out a method from the interface: the compiler says the class does not implement it.
- Writing the method with a different return type from the interface: that is not a match.
- Expecting an interface to hold any values: it lists methods only, and the data stays in each class.

## Your task

The input has two parts. The first line is a count, `n`, of at least 1. Each of the next `n` lines holds a kind,
`book` or `pen`, a space, and a whole-number price.

Make an interface `IPriced` with a method `TotalPrice`. A book's total is its price plus a tenth of it, rounded
down. A pen's total is its price. Store each item in a list of `IPriced`, then print the sum of the totals on one
line:

```text
Total: N
```

For the input `1` then `book 9`, the total is 9, since a tenth of 9 rounds down to 0. The checks look only at what
the program prints, so they cannot tell whether an interface was used. Use one anyway. Print nothing else.
