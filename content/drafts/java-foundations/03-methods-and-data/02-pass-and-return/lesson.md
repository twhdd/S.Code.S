---
slug: pass-and-return
title: Pass and return
minutes: 10
---
A method can give a value back to the code that called it. The method's return type says what kind of value comes back,
such as `int` or `boolean`, and the `return` line gives it. The caller can then store the value, or use it straight away
in a sum or in a `println`.

By the end you can:

- write a method that returns an `int` or a `boolean`
- use the returned value in a `println` or a variable
- explain why a change to a parameter does not change the caller's variable

## Returning a value

`return` ends the method and sends the value back. A method with a return type other than `void` must return a value on
every path through it.

```java fragment
static int bonusPoints(int pence) {
    return pence / 100;
}
```

Calling `bonusPoints(2550)` gives `25`. The `int` in front of the name tells Java that the call is a whole number,
so it can be used where a number is wanted.

## Copies, not the original

An `int` parameter is a copy of the value passed in. Changing it inside the method does not change the variable the
caller used. That is why a method returns its result, rather than changing a variable it was given.

```java fragment
static boolean isLongStay(int nights) {
    return nights >= 7;
}
```

A method can return a `boolean` in the same way. Its return type is `boolean`, and its `return` line gives `true` or `false`.

## A whole example

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    static int bonusPoints(int pence) {
        return pence / 100;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        int spent = Integer.parseInt(input.readLine());

        int points = bonusPoints(spent);
        System.out.println("Points: " + points);
    }
}
```

The input is:

```text input
2550
```

It prints:

```text
Points: 25
```

## How it runs

1. `main` reads `2550` and turns it into the number `2550`.
2. `bonusPoints(spent)` gives its parameter `pence` the value `2550`.
3. `pence / 100` is `25`, because whole-number division drops the rest. `return` sends `25` back.
4. `points` stores `25`, and the `println` prints it after its label.

## Common mistakes

- Leaving out `return` in a method with an `int` return type. The compiler says `missing return statement`.
- Returning a value from a `void` method. The compiler says `incompatible types: unexpected return value`.
- Printing inside the method and then trying to store its result. A method that only prints gives nothing back to store.

## Your task

Read one whole number: the minutes a car was parked. Write a method `feeFor` that takes the minutes and returns
the fee in pence. The rules are:

- 0 minutes costs nothing.
- Each hour started costs 100. Any time past a full hour starts another hour, so 1 minute costs 100 and 61 minutes costs 200.

Call `feeFor` from `main`, and print one line: `Fee: N`, where N is the fee.

For the input `130`, the output is:

```text
Fee: 300
```

Print nothing else.
