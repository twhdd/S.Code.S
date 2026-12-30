---
slug: define-a-class
title: Define a class
minutes: 10
---
A **class** is a blueprint for a kind of thing. It lists the data each thing holds, called **fields**, and the actions
it can do, called **methods**. An **object** is one thing made from that blueprint, with its own copy of the fields.
Use `new` to make an object from a class.

By the end you can:

- write a class with fields and a method
- make an object with `new` and store it in a variable
- call a method on an object, and read its fields with a dot

## Fields and methods

Inside the class, a field is written like a variable, with a type and a name. A method is written like the `static`
methods from chapter 3, but without `static`. A method without `static` belongs to the object, so it can read that
object's fields.

```java fragment
class Runner {
    String name;
    int totalKm;

    void addRun(int km) {
        totalKm += km;
    }
}
```

`addRun` adds to `totalKm` of the object it is called on, not to a shared value.

## Making objects

`Runner sam = new Runner();` makes a new `Runner`, stores it in `sam`, and gives it its own `name` and `totalKm`.
A second `new Runner()` makes a separate object. You change the fields with a dot: `sam.name = "Sam";`.

This class has no constructor yet, so Java gives it a plain one that takes no values. Lesson 2 of this chapter writes one of its own.

## A whole example

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

class Pool {
    int lengthsSwum;

    void swim(int lengths) {
        lengthsSwum += lengths;
    }
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = input.readLine().split(" ");

        Pool lane = new Pool();
        lane.swim(Integer.parseInt(parts[0]));
        lane.swim(Integer.parseInt(parts[1]));
        System.out.println("Lengths: " + lane.lengthsSwum);
    }
}
```

The input is:

```text input
4 6
```

It prints:

```text
Lengths: 10
```

## How it runs

1. `new Pool()` makes one object, and `lane` holds it. Its `lengthsSwum` starts at `0`.
2. `lane.swim(4)` runs `swim` on that object, so its `lengthsSwum` becomes 4.
3. `lane.swim(6)` adds 6 to the same object, so it becomes 10.
4. `lane.lengthsSwum` reads the field from the object, and `println` prints `10`.

The `Pool` class sits above `Main` in the same file. The class `Main` is the only one that must be `public`.

## Common mistakes

- Adding `static` to `swim`. The method then belongs to the class, not to one object, so the compiler says `non-static variable lengthsSwum cannot be referenced from a static context`.
- Forgetting `new`: `Pool lane;` declares a variable that holds nothing yet. Using it gives the compiler message `variable lane might not have been initialized`.
- Making a second object when you meant to use the first: `new Runner()` inside a loop gives a new, empty runner each time.

## Your task

Read one line: a runner's name, followed by the kilometres of each run, all separated by spaces. Make one
`Runner` object, record every run in it with its `addRun` method, and print one line:

`NAME ran N km`

For the input `Sam 3 5 4`, the output is:

```text
Sam ran 12 km
```

Print nothing else.
