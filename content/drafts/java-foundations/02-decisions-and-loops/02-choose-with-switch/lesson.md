---
slug: choose-with-switch
title: Choose with switch
minutes: 9
---
A `switch` picks one block by matching a value against a list of `case` labels. It is a neater choice than a long
run of `else if` lines when every test checks the same value for equality.

By the end you can:

- write a `switch` statement that prints one answer for each value
- stop a case from running into the next one with `break`
- write a `default` case for values nobody listed

## The statement form

The value in brackets is checked against each `case` in turn. When one matches, the lines below it run. A `break`
leaves the `switch`. Without a `break`, Java keeps running the next case too. The `default` case runs when no other
case matched.

Java can switch on whole numbers and on text, such as `"S"`. For text, the match must be exact: `"s"` is not `"S"`.

```java fragment
switch (day) {
    case 1:
        System.out.println("Monday");
        break;
    default:
        System.out.println("Another day");
}
```

## The expression form

Since Java 14 a `switch` can give back a value. The arrow form gives one result for each case:

```java fragment
String name = switch (day) {
    case 1 -> "Monday";
    case 2 -> "Tuesday";
    default -> "Another day";
};
```

There is no `break` in the arrow form, because each arrow ends its own case.

## A whole example

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        int day = Integer.parseInt(input.readLine());

        switch (day) {
            case 1:
                System.out.println("Monday");
                break;
            case 2:
                System.out.println("Tuesday");
                break;
            default:
                System.out.println("Another day");
        }
    }
}
```

The input is:

```text input
2
```

It prints:

```text
Tuesday
```

## How it runs

1. The input `2` is read and turned into the number `2`.
2. Java checks the cases in order. `case 1` does not match, so its lines are skipped.
3. `case 2` matches, so `Tuesday` is printed and `break` leaves the `switch`.
4. The `default` case is skipped, because a case already ran.

## Common mistakes

- Leaving out `break`. The lines of the next case run as well, so one answer prints two lines.
- Writing `case 1 ->` in a `switch` that has colons, or the other way round. Use one style in each `switch`.
- Leaving out `default`. A value that matches no case then prints nothing at all.
- Comparing text with a different capital letter. `case "S":` does not match `"s"`, so the program falls to `default`.

## Your task

Read one line, a size code. Print the price in pence for that size:

- `S` costs `200`, so print `Price: 200`
- `M` costs `250`, so print `Price: 250`
- `L` costs `300`, so print `Price: 300`
- any other code prints `Unknown size`

Use exactly the text on the line; `s` is not `S`. Print nothing else.
