---
slug: inherit-a-class
title: Inherit a class
minutes: 10
---
A class can **extend** another class. The new class, called the subclass, gets every field and method of the old one,
called the superclass, without writing them again. Then it adds what is different about it. Inheritance means
"is a kind of": a `Bike` is a kind of `Item`.

By the end you can:

- write a subclass with `extends`, and add a field or a constructor to it
- use the fields and methods of the superclass on a subclass object
- store a subclass object in a variable of the superclass type

## Extending a class

The word `extends` links the two classes. In this example, `Bike` gets `name`, `dailyPence` and `cost` from `Item`.

```java fragment
class Item {
    String name;
    int dailyPence;

    int cost(int days) {
        return dailyPence * days;
    }
}

class Bike extends Item {
    Bike() {
        name = "Bike";
        dailyPence = 500;
    }
}
```

`Bike` does not write `cost`, yet `new Bike().cost(3)` works, because it inherits the method from `Item`.

## A variable of the parent type

A variable can have the type of the superclass and hold a subclass object. `Item hire = new Bike();` is allowed, since a
`Bike` is an `Item`. Then `hire.cost(3)` runs the `cost` method that `Item` has.

## A whole example

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

class Item {
    String name;
    int dailyPence;

    int cost(int days) {
        return dailyPence * days;
    }
}

class Bike extends Item {
    Bike() {
        name = "Bike";
        dailyPence = 400;
    }
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        int days = Integer.parseInt(input.readLine());

        Item hire = new Bike();
        System.out.println(hire.name + " for " + days + " days: " + hire.cost(days));
    }
}
```

The input is:

```text input
2
```

It prints:

```text
Bike for 2 days: 800
```

## How it runs

1. `new Bike()` runs the `Bike` constructor, which sets `name` to `Bike` and `dailyPence` to 400.
2. The variable `hire` has the type `Item`, and holds the `Bike` object.
3. `hire.name` reads the field that `Bike` got from `Item`.
4. `hire.cost(2)` runs the method inherited from `Item`, which gives 400 times 2, or 800.

## Common mistakes

- Forgetting `extends`. Then `Bike` has no link to `Item`, and the compiler says `cannot find symbol` for `dailyPence`.
- Trying to read a field the superclass keeps private. The subclass cannot read it either; lesson 3 of this chapter covered `private`.
- Writing `Bike bike = new Item();`. An `Item` is not always a `Bike`, so the compiler says `incompatible types`.

## Your task

Read one line: an item's name and a number of days, separated by a space. Make an `Item` object for the item, and set
its name and daily price. Then print the cost.

- If the name is `bike`, use a `Bike` object (inherits the cost, daily price 500). Print its name as `Bike`.
- Any other name uses a plain `Item`, with a daily price of 300. Print the name as it was typed.

Print one line: `NAME for N days: COST`. For the input `bike 3`, the output is:

```text
Bike for 3 days: 1500
```

Print nothing else.
