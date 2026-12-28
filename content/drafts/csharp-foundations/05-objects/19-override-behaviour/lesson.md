---
slug: override-behaviour
title: Change one method for each kind
minutes: 11
---
A **virtual** method in a base class can be replaced in a derived class with `override`. Then a call goes to
the version that belongs to the object's real kind. An **abstract** class is a base that cannot be made with
`new`, and its **abstract** method has no body. Every derived class must write that method with `override`.

By the end you can:

- replace a method in a derived class with `override`
- write an abstract class whose methods each derived class must finish

## Virtual, override and abstract

```csharp fragment
abstract class Shape
{
    public abstract int Area();
}
```

Here `Shape` cannot be made with `new`, and `Area` must be given a body by every derived class.

The example below uses `virtual` and `override` in the ordinary way, with a base method that has a body.

```csharp
using System;

Animal[] animals = { new Animal(), new Dog() };
foreach (Animal animal in animals) {
    Console.WriteLine(animal.Sound());
}

class Animal
{
    public virtual string Sound()
    {
        return "...";
    }
}

class Dog : Animal
{
    public override string Sound()
    {
        return "Woof";
    }
}
```

It prints:

```text
...
Woof
```

The braces after `Animal[] animals =` list the items the new array starts with. A list can be started the same way.

## How it runs

1. The array holds an `Animal` and a `Dog`. The loop variable has the base type `Animal` for both.
2. `Sound()` for the first item runs the `Animal` version, which returns `...`.
3. For the `Dog`, the call runs the `override` version, which returns `Woof`.
4. The choice is made from the object's real type, not from the type the variable was declared with.

## Common mistakes

- Leaving out `override` in the derived class: the method is then hidden, and the base version still runs for a
  variable of the base type. The compiler gives a warning about it.
- Making an abstract method with a body: it must end with `;`, since the derived class writes it.
- Writing `new Shape()` for an abstract class: the compiler says it cannot be made.

## Your task

Read one line. It starts with a kind, `rectangle` or `triangle`, then two whole numbers, separated by spaces.

- For a rectangle, the two numbers are the width and height. The area is width times height.
- For a triangle, the two numbers are the base and height. The area is base times height, divided by 2, rounded down.

Write an abstract class `Shape` with an abstract `Area` method. Make a `Rectangle` and a `Triangle` that each
override `Area`. Print one line, `Area: N`. For the input `triangle 3 5`, print:

```text
Area: 7
```

The checks look only at what the program prints, so they cannot tell whether `override` was used. Use it anyway.
Print nothing else.
