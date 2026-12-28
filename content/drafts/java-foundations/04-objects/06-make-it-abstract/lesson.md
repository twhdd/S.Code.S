---
slug: make-it-abstract
title: Make it abstract
minutes: 10
---
An **abstract** class is a class that can be extended but never made into an object on its own. It can list an
**abstract method**: a method with no body, which every subclass must write. Use abstract classes when the parent
describes a kind of thing that has no useful plain version, such as "a hire item" when every real item is a specific kind.

By the end you can:

- write an abstract class with an abstract method
- write a subclass that gives the abstract method a body
- explain why `new` on an abstract class does not compile

## Abstract classes and methods

Put `abstract` before the class name and before a method that has no body. The line ends with a semicolon, not braces.

```java fragment
abstract class Item {
    String name;

    abstract int cost(int days);
}
```

Each subclass must write `cost`, with its own body:

```java fragment
class Helmet extends Item {
    Helmet() {
        name = "Helmet";
    }

    int cost(int days) {
        return 300;
    }
}
```

If a subclass leaves out an abstract method, the compiler says `Bike is not abstract and does not override abstract method
cost(int) in Item`. The subclass is then abstract too, or it must write the method.

## Why not new Item()?

An abstract class has no complete definition of its methods, so Java will not make one. `new Item()` fails with
`Item is abstract; cannot be instantiated`. You make a `Bike` or a `Helmet` instead, and store it in an `Item` variable.

## A whole example

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

abstract class Shape {
    abstract int sides();
}

class Triangle extends Shape {
    int sides() {
        return 3;
    }
}

class Square extends Shape {
    int sides() {
        return 4;
    }
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String shape = input.readLine();

        Shape chosen;
        if (shape.equals("square")) {
            chosen = new Square();
        } else {
            chosen = new Triangle();
        }
        System.out.println(shape + " has " + chosen.sides() + " sides");
    }
}
```

The input is:

```text input
square
```

It prints:

```text
square has 4 sides
```

## How it runs

1. `shape` holds the text `square`, so the `if` test is true.
2. `new Square()` makes an object, and `chosen` holds it. The variable's type is `Shape`, which is abstract.
3. `chosen.sides()` runs the `Square` version of `sides`, which returns 4.
4. The `println` prints the name and the count.

## Common mistakes

- Writing `new Item()` on an abstract class. The compiler says `Item is abstract; cannot be instantiated`.
- Leaving out an abstract method in a subclass. The compiler names the method and the class that asks for it.
- Writing a body after an abstract method, such as `abstract int cost(int days) { return 0; }`. An abstract method has no body, so the compiler says `abstract methods cannot have a body`.

## Your task

Read one line: an item's name and a number of days, separated by a space. Items are:

- `bike`: a `Bike` costing 500 a day
- `canoe`: a `Canoe` costing a deposit of 1000 plus 400 a day
- `helmet`: a `Helmet` costing a flat 300, however many days

Make the right object for the name, and store it in a variable of type `Item`. Print one line,
`NAME for N days: COST`, using the name the object gives. Any other name prints `Unknown item`. The name
of each object is capitalised: `Bike`, `Canoe` or `Helmet`.

Every item class must extend the abstract `Item` class and give its own `cost` method.

For the input `canoe 3`, the output is:

```text
Canoe for 3 days: 2200
```

Print nothing else.
