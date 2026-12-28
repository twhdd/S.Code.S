---
slug: write-a-generic
title: Write one class for many types
minutes: 11
---
A **generic** class has a type that you fill in when you use it. `Pile<T>` describes a pile of items where `T` is
the kind of item. `new Pile<int>()` makes a pile of whole numbers, and `new Pile<string>()` makes a pile of text.
One class serves both, so you do not write a copy for each type.

By the end you can:

- write a generic class with a type parameter `T`
- use the same class for two different types

## One class, any type

`T` is a placeholder. Inside the class you write `T` wherever the item's type goes. The class here keeps its items
in a `List<T>`, which is a list of the same type. A pile works last in, first out: `Pop` gives back the item that was
added most recently.

```csharp
using System;
using System.Collections.Generic;

var letters = new Pile<string>();
letters.Push("a");
letters.Push("b");
Console.WriteLine(letters.Pop());
Console.WriteLine(letters.Pop());

class Pile<T>
{
    private readonly List<T> items = new List<T>();

    public int Count => items.Count;

    public void Push(T item)
    {
        items.Add(item);
    }

    public T Pop()
    {
        T last = items[items.Count - 1];
        items.RemoveAt(items.Count - 1);
        return last;
    }
}
```

It prints:

```text
b
a
```

The class keeps its items in a `List<T>`, which is why the file starts with `using System.Collections.Generic;`.

Two shorthands appear here. `readonly` means the field is given its list once and never points at another.
`public int Count => items.Count;` is a property that only returns what follows `=>`.

## How it runs

1. `new Pile<string>()` makes a pile whose items are text.
2. `Push("a")` and `Push("b")` add the two items, so `b` is on top.
3. `Pop()` removes the top item, `b`, and returns it. Then `Pop()` returns `a`.
4. The same `Pile<T>` code would work for `Pile<int>` with no changes.

## Common mistakes

- Using a type name in place of `T` inside the class: the class then works for one type only.
- Popping from an empty pile: the program stops with an exception. Check `Count` before you pop.
- Forgetting `using System.Collections.Generic;`: the compiler does not know `List`.

## Your task

Read one line of whole numbers, separated by single spaces. It may be empty. Push each number onto a `Pile<int>` in
the order they are read. Then pop every number and print each one on its own line, until the pile is empty.

For the input `1 2 3`, print:

```text
3
2
1
```

If the line is empty, print nothing. The checks look only at what the program prints, so they cannot tell whether a
generic class was used. Write one anyway. Print nothing else.
