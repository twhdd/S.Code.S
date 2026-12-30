---
slug: fill-an-array
title: Fill an array
minutes: 10
---
An **array** holds several values of one type, in numbered places. The places are numbered from 0, so the first
value is at place 0. An array has a fixed size, set when you make it, and its `length` tells you how many places it has.

By the end you can:

- make an array of a set size and fill it, one place at a time
- read every value of an array with a loop
- find the largest value in an array, starting from the first place

## Making and filling an array

`new int[4]` makes an array of four `int` places. Each place starts at `0`. Write `scores[0] = 7;` to put a value
into the first place. `scores.length` is 4, the number of places. The last place is `scores[3]`, because the
places count from 0. Using `scores[4]` stops the program with `ArrayIndexOutOfBoundsException`.

```java fragment
int[] scores = new int[4];
scores[0] = 7;
System.out.println(scores[0]);   // 7
System.out.println(scores[1]);   // 0, the place was never filled
```

The `[]` after the type says the variable holds an array of `int` values.

## Reading every value

A `for` loop with a counter visits each place. A `for` loop with `:` (often called for-each) visits each value
in turn, and is shorter when you do not need the place number.

```java fragment
for (int score : scores) {
    System.out.println(score);
}
```

## A whole example

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = input.readLine().split(" ");

        int[] steps = new int[parts.length];
        for (int day = 0; day < parts.length; day++) {
            steps[day] = Integer.parseInt(parts[day]);
        }

        int total = 0;
        for (int count : steps) {
            total += count;
        }
        System.out.println("Days: " + steps.length);
        System.out.println("Total steps: " + total);
    }
}
```

The input is:

```text input
4000 6500 8000
```

It prints:

```text
Days: 3
Total steps: 18500
```

## How it runs

1. `split` gives the three pieces, so `parts.length` is 3.
2. `new int[parts.length]` makes an array of three places, all `0`.
3. The first loop turns each piece into a number and puts it in its place: `steps[0]` is 4000, and so on.
4. The for-each loop adds every value to `total`, which is 18500.
5. `steps.length` is 3, so the first line prints `Days: 3`.

## Common mistakes

- Using `steps[3]` in a loop that should stop at `steps.length - 1`. The program stops with `ArrayIndexOutOfBoundsException`.
- Writing `int steps[] = ...` in a different style. Both work, but `int[] steps` is the usual form.
- Forgetting that an unfilled place holds `0`, not a blank. A total that never changes often means the array was never filled.

## Your task

Read one line of whole numbers, separated by spaces. Put them into an array, then print two lines:

- `Total: N`, the sum of all the numbers
- `Largest: N`, the biggest number in the line

Work out the largest by starting with the first number and changing it when you find a bigger one. Numbers can be negative.

For the input `3 1 4 1 5`, the output is:

```text
Total: 14
Largest: 5
```

Print nothing else.
