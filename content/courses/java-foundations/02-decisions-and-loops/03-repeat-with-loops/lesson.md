---
slug: repeat-with-loops
title: Repeat with loops
minutes: 10
---
A loop runs the same lines again and again. A `for` loop is the usual choice when you know how many times to go round.
A `while` loop keeps going as long as its condition is true, so it suits a count you do not know in advance.

By the end you can:

- write a `for` loop with a counter that counts up or down
- write a `while` loop, and move its counter inside the body
- find the first and the last value a loop uses, so the counts are right

## The for loop

A `for` loop has three parts in its brackets, separated by semicolons. The first sets the counter, the second is
the test that must stay true to keep going, and the third changes the counter after each round. `lap++` adds one
to `lap`, and `lap--` takes one away.

```java fragment
for (int lap = 1; lap <= 3; lap++) {
    System.out.println("Lap " + lap);
}
```

The test is checked before each round. When `lap` is 4, the test fails and the loop ends.

## The while loop

A `while` loop does the same job with the counter set up beforehand. The test is checked before each round, and the
counter must change inside the body, or the loop never ends.

```java fragment
int lap = 1;
while (lap <= 3) {
    System.out.println("Lap " + lap);
    lap++;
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
        int count = Integer.parseInt(input.readLine());

        for (int second = count; second >= 1; second--) {
            System.out.println(second);
        }
        System.out.println("Go!");
    }
}
```

The input is:

```text input
3
```

It prints:

```text
3
2
1
Go!
```

## How it runs

1. `count` is `3`, so the counter `second` starts at 3.
2. The test `second >= 1` is true, so the body prints `3`. Then `second--` makes it 2.
3. The same happens for 2 and then 1. After printing `1`, `second--` makes it 0.
4. The test `0 >= 1` is false, so the loop ends. `Go!` is printed after it.

## Common mistakes

- Starting at 0 when you want the first round to be 1. `int lap = 0` gives an extra first round, and the numbers are one too low.
- Using `<` where you meant `<=`. With `lap < 3`, the round for 3 never runs.
- Forgetting to change the counter in a `while` loop. The loop then never stops, and the program is stopped with a time limit.
- Putting a semicolon right after the brackets, as in `for (...);`. The body then runs once, outside the loop.

## Your task

Read one whole number: how many laps a runner must do. Print a line `Lap N` for each lap, counting from 1, and
then print `Done`. A count of 0 prints only `Done`.

For the input `3`, the output is:

```text
Lap 1
Lap 2
Lap 3
Done
```

Print nothing else.
