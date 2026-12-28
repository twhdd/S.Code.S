---
slug: nest-loops
title: Nest loops
minutes: 10
---
A loop can sit inside another loop. The outer loop takes one step at a time, and for each step the inner loop
runs all of its own steps. Nested loops are how a program draws a grid, a table or any shape with rows and columns.

By the end you can:

- put one loop inside another, with each loop using its own counter
- print several things on one line with `print`, then end the line with `println()`
- count how many times the inner body runs, from the two counts

## Rows and columns

Think of the outer loop as the rows and the inner loop as the columns. For each row, the inner loop prints one
character per column. When the inner loop is done, the line is finished with `System.out.println()`, which prints
nothing but the end of the line.

```java fragment
for (int row = 0; row < 2; row++) {
    for (int column = 0; column < 3; column++) {
        System.out.print("*");
    }
    System.out.println();
}
```

`print` stays on the same line, so the stars of one row sit together. The loop runs 2 times 3, which is 6 stars.

## A whole example

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        int height = Integer.parseInt(input.readLine());

        for (int row = 1; row <= height; row++) {
            for (int star = 1; star <= row; star++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
```

The input is:

```text input
3
```

It prints:

```text
*
**
***
```

## How it runs

1. The outer loop starts with `row` at 1, and the inner loop runs once, printing one star.
2. `println()` ends that line, and `row` becomes 2.
3. Now the inner loop runs twice, printing two stars on one line.
4. The same happens for row 3, which prints three stars. Then `row` is 4 and the outer loop stops.

## Common mistakes

- Leaving out `System.out.println()` at the end of each row. All the rows then run together on one line.
- Using the outer counter's name in the inner loop, or reusing `row` as both counters. Each loop needs its own counter name.
- Writing `row < height` when the rows should run from 1 up to `height`. With `<`, the last row is missing: a height of 3 gives only two rows. Check the first and last values.
- Putting `println()` inside the inner loop. Each star then gets its own line.

## Your task

Read two whole numbers on one line, separated by a space: the number of rows and the number of columns. Print a
grid of rows with `X` and `.` in it. Position `(row, column)` starts at 0 in the top left corner, and the cell is
`X` when `row + column` is even, otherwise `.`.

For the input `2 3`, the output is:

```text
X.X
.X.
```

Print nothing else.
