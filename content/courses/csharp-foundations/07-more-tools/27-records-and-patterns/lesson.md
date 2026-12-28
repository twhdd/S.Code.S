---
slug: records-and-patterns
title: Group values and test their shape
minutes: 11
---
A **record** is a short class whose job is to hold values. You list its values in brackets, and C# writes the
constructor, the properties and a readable `ToString` for you. A **pattern** tests a value's shape, such as whether a
number is in a range, and a `switch` expression uses patterns to pick a result.

By the end you can:

- make a record and copy it with a few values changed, using `with`
- choose a result from a range of numbers with a `switch` expression

## Records and ranges

`record Sale(string Item, int Price);` is a complete record type. `new Sale("shirt", 20)` makes one, and `sale.Item` reads
a value. `with` makes a copy with one or more values changed, and the original is left alone.

A relational pattern such as `< 10` matches a number that is below 10. The `_` at the end matches anything left.

```csharp
using System;

var sale = new Sale("shirt", 20);
var cheaper = sale with { Price = 15 };
Console.WriteLine(sale.Item);
Console.WriteLine(cheaper.Price);
Console.WriteLine(Band(cheaper.Price));
Console.WriteLine(Band(sale.Price));

static string Band(int price) => price switch
{
    < 10 => "cheap",
    < 50 => "fair",
    _ => "premium"
};

record Sale(string Item, int Price);
```

It prints:

```text
shirt
15
fair
fair
```

`static` before a method says it uses none of the variables around it, only what is passed in.

## How it runs

1. `new Sale("shirt", 20)` makes a record with `Item` set to `shirt` and `Price` set to 20.
2. `with { Price = 15 }` makes a second record with the same item and a price of 15. The first is unchanged.
3. `Band` checks the price against each pattern from the top. 15 is not below 10, but it is below 50, so it is `fair`.
4. `Band(sale.Price)` also gives `fair`, because 20 is between 10 and 49.

## Common mistakes

- Trying to change a record's value with `=`: records are read-only, so use `with` to make a copy.
- Writing the patterns in the wrong order: the first match wins, so `_` must come last.
- Placing the static method after the record type: C# needs the statements and methods before any type declaration.

## Your task

Read one line with an item name and a whole-number price, separated by a space. Make a record for the item. Print two lines:

1. `item: band`, where band is for the original price.
2. `Discounted: band`, where the discounted price is 9 tenths of the price, rounded down (the price times 9, divided by 10), and
   the band is for that price.

Bands: `cheap` below 10, `fair` from 10 up to 49, and `premium` for 50 or more. For the input `desk 10`, the discounted price is 9,
so print:

```text
desk: fair
Discounted: cheap
```

The checks look only at what the program prints, so they cannot tell whether a record or a pattern was used. Use one anyway.
Print nothing else.
