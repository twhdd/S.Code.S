---
slug: loop-over-an-array
title: Loop over an array
minutes: 9
---
A `for` loop can visit every place of an array. Use the place number as the counter, from 0 up to one less than the number of places:

```c
#include <stdio.h>

int main(void) {
    int prices[3] = {4, 8, 15};
    for (int i = 0; i < 3; i++) {
        printf("%d\n", prices[i]);
    }
}
```

This prints:

```text
4
8
15
```

`i` takes the values 0, 1 and 2 in turn, so `prices[i]` is each price in order. The test is `i < 3`, not `i <= 3`, because place 3 does not exist.

A loop can also count down. `i--` takes 1 away on each run, and `i >= 0` keeps the loop going while `i` is 0 or more. This prints the same prices backwards:

```c fragment
for (int i = 2; i >= 0; i--) {
    printf("%d\n", prices[i]);
}
```

To fill an array from the input box, first give every place the start value 0 with `{0}`. Then read each place with `scanf`. The `&` goes in front of the place, as it did for a single variable:

```c fragment
int values[4] = {0};
for (int i = 0; i < 4; i++) {
    scanf("%d", &values[i]);
}
```

## Your task

Read four whole numbers, one after another. Print them in reverse order, each on its own line. If the input is:

```text input
3 8 1 6
```

print:

```text
6
1
8
3
```
