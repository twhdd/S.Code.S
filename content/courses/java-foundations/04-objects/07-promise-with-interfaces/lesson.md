---
slug: promise-with-interfaces
title: Promise with interfaces
minutes: 10
---
An **interface** lists methods that a class promises to have, without saying how they work. A class that **implements**
an interface must write every method in it. Code that uses the interface only needs to know the promise, so one
variable can hold any class that keeps it.

By the end you can:

- write an interface with one or more method names and their types
- write a class that implements it, with each method marked `public`
- store objects of different classes in one variable of the interface type

## Writing and implementing an interface

An interface has no instance fields and no method bodies. It lists method signatures, each ending in a semicolon.

```java fragment
interface Discount {
    int apply(int pence);
}
```

A class says it keeps the promise with `implements`, and then writes each method with a body. Every method that
an interface lists must be `public` in the class, because an interface method is public. Java reports a missing
`public` as `attempting to assign weaker access privileges; was public`.

```java fragment
class MemberDiscount implements Discount {
    public int apply(int pence) {
        return pence - pence / 10;
    }
}
```

## One variable, several classes

`Discount discount = new MemberDiscount();` is allowed, because `MemberDiscount` keeps the promise. Later the variable can
hold a `NoDiscount` instead, and `discount.apply(...)` still works, because both classes promise that method.

## A whole example

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

interface Greeter {
    String greet(String name);
}

class Formal implements Greeter {
    public String greet(String name) {
        return "Good day, " + name + ".";
    }
}

class Casual implements Greeter {
    public String greet(String name) {
        return "Hi " + name + "!";
    }
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = input.readLine().split(" ");

        Greeter greeter;
        if (parts[1].equals("formal")) {
            greeter = new Formal();
        } else {
            greeter = new Casual();
        }
        System.out.println(greeter.greet(parts[0]));
    }
}
```

The input is:

```text input
Mina formal
```

It prints:

```text
Good day, Mina.
```

## How it runs

1. `parts[1]` is `formal`, so `new Formal()` is stored in `greeter`, whose type is `Greeter`.
2. `greeter.greet("Mina")` runs the `Formal` version, since the object is a `Formal`.
3. The line returned, `Good day, Mina.`, is printed.

## Common mistakes

- Leaving out `public` on the method in the class. The compiler says `attempting to assign weaker access privileges; was public`.
- Forgetting one method of the interface. The compiler says `is not abstract and does not override abstract method`, and names the method.
- Writing `new Discount()`. An interface cannot be made into an object, so the compiler says `Discount is abstract; cannot be instantiated`.

## Your task

Read one line: an amount in pence and the kind of customer, separated by a space. The kind is `member` or `none`.
Use an interface named `Discount` with one method, `int apply(int pence)`, which returns the price to pay.

- `MemberDiscount` takes off one tenth of the price, rounded down. For example 99 becomes 90, since 99 divided by 10 is 9.
- `NoDiscount` returns the price unchanged.

Store the right class in a `Discount` variable, then print one line: `Pay: N`. For the input `1000 member`, the output is:

```text
Pay: 900
```

Print nothing else.
