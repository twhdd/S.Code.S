---
slug: override-behaviour
title: Override behaviour
minutes: 10
---
A subclass can **override** a method: write a method with the same name and the same parameters in the subclass, and
Java runs the subclass version for objects of that subclass. The superclass version is still there for everything else.
This lets each kind of thing do its own sums while sharing the same method name.

By the end you can:

- write an overriding method with the same signature as the superclass method
- call the superclass version of a method with `super.`
- choose a method by the object's real class, even when the variable has the parent type

## Overriding a method

The method in the subclass must match the superclass method: same name, and same list of parameter types. The `@Override`
line above it is optional. It asks the compiler to check that you really are overriding, which catches typing mistakes.

```java fragment
class Canoe extends Item {
    @Override
    int cost(int days) {
        return 1000 + dailyPence * days;
    }
}
```

A `Canoe` charges a fixed deposit of 1000 pence on top of the daily price.

## Calling the old version with super

`super.cost(days)` runs the `cost` method of the superclass. It is useful when the new version only adds to the old one:

```java fragment
@Override
int cost(int days) {
    return super.cost(days) + 1000;
}
```

## A whole example

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

class Item {
    int dailyPence = 200;

    int cost(int days) {
        return dailyPence * days;
    }
}

class Kayak extends Item {
    @Override
    int cost(int days) {
        return super.cost(days) + 500;
    }
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        int days = Integer.parseInt(input.readLine());

        Item plain = new Item();
        Item kayak = new Kayak();
        System.out.println("Plain: " + plain.cost(days));
        System.out.println("Kayak: " + kayak.cost(days));
    }
}
```

The input is:

```text input
3
```

It prints:

```text
Plain: 600
Kayak: 1100
```

## How it runs

1. `plain` is an `Item`, so `plain.cost(3)` runs the `Item` version: 200 times 3, which is 600.
2. `kayak` is declared as `Item`, but the object is a `Kayak`. Java picks the `Kayak` version of `cost`.
3. `super.cost(3)` runs the `Item` version, which gives 600. Then 500 is added, for 1100.

## Common mistakes

- Changing the parameters in the subclass, such as `int cost(int count)` with a different type. That makes a new method, and the old one is still used.
- Writing `@Override` on a method that has no superclass method to override. The compiler says `method does not override or implement a method from a supertype`.
- Calling `super.` from outside the class that overrides the method. It can only be used inside the subclass.

## Your task

Read one line: an item's name and a number of days, separated by a space. Use three kinds of item:

- `bike` is a `Bike`, with daily price 500 and no deposit. Its name prints as `Bike`.
- `canoe` is a `Canoe`, with daily price 400 and a fixed deposit of 1000 pence. Its name prints as `Canoe`.
- Any other name is a plain `Item`, with daily price 300. Its name prints as typed.

Print one line: `NAME for N days: COST`. Choose the cost by the kind of item, using an overriding method where one is needed.
For the input `canoe 3`, the output is:

```text
Canoe for 3 days: 2200
```

Print nothing else.
