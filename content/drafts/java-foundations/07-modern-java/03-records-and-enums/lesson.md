---
slug: records-and-enums
title: Records and enums
minutes: 10
---
An **enum** is a fixed list of named values, such as the three grades of a walking trail. A **record** is a small class
that only holds data: you name its parts once, and Java writes the constructor and the getters for you. Together they
keep a program's data clear, because a value such as `HARD` can only be one of the listed names.

By the end you can:

- declare an `enum` and pick one of its values with its name
- declare a `record` with its parts, and read each part by its name
- use a `switch` expression to give one result for each value of an enum

## Enums

Each value of an enum is written by name, and `Grade.HARD` is one of them. `Grade.valueOf("HARD")` finds the value with
that exact name from text, and the name must match with the same capitals.

```java fragment
enum Grade {
    EASY, MEDIUM, HARD
}
```

## Records

A record lists its parts in brackets. Java gives it a constructor that takes those parts in order, and a method for each
part with the same name, so `trail.km()` reads the `km` part.

```java fragment
record Trail(String name, int km, Grade grade) {
}
```

`new Trail("Pine", 5, Grade.EASY)` makes one, and `trail.name()` gives back `Pine`. A record stores its parts in private fields, but you never write those fields or the getters yourself.
A record has no setters, so it is made once, with its values.

## A switch expression

A `switch` can give back a value for each enum value, and the compiler checks that every value is covered:

```java fragment
String label = switch (trail.grade()) {
    case EASY -> "easy walk";
    case MEDIUM -> "steady climb";
    case HARD -> "long day";
};
```

## A whole example

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

enum Level {
    LOW, HIGH
}

record Ticket(String holder, Level level) {
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = input.readLine().split(" ");
        Ticket ticket = new Ticket(parts[0], Level.valueOf(parts[1]));

        String seat = switch (ticket.level()) {
            case LOW -> "back row";
            case HIGH -> "front row";
        };
        System.out.println(ticket.holder() + ": " + seat);
    }
}
```

The input is:

```text input
Ruth HIGH
```

It prints:

```text
Ruth: front row
```

## How it runs

1. `Level.valueOf("HIGH")` finds the enum value `HIGH`.
2. `new Ticket("Ruth", HIGH)` stores both parts, and the record gives its constructor and getters.
3. The `switch` looks at the level, which is `HIGH`, and gives `front row`.
4. `ticket.holder()` reads the name part, and it is joined to the seat with `+`.

## Common mistakes

- Using `Grade.valueOf("hard")` with small letters. The enum name is `HARD`, and `valueOf` needs the exact name, so the program stops with `IllegalArgumentException`.
- Leaving a value out of a `switch` expression. The compiler says `the switch expression does not cover all possible input values`.
- Writing `trail.getName()` on a record. Records give a method with the same name as the part, `trail.name()`.

## Your task

Read lines until the input ends. Each line holds a trail's name, its length in kilometres, and its grade, separated by spaces.
The grade is `EASY`, `MEDIUM` or `HARD`. Use an enum `Grade` and a record `Trail` with the parts `name`, `km` and `grade`.

For each trail, print one line: `NAME KM km: LABEL`, where the label is `easy walk` for `EASY`, `steady climb` for `MEDIUM`
and `long day` for `HARD`. After all the trails, print `Hard trails: N`, the number of `HARD` trails.

For the input:

```text input
Pine 5 EASY
Ridge 12 HARD
```

the output is:

```text
Pine 5 km: easy walk
Ridge 12 km: long day
Hard trails: 1
```

Print nothing else.
