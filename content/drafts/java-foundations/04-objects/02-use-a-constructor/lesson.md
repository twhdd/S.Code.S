---
slug: use-a-constructor
title: Use a constructor
minutes: 10
---
A **constructor** is a special method that runs when you make an object with `new`. It has the same name as the class
and no return type. Use it to give a new object its starting values, so that no object is ever made half-filled.

By the end you can:

- write a constructor that takes values and stores them in fields
- use `this.` to tell a field apart from a parameter with the same name
- check a value inside a constructor and fix it before it is stored

## Writing a constructor

A constructor is written like a method, but with no return type. Its parameters are the values you need at the start.

```java fragment
class Loan {
    String title;
    int daysLate;

    Loan(String title, int daysLate) {
        this.title = title;
        this.daysLate = daysLate;
    }
}
```

In `this.title = title;`, the left side `this.title` is the field of the object being made, and the right side is the
parameter. `this` means "this object". Without it, `title = title` would set the parameter to itself and the field
would stay empty.

To make a `Loan`, pass its values: `new Loan("Dune", 4)`.

## Checking values

A constructor is the right place to check a value, because every object passes through it. A value that makes no sense
can be fixed there, before any other code uses the object. Here, a book can be returned early, which gives a negative
number of days late. The fine should then be 0.

```java fragment
if (daysLate < 0) {
    this.daysLate = 0;
} else {
    this.daysLate = daysLate;
}
```

## A whole example

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

class Pass {
    String holder;
    int visits;

    Pass(String holder, int visits) {
        this.holder = holder;
        if (visits < 0) {
            this.visits = 0;
        } else {
            this.visits = visits;
        }
    }
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = input.readLine().split(" ");

        Pass pass = new Pass(parts[0], Integer.parseInt(parts[1]));
        System.out.println(pass.holder + " has " + pass.visits + " visits left");
    }
}
```

The input is:

```text input
Ruth -3
```

It prints:

```text
Ruth has 0 visits left
```

## How it runs

1. `new Pass(parts[0], ...)` calls the constructor with `Ruth` and `-3`.
2. `this.holder = holder` stores `Ruth` in the field.
3. `visits` is `-3`, which is less than 0, so the first branch stores `0` in the field.
4. The `println` reads both fields from the object and prints the line.

## Common mistakes

- Leaving out `this.` on the left of `=`, so `title = title;` changes only the parameter. The field stays empty, and the program prints `null`.
- Writing a return type on the constructor, such as `void Loan(...)`. Java then treats it as an ordinary method, and `new Loan(...)` does not compile.
- Calling `new Loan()` with no values when the class has only a constructor that takes values. The compiler says `constructor Loan in class Loan cannot be applied to given types`.

## Your task

Read one line: a borrower's name and the number of days a book is late, separated by a space. The number can be
negative if the book came back early.

Make a `Loan` object with a constructor that stores the name and the days. Store 0 days when the number is below 0.
Then print one line: `NAME: fine N`, where the fine is 50 pence for each day late, so a fine of `N` pence.

For the input `Dune 4`, the output is:

```text
Dune: fine 200
```

Print nothing else.
