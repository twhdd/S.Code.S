---
slug: swap-two-values
title: Swap two values
minutes: 10
---
Suppose a function should swap two numbers. If it takes plain copies of them, it swaps only its own copies, and the numbers in `main` stay as they were:

```c fragment
void swap_copies(int a, int b) {
    int temp = a;
    a = b;
    b = temp;
}
```

Give the function the addresses instead, and it can reach the caller's places. `*a` is the value at the address `a`, so changing `*a` changes the variable in `main`:

```c
#include <stdio.h>

void swap(int *a, int *b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}

int main(void) {
    int first = 3;
    int second = 9;
    swap(&first, &second);
    printf("%d %d\n", first, second);
}
```

This prints:

```text
9 3
```

`temp` keeps the first value safe. Without it, `*a = *b;` would overwrite the first value before it was saved, and both places would end up holding the second value.

## Your task

Read two whole numbers and print them in the other order, using `swap`. Print the two numbers on one line, separated by a space. If the input is `3 9`, print `9 3`. If the input is `-2 -7`, print `-7 -2`. If the input is `0 5`, print `5 0`.

```text input
3 9
```
