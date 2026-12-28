---
slug: raise-an-event
title: Tell listeners when something changes
minutes: 11
---
An **event** lets a class announce that something happened, without knowing who is listening. Other code subscribes
to the event with `+=`, and the class calls `Invoke` to tell every subscriber at once. A subscriber is a method that
matches the event's type, such as a lambda with `(sender, args)` as its two parameters.

By the end you can:

- declare an event in a class and raise it when a value changes
- subscribe to an event and react to it from outside the class

## Declaring and raising

`public event EventHandler Changed;` declares the event. The `?.` operator in `Changed?.Invoke(...)` calls `Invoke` only
when someone has subscribed. Without `?.`, the program would stop when nobody is listening.

```csharp
using System;

var counter = new Counter();
counter.Changed += (sender, args) => Console.WriteLine($"Now {counter.Total}");
counter.Add(5);
counter.Add(-2);

class Counter
{
    public int Total { get; private set; }
    public event EventHandler Changed;

    public void Add(int amount)
    {
        Total += amount;
        Changed?.Invoke(this, EventArgs.Empty);
    }
}
```

It prints:

```text
Now 5
Now 3
```

An `EventHandler` passes two things to each subscriber: who raised the event (`this`) and any extra details.
There are none here, so the class passes `EventArgs.Empty`, which stands for "no details".

## How it runs

1. `counter.Changed += ...` adds a lambda to the list of subscribers. Nothing runs yet.
2. `Add(5)` changes `Total` to 5, then raises `Changed`.
3. The subscriber runs and prints the current total, 5.
4. `Add(-2)` changes `Total` to 3, raises the event again, and the subscriber prints 3.

## Common mistakes

- Raising the event before the value changes: the subscriber then reads the old total.
- Forgetting `?.` when nobody is listening: the event is null, and the program stops with a `NullReferenceException`.
- Subscribing with `=` instead of `+=`: from outside the class the compiler refuses it (CS0070). Inside the class it would replace every other subscriber, so use `+=`.

## Your task

Read one line of whole numbers, separated by single spaces. Make a counter that starts at 0 and has an event that
announces when its total changes. Add each number to the counter in order. Each time the total changes, the
subscriber prints one line, `Total: N`, with the new total.

For the input `3 4 -2`, print:

```text
Total: 3
Total: 7
Total: 5
```

The checks look only at what the program prints, so they cannot tell whether an event was used. Use one anyway. Print
nothing else.
