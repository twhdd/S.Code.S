---
slug: do-the-sums
title: Do the sums
minutes: 9
---
Java uses `+`, `-`, `*` and `/` for sums, and `%` for the remainder. Parentheses `( )` work the same as in
arithmetic: the part inside them is worked out first.

By the end you can:

- use `+`, `-`, `*`, `/` and `%` on whole numbers
- explain why `7 / 2` is `3` and not `3.5`
- use parentheses to change the order of a sum

## Whole-number division

When both numbers are `int`, `/` keeps only the whole part of the answer. The part after the point is dropped,
not rounded. `7 / 2` is `3`. `%` gives what is left over: `7 % 2` is `1`.

```java fragment
int eggs = 29;
int perBox = 12;
System.out.println(eggs / perBox);   // 2, the full boxes
System.out.println(eggs % perBox);   // 5, the eggs left over
```

To count boxes for every egg, you need one more box for the leftovers. Add one less than the box size before you
divide: `(eggs + perBox - 1) / perBox` gives `3`. The parentheses matter, because `/` is worked out before `+` and `-`
unless parentheses say otherwise.

## A whole example

```java
public class Main {
    public static void main(String[] args) {
        int eggs = 29;
        int perBox = 12;

        System.out.println("Full boxes: " + eggs / perBox);
        System.out.println("Eggs left: " + eggs % perBox);
    }
}
```

It prints:

```text
Full boxes: 2
Eggs left: 5
```

## How it runs

1. `eggs` holds 29 and `perBox` holds 12.
2. `eggs / perBox` is `2`, because 12 fits into 29 twice.
3. `eggs % perBox` is `5`, the 29 eggs left after two full boxes of 12.
4. Each `println` joins its label to the answer with `+`. The sum inside the `println` is worked out first.

## Common mistakes

- Expecting `7 / 2` to be `3.5`. Both numbers are whole, so the answer is `3`. Write `7.0 / 2` to keep the decimal part.
- Writing `pupils + perCar - 1 / perCar` and expecting a round-up. This compiles, but `/` is worked out first, so
  the program gets a different number and no error. Put the parentheses around the sum.
- Writing `int half = 7 / 2.0;`: the compiler says `possible lossy conversion from double to int`, because the
  answer is `3.5`. An `int` cannot hold a decimal point.

## Your task

A school trip has 47 pupils, and each car takes 6 pupils. Print three lines, and nothing else:

- `Full cars: N`, the number of cars that are completely full
- `Pupils left over: N`, the number of pupils who do not fill the last car
- `Cars needed: N`, the number of cars for every pupil, including the last part-full car

The output must be:

```text
Full cars: 7
Pupils left over: 5
Cars needed: 8
```
