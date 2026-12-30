---
slug: add-up-in-a-loop
title: Add up in a loop
minutes: 9
---
A loop can keep a running total. Make the variable before the loop, change it on each run, and print it at the end:

```c
#include <stdio.h>

int main(void) {
    int total = 0;
    for (int i = 1; i <= 3; i++) {
        total = total + i;
    }
    printf("%d\n", total);
}
```

This prints:

```text
6
```

On the first run, `total` is 0, so `total + i` is `0 + 1`. The `=` stores that result back in `total`. The next runs give 3, then 6.

Give `total` a start value before the loop. A variable that is never set holds a value you did not choose.

`scanf` reads one whole number each time it is called. It skips spaces and line breaks, so a loop that calls it on each run reads the next number:

```c fragment
int number = 0;
scanf("%d", &number);
```

## Your task

Read a count, then read that many whole numbers. Each number is from 0 to 100. Print their total. If the input is:

```text input
3
4 5 6
```

print `15`. If the input is `0`, print `0`.
