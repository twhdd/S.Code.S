---
slug: compare-values
title: Compare two values
minutes: 8
---
A **comparison** asks whether a statement is true. C has six comparison operators:

| Operator | Meaning |
|----------|---------|
| `==` | equal to |
| `!=` | not equal to |
| `<` | less than |
| `>` | greater than |
| `<=` | less than or equal to |
| `>=` | greater than or equal to |

Compare with `==`, which has two equals signs. A single `=` stores a value in a variable, as in `int age = 16;`.

In C, a comparison gives a number: `1` when the statement is true and `0` when it is false.

```c
#include <stdio.h>

int main(void) {
    int age = 16;
    printf("%d\n", age >= 18);
    printf("%d\n", age == 16);
}
```

This prints:

```text
0
1
```

`age >= 18` is false, so it gives `0`. `age == 16` is true, so it gives `1`.

## Your task

A ride needs the rider to be at least 120 cm tall. Read a height in centimetres. Print `1` if the rider is tall enough, and `0` if not.
