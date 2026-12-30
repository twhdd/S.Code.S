---
slug: print-with-formats
title: Print numbers and letters neatly
minutes: 7
---
`printf` takes a **format** that says what to print, and each `%` sign is a place that gets a value:

- `%d` prints a whole number (`int`).
- `%.2f` prints a decimal number (`double`) with exactly two digits after the point.
- `%c` prints one character (`char`). A single character goes between single quotation marks, such as `'A'`.

```c
#include <stdio.h>

int main(void) {
    double pi = 3.14159;
    printf("Pi is about %.2f\n", pi);
}
```

This prints:

```text
Pi is about 3.14
```

A `double` holds a decimal number, and `%.2f` rounds it to two places. Without the `.2`, `%f` would print six places, such as `3.141590`.

## Your task

A cup of tea costs `2.5`. Someone buys `3` cups. Store the number of cups, the price and the letter `A` in variables, then print three lines like this:

```text
Cups: 3
Total: 7.50
Grade: A
```

The total is the price times the number of cups.
