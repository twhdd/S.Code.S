---
slug: handle-exceptions
title: Handle exceptions
minutes: 10
---
When something goes wrong while a program runs, Java throws an **exception**. Left alone, an exception stops the
program and prints an error. A `try` block runs code that might fail, and a `catch` block says what to do when a
particular exception happens. The rest of the program then carries on.

By the end you can:

- wrap code that might fail in `try`, and handle its failure in `catch`
- name the exception type that a `catch` expects, such as `NumberFormatException`
- keep a count of the failures, so the program can report them

## Trying and catching

`Integer.parseInt` throws a `NumberFormatException` when the text is not a whole number. A `try` block around it lets the
program go on.

```java fragment
try {
    int number = Integer.parseInt(line);
    System.out.println(number * 2);
} catch (NumberFormatException error) {
    System.out.println("not a number: " + line);
}
```

If the code in `try` finishes, the `catch` block is skipped. If it throws the named exception, Java jumps to the
`catch` block, and the line after it runs next. The name `error` is a variable that holds the exception, and you can
ignore it.

## A whole example

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));

        String line;
        while ((line = input.readLine()) != null) {
            try {
                int number = Integer.parseInt(line);
                System.out.println(number * 2);
            } catch (NumberFormatException error) {
                System.out.println("not a number: " + line);
            }
        }
    }
}
```

The input is:

```text input
42
forty
7
```

It prints:

```text
84
not a number: forty
14
```

## How it runs

1. The first line, `42`, parses, so the `try` block prints `84`.
2. `forty` cannot be turned into a number, so Java jumps to the `catch` block, and prints `not a number: forty`.
3. The loop goes on, and `7` prints `14`.
4. When `readLine` returns `null`, the loop ends and the program finishes normally.

## Common mistakes

- Catching a different exception type from the one thrown. The `catch` is skipped, and the program stops with the original error.
- Writing `catch (Exception error)` for every case. It also catches mistakes you did not mean to handle, so name the exception you expect.
- Leaving out `throws IOException` on `main` while `readLine` is still in the code. The compiler reports the `IOException` as unhandled.

## Your task

Read lines until the input ends. Each line should hold a whole number. Trim the spaces round it first, so `  5 ` counts. The method `trim()` on a `String` removes spaces from both ends. A line that is not a whole
number (including an empty line) is skipped and counted. Print two lines:

- `Total: N`, the sum of the whole numbers
- `Skipped: N`, the number of lines that were not whole numbers

For the input:

```text input
4
abc
6
```

the output is:

```text
Total: 10
Skipped: 1
```

Print nothing else.
