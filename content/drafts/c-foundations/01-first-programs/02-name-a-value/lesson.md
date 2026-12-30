---
slug: name-a-value
title: Keep a number in a variable
minutes: 6
---
A **variable** is a named box that holds a value. Say what kind of value it holds, then its name, then `=` and the value:

```c fragment
int eggs = 12;
```

`int` is a whole number, such as `12` or `-3`. The name can be any words you choose, made of letters, digits and `_`, but it cannot start with a digit.

To print a whole number, `printf` needs `%d` where the number goes. `%d` is replaced by the value of the variable:

```c
#include <stdio.h>

int main(void) {
    int eggs = 6;
    printf("%d\n", eggs);
}
```

This prints:

```text
6
```

## Your task

Store two counts in two variables, then print them one per line. The first count is `12` and the second is `18`:

```text
12
18
```
