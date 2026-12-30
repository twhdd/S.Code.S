---
slug: define-a-function
title: Define a function
minutes: 8
---
A **function** is a named group of statements. You write it once and run it by its name as often as you need. A function is written above `main`, like this:

```c
#include <stdio.h>

void print_line(void) {
    printf("----\n");
}

int main(void) {
    print_line();
    printf("Hello\n");
    print_line();
}
```

This prints:

```text
----
Hello
----
```

`void` before the name means the function gives nothing back. `(void)` in the brackets means it takes no values in. To run the function, write its name with brackets and a semicolon, as in `print_line();`. A function that is written but never called does nothing.

## Your task

Write a function named `print_welcome` that prints `*** Welcome ***` on one line. In `main`, call it, then print `Ready` on the next line. The output should be:

```text
*** Welcome ***
Ready
```
