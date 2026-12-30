---
slug: run-code-if
title: Run code only when true
minutes: 8
---
An `if` statement runs the code inside its braces only when the condition in its brackets is true:

```c
#include <stdio.h>

int main(void) {
    int water = 2;
    if (water < 5) {
        printf("Refill the tank\n");
    }
    printf("Check done\n");
}
```

This prints:

```text
Refill the tank
Check done
```

`water < 5` is true, so the line inside the braces runs. The last `printf` is after the closing brace, so it runs every time. If `water` were `8`, the condition would be false, and the program would print only `Check done`.

## Your task

A tank holds some litres of water. Read how many litres are in it. If there are fewer than 5 litres, print `Refill the tank`. After that, always print `Check done`.
