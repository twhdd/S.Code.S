---
slug: repeat-with-for
title: Repeat with for
minutes: 9
---
A **loop** runs the same code more than once. Use a `for` loop when you know how many times to repeat:

```c
#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 3; i++) {
        printf("%d\n", i);
    }
}
```

This prints:

```text
1
2
3
```

The brackets after `for` hold three parts, separated by semicolons:

- `int i = 1` makes a counter called `i` and starts it at 1.
- `i <= 3` is the test. The loop runs while it is true, so it stops once `i` is 4.
- `i++` adds 1 to `i` after each run. It is short for `i = i + 1`.

The code in the braces runs once for each value of `i`: first with 1, then 2, then 3. If the test is false from the start, the braces never run.

## Your task

Read a whole number. Print the numbers from 1 up to that number, one per line. If the input is `3`, print `1`, `2` and `3`, each on its own line. If the input is `0`, print nothing.
