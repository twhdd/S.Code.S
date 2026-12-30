---
slug: choose-with-else-if
title: Choose one of several answers
minutes: 9
---
`else` runs its block when the `if` condition is false. `else if` adds one more test in the middle:

```c
#include <stdio.h>

int main(void) {
    int temperature = 12;
    if (temperature >= 20) {
        printf("Warm\n");
    } else if (temperature >= 10) {
        printf("Mild\n");
    } else {
        printf("Cold\n");
    }
}
```

This prints:

```text
Mild
```

C tests the conditions from top to bottom. It runs the first block whose condition is true and skips the rest. `12 >= 20` is false, so C moves on. `12 >= 10` is true, so it prints `Mild`, and the final `else` is skipped.

The order matters. If the test for 10 came first, a temperature of 25 would also print `Mild`, and the `Warm` block would never run.

## Your task

Read a test score from 0 to 100. Print `Pass` for a score of 70 or more, `Retake` for a score from 40 to 69, and `Fail` for a score under 40.
