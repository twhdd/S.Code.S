---
slug: organise-with-packages
title: Organise with packages
minutes: 9
---
Java groups its ready-made classes into **packages**, such as `java.util` for lists and maps, and `java.io` for input and
output. A class from another package is used in one of two ways: give its full name every time, or write an `import`
line at the top of the file and use its short name. `java.lang` is different: Java loads it for every program, so
`String`, `Integer` and `Math` need no `import` at all.

By the end you can:

- use a class from another package with its full name, such as `java.util.Arrays`
- add an `import` line to use the short name
- explain why `String` needs no `import`

## Imports and full names

An `import` line sits above the class and names one class to bring in. After it, the short name works.

```java fragment
import java.util.Arrays;
```

Without the import you can still write the whole name, `java.util.Arrays.sort(numbers);`. That is longer but works
the same. Use the import when a class appears more than once in the file.

A file can also `import` every class in a package with a `*`, such as `import java.util.*;`. This course names each class
it uses, so the code shows where each one comes from.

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

        int[] numbers = new int[parts.length];
        for (int i = 0; i < parts.length; i++) {
            numbers[i] = Integer.parseInt(parts[i]);
        }
        java.util.Arrays.sort(numbers);
        System.out.println("Sorted: " + Arrays.toString(numbers));
    }
}
```

The input is:

```text input
5 2 9 1
```

It prints:

```text
Sorted: [1, 2, 5, 9]
```

## How it runs

1. The line is split into four pieces and turned into the array `numbers`.
2. `java.util.Arrays.sort(numbers)` uses the full name, so no import is needed for that call. It sorts the array in place.
3. `Arrays.toString` uses the short name, which the `import` line makes possible.
4. `Arrays.toString` gives the text `[1, 2, 5, 9]`, and `println` prints it after its label.

## Common mistakes

- Using a class from `java.util` with no `import` and no full name. The compiler says `cannot find symbol`.
- Writing `import java.util.Arrays.*;` for a single class. A `*` import takes the classes of a package, not the methods of one class.
- Forgetting that `import` lines must come before the class. The compiler reports an error on the first line that is out of place.

## Your task

Read one line of whole numbers, separated by spaces. Sort them, using `java.util.Arrays` (import it or use its full name).
Print two lines:

- `Sorted: [...]`, the sorted numbers in the form `Arrays.toString` gives
- `Gap: N`, the largest number minus the smallest

For the input `3 8 1`, the output is:

```text
Sorted: [1, 3, 8]
Gap: 7
```

Print nothing else.
