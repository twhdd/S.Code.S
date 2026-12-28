---
slug: grow-a-list
title: Keep a list that grows
minutes: 10
---
A `List<T>` holds any number of values of one type. The `T` is the type of each item: `List<int>` holds
whole numbers and `List<string>` holds text. Unlike an array, a list grows when you add to it.

By the end you can:

- make a list, add items to it and count them
- visit every item with `foreach`

## Lists and loops

A list needs `using System.Collections.Generic;` at the top of the file. `Add` puts an item at the end.
`Count` gives how many items there are. `foreach` visits each item in order, and the loop variable has the
type of one item.

```csharp
using System;
using System.Collections.Generic;

var shopping = new List<string>();
shopping.Add("Milk");
shopping.Add("Eggs");
shopping.Add("Bread");

Console.WriteLine($"Items: {shopping.Count}");
foreach (string item in shopping) {
    Console.WriteLine(item);
}
```

It prints:

```text
Items: 3
Milk
Eggs
Bread
```

## How it runs

1. `new List<string>()` makes an empty list that can hold text.
2. Each `Add` puts one item on the end. After three calls the list has three items.
3. `Count` is 3, so the first line prints `Items: 3`.
4. The `foreach` loop takes `Milk`, then `Eggs`, then `Bread`, in the order they were added.

## Common mistakes

- Using `list[3]` on a list of three: like an array, the last index is 2. Use `Count` to check the size.
- Forgetting `using System.Collections.Generic;`: the compiler does not know the name `List`.
- Changing a list while you loop over it with `foreach`: C# stops with an error. Collect the changes and make them after the loop.

## Your task

Read one line of whole numbers separated by single spaces. Keep the even numbers, in the order they came,
in a list. Numbers can be negative or zero, and zero is even.

Print `Evens: N`, where N is the number kept, then print each kept number on its own line. For the input
`1 2 3 4 5 6`, print:

```text
Evens: 3
2
4
6
```

If no number is even, print `Evens: 0` and nothing else. Print nothing else.
