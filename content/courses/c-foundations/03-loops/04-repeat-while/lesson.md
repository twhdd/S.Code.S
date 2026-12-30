---
slug: repeat-while
title: Repeat while a condition holds
minutes: 9
---
A `while` loop repeats as long as its test is true. It checks the test before each run, so use it when you do not know in advance how many runs there will be:

```c
#include <stdio.h>

int main(void) {
    int value = 1;
    while (value < 10) {
        value = value * 2;
    }
    printf("%d\n", value);
}
```

This prints:

```text
16
```

Here is what happens. `value` starts at 1, which is less than 10, so the braces run and `value` becomes 2. The test is true again, and the value becomes 4, then 8, then 16. Now 16 is not less than 10, so the loop stops and the `printf` runs.

Two things keep a `while` loop safe. The code in the braces must change the value the test looks at, or the test stays true and the loop never ends. And the test must become false at some point.

## Your task

Read a whole number `limit` from 0 to 1000. Start at 1, double the value while it is less than `limit`, and print the value. If the input is `10`, print `16`. If the input is `16`, print `16`.
