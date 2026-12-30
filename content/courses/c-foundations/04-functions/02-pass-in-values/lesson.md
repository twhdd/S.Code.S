---
slug: pass-in-values
title: Pass in values
minutes: 9
---
A function can take values in. Write them between its brackets, each with a type and a name. Inside the function, the names work like variables. When you call the function, put the values in the same order between its brackets:

```c
#include <stdio.h>

void print_double(int value) {
    printf("%d\n", value * 2);
}

int main(void) {
    int number = 7;
    print_double(number);
    print_double(10);
}
```

This prints:

```text
14
20
```

`printf` prints only the text it is given. `printf("*")` prints a star and no line break, so the next `printf` continues on the same line. The `\n` at the end of a `printf` moves on to the next line.

In `void print_double(int value)`, `value` is a **parameter**. Its name exists only inside the function. The values you pass in, such as `number` and `10`, are the **arguments**. The function gets a copy of each one, so changing `value` inside the function leaves `number` in `main` as it was.

## Your task

Read a whole number with `scanf`, as in the read-a-number lesson. Then call `print_stars` with it. `print_stars` prints that many `*` characters on one line, followed by a line break. Write `print_stars` above `main`. If the input is `3`, print:

```text
***
```
