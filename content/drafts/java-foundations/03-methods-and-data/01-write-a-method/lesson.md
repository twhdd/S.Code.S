---
slug: write-a-method
title: Write a method
minutes: 9
---
A **method** is a named block of code that you can run from somewhere else. Instead of writing the same lines twice,
you write them once in a method and call it by name. A method can take **parameters**, which are named inputs
written inside its brackets.

By the end you can:

- write a method with parameters that prints something
- call the method from `main`, with values for its parameters
- make a method choose between two messages with `if`

## Declaring and calling

A method has a return type, a name, and its parameters in brackets. `void` means the method gives nothing back.
The lines inside the braces run each time the method is called.

```java fragment
static void greet(String name) {
    System.out.println("Hello, " + name + "!");
}
```

The word `static` is needed here, because `main` is `static` too. Chapter 4 explains why. For now, write
`static` in front of every method you add to `Main`.

The values you pass in are the **arguments**. The call `greet("Ana")` gives `"Ana"` to the parameter `name`.

## A whole example

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    static void greet(String name) {
        System.out.println("Hello, " + name + "!");
    }

    static void farewell(String name) {
        System.out.println("Goodbye, " + name + ".");
    }

    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String name = input.readLine();

        greet(name);
        farewell(name);
    }
}
```

The input is:

```text input
Ana
```

It prints:

```text
Hello, Ana!
Goodbye, Ana.
```

## How it runs

1. `main` reads the line `Ana` into `name`.
2. `greet(name)` jumps to `greet`, where the parameter `name` holds `Ana`. It prints `Hello, Ana!`.
3. When `greet` ends, Java comes back to `main` on the next line.
4. `farewell(name)` does the same with its own code, and prints `Goodbye, Ana.`

## Common mistakes

- Calling a method that does not exist, or with the wrong spelling. The compiler says `cannot find symbol`.
- Passing the wrong number of values. For `greet`, the call `greet()` gives `method greet in class Main cannot be applied to given types`.
- Leaving out the `static` word on a method that `main` calls. The compiler says `non-static method ... cannot be referenced from a static context`.

## Your task

Read one line with a plant's name and the number of days since it was last watered, separated by a space.
Write a method `describe` that takes the name and the days, and prints one line:

- `NAME: water now` when the days are 5 or more
- `NAME: days until water: N` otherwise, where N is 5 minus the days

For the input `fern 3`, the output is:

```text
fern: days until water: 2
```

Call `describe` from `main` with the two values from the input. Print nothing else.
