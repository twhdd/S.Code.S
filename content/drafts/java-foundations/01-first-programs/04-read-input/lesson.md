---
slug: read-input
title: Read a line of input
minutes: 10
---
A program gets its input from `System.in`, which is what the person types or what the test gives it. Java reads
input line by line with a `BufferedReader`. Each `readLine()` call returns the next line as a `String`, which is
text. Text numbers must be turned into `int` values before you can do sums with them.

By the end you can:

- read one line of input with a `BufferedReader`
- turn a piece of text into a whole number with `Integer.parseInt`
- cut a line into pieces at each space with `split`

## Reading a line

Three lines set up the reader. The first two `import` lines say which classes to use, and the packages lesson
in chapter 4 explains them. Read the rest as "make a reader for the input, then ask it for one line":

```java fragment
BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
String line = input.readLine();
```

`readLine` can fail while it reads, so `main` says `throws IOException`. Chapter 6 explains how to handle that
failure. For now, keep the words `throws IOException` on `main`.

## Pieces and numbers

`split(" ")` cuts a line at each space and gives back an array of the pieces. An array holds several values of one
type, and its places are numbered from 0. So `"3 4 5".split(" ")` gives three pieces: `parts[0]` is `"3"`,
`parts[1]` is `"4"` and `parts[2]` is `"5"`. Chapter 3 explains arrays in full.

`Integer.parseInt` turns a piece of text such as `"4"` into the number `4`. The result is an `int`, so you can do
sums with it.

## A whole example

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = input.readLine().split(" ");
        int length = Integer.parseInt(parts[0]);
        int width = Integer.parseInt(parts[1]);
        int height = Integer.parseInt(parts[2]);

        System.out.println("Volume: " + length * width * height);
    }
}
```

The input is:

```text input
3 4 5
```

It prints:

```text
Volume: 60
```

## How it runs

1. The reader waits for input and `readLine` returns the whole line, `3 4 5`.
2. `split(" ")` makes the pieces `3`, `4` and `5`.
3. Each `Integer.parseInt` turns one piece into a number: `length` is `3`, `width` is `4` and `height` is `5`.
4. The `println` multiplies them, `3 * 4 * 5`, and prints `60` after its label.

## Common mistakes

- Leaving out `throws IOException`: the compiler says `unreported exception IOException; must be caught or
  declared to be thrown`.
- Asking for a piece that is not there, such as `parts[3]` for a line with three pieces. The program stops with
  `ArrayIndexOutOfBoundsException` when it runs.
- Passing the whole line to `Integer.parseInt`, as in `Integer.parseInt("3 4 5")`. The text has spaces in it, so the
  program stops with `NumberFormatException`.

## Your task

Read one line with two whole numbers, separated by a space: the number of stickers in an album, and the number
already stuck in it. Print how many empty spaces are left:

`Empty spaces: N`

For the input `20 7`, the output is:

```text
Empty spaces: 13
```

Print nothing else.
