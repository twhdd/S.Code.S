---
slug: process-with-streams
title: Process with streams
minutes: 10
---
A **stream** is a sequence of values that you pass through steps, such as `filter` to keep some values and `map` to change
them. Each step returns a new stream, and a final step such as `count`, `sum` or `toArray` gives you a result. The
steps are the same kind of lambdas as in the last lesson.

By the end you can:

- make a stream from an array with `Arrays.stream`
- keep values with `filter` and count them with `count`
- turn text into numbers with `mapToInt`, and total them with `sum`

## Steps and results

`Arrays.stream(numbers)` starts a stream of the values in an array. `filter` keeps only the values where its lambda is `true`.
`count()` gives how many are left, as a `long`, a whole-number type larger than `int`. `sum()` adds them all.

```java fragment
int[] values = {4, 9, 12};
long big = Arrays.stream(values).filter(v -> v > 5).count();   // 2
int total = Arrays.stream(values).sum();                       // 25
```

## Text to numbers

`mapToInt` changes each piece of text into an `int`. `Integer::parseInt` is a method reference: it means "call
`Integer.parseInt` on each value". Then `toArray()` gives back an ordinary array to use again.

```java fragment
int[] values = Arrays.stream(parts).mapToInt(Integer::parseInt).toArray();
```

## A whole example

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.Arrays;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = input.readLine().split(" ");

        int[] steps = Arrays.stream(parts).mapToInt(Integer::parseInt).toArray();
        long longWalks = Arrays.stream(steps).filter(s -> s >= 5000).count();
        int total = Arrays.stream(steps).sum();

        System.out.println("Long walks: " + longWalks);
        System.out.println("Total: " + total);
    }
}
```

The input is:

```text input
4000 6000 8000
```

It prints:

```text
Long walks: 2
Total: 18000
```

## How it runs

1. `split` gives three pieces, and `mapToInt(Integer::parseInt)` turns them into the numbers 4000, 6000 and 8000.
2. `toArray()` puts them into an array, so the stream can be started again for each result.
3. `filter(s -> s >= 5000)` keeps 6000 and 8000, and `count()` gives 2.
4. `sum()` adds all three numbers, giving 18000.

## Common mistakes

- Calling `count()` and then trying to use the same stream again. A stream can be used once, so start a new one with `Arrays.stream`.
- Writing `filter(s -> s = 5000)` with one equals sign. The compiler says `incompatible types`, because `=` is not a test.
- Forgetting `toArray()` when you need the numbers again. The stream is then used up.

## Your task

Read one line of scores, each a whole number from 0 to 100, separated by spaces. Use streams to print three lines:

- `Passed: N`, the number of scores of 50 or more
- `Total: N`, the sum of all the scores
- `Average: N`, the total divided by the number of scores, rounded down

For the input `40 50 60 70`, the output is:

```text
Passed: 3
Total: 220
Average: 55
```

Print nothing else.
