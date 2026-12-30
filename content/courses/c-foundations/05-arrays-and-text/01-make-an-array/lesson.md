---
slug: make-an-array
title: Make an array
minutes: 8
---
An array holds several values of the same type under one name. Write the type, the name, the number of places in square brackets, and the values in braces:

```c fragment
int prices[4] = {3, 5, 8, 2};
```

Like the letters of a text, the places are numbered from 0. `prices[0]` is 3, `prices[1]` is 5, and `prices[3]` is 2, the last place. An array with 4 places has no place 4, so the last place is always one less than the number of places.

Use `=` to change one place:

```c
#include <stdio.h>

int main(void) {
    int prices[4] = {3, 5, 8, 2};
    prices[2] = 9;
    printf("%d\n", prices[2]);
    printf("%d\n", prices[3]);
}
```

This prints:

```text
9
2
```

`prices[2] = 9;` replaces the third place, and the other places stay the same.

## Your task

A cafe sold these cups of tea on five days: 14, 9, 22, 11 and 16. Make an array of the five numbers. Change the third number to 20. Then print the third number and then the last number, each on its own line.
